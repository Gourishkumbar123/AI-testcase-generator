import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import http from 'http';
import https from 'https';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

type OAuthProvider = 'google' | 'github';

interface OAuthProfile {
  providerId: string;
  email: string;
  name: string;
  image: string | null;
}

interface JsonResponse {
  status: number;
  data: any;
}

const GOOGLE_DEFAULTS = {
  authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
  token: 'https://oauth2.googleapis.com/token',
  userinfo: 'https://www.googleapis.com/oauth2/v3/userinfo',
};

const GITHUB_DEFAULTS = {
  authorize: 'https://github.com/login/oauth/authorize',
  token: 'https://github.com/login/oauth/access_token',
  api: 'https://api.github.com',
};

const STATE_COOKIE = 'oauth_state';

function providerLabel(provider: OAuthProvider): string {
  return provider === 'google' ? 'Google' : 'GitHub';
}

function getFrontendUrl(): string {
  return (process.env.FRONTEND_URL || 'http://localhost:3100').replace(/\/+$/, '');
}

function getPublicApiUrl(req: Request): string {
  if (process.env.API_PUBLIC_URL) {
    return process.env.API_PUBLIC_URL.replace(/\/+$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto')?.split(',')[0].trim();
  const proto = forwardedProto || req.protocol || 'http';
  const host =
    req.get('x-forwarded-host')?.split(',')[0].trim() ||
    req.get('host') ||
    `localhost:${process.env.PORT || 3001}`;
  return `${proto}://${host}`;
}

function getProviderCredentials(provider: OAuthProvider) {
  if (provider === 'google') {
    return {
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      envPrefix: 'GOOGLE',
    };
  }
  return {
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
    envPrefix: 'GITHUB',
  };
}

function stateCookie(value: string, maxAgeSeconds: number): string {
  const parts = [
    `${STATE_COOKIE}=${encodeURIComponent(value)}`,
    'HttpOnly',
    'SameSite=Lax',
    'Path=/api/auth',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (process.env.NODE_ENV === 'production') parts.push('Secure');
  return parts.join('; ');
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const cookies: Record<string, string> = {};
  if (!header) return cookies;
  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index === -1) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    try {
      cookies[key] = decodeURIComponent(value);
    } catch {
      cookies[key] = value;
    }
  }
  return cookies;
}

function safeEqual(a: string, b: string): boolean {
  const bufferA = Buffer.from(a);
  const bufferB = Buffer.from(b);
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
}

function requestJson(
  url: string,
  options: { method?: string; headers?: Record<string, string>; body?: string } = {}
): Promise<JsonResponse> {
  return new Promise((resolve, reject) => {
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      reject(new Error('Invalid OAuth provider URL'));
      return;
    }

    const transport = parsed.protocol === 'http:' ? http : https;
    const req = transport.request(
      parsed,
      { method: options.method || 'GET', headers: options.headers },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          let data: any = raw;
          try {
            data = raw ? JSON.parse(raw) : null;
          } catch {
            // keep raw response text
          }
          resolve({ status: res.statusCode || 0, data });
        });
      }
    );
    req.on('error', reject);
    req.setTimeout(15000, () => {
      req.destroy(new Error('OAuth provider request timed out'));
    });
    if (options.body) req.write(options.body);
    req.end();
  });
}

function redirectWithError(res: Response, message: string): void {
  res.redirect(302, `${getFrontendUrl()}/login?oauth_error=${encodeURIComponent(message)}`);
}

function startOAuth(provider: OAuthProvider, req: Request, res: Response): void {
  res.setHeader('Cache-Control', 'no-store');
  const { clientId, clientSecret, envPrefix } = getProviderCredentials(provider);
  const label = providerLabel(provider);

  if (!clientId || !clientSecret) {
    redirectWithError(
      res,
      `${label} sign-in is not configured on this server. Set ${envPrefix}_CLIENT_ID and ${envPrefix}_CLIENT_SECRET to enable it.`
    );
    return;
  }

  const redirectUri = `${getPublicApiUrl(req)}/api/auth/${provider}/callback`;
  const state = crypto.randomBytes(24).toString('hex');
  res.setHeader('Set-Cookie', stateCookie(state, 600));

  const authorizeUrl =
    provider === 'google'
      ? process.env.GOOGLE_OAUTH_AUTHORIZE_URL || GOOGLE_DEFAULTS.authorize
      : process.env.GITHUB_OAUTH_AUTHORIZE_URL || GITHUB_DEFAULTS.authorize;

  const url = new URL(authorizeUrl);
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('state', state);
  url.searchParams.set('response_type', 'code');
  if (provider === 'google') {
    url.searchParams.set('scope', 'openid email profile');
    url.searchParams.set('access_type', 'online');
    url.searchParams.set('prompt', 'select_account');
  } else {
    url.searchParams.set('scope', 'read:user user:email');
  }

  res.redirect(302, url.toString());
}

async function fetchGoogleProfile(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<OAuthProfile> {
  const tokenRes = await requestJson(process.env.GOOGLE_OAUTH_TOKEN_URL || GOOGLE_DEFAULTS.token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  });

  const accessToken = tokenRes.data?.access_token;
  if (tokenRes.status < 200 || tokenRes.status >= 300 || !accessToken) {
    const reason = tokenRes.data?.error_description || tokenRes.data?.error || 'token exchange failed';
    throw new Error(`Google sign-in failed (${reason}). Please try again.`);
  }

  const profileRes = await requestJson(
    process.env.GOOGLE_OAUTH_USERINFO_URL || GOOGLE_DEFAULTS.userinfo,
    {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/json' },
    }
  );

  const profile = profileRes.data;
  if (profileRes.status < 200 || profileRes.status >= 300 || !profile?.sub || !profile?.email) {
    throw new Error('Could not read your Google profile. Please try again.');
  }
  if (profile.email_verified === false) {
    throw new Error('Your Google email address is not verified.');
  }

  const email = String(profile.email).trim().toLowerCase();
  const name =
    typeof profile.name === 'string' && profile.name.trim()
      ? profile.name.trim()
      : email.split('@')[0];

  return {
    providerId: String(profile.sub),
    email,
    name,
    image: typeof profile.picture === 'string' ? profile.picture : null,
  };
}

async function fetchGitHubProfile(
  code: string,
  clientId: string,
  clientSecret: string,
  redirectUri: string
): Promise<OAuthProfile> {
  const tokenRes = await requestJson(process.env.GITHUB_OAUTH_TOKEN_URL || GITHUB_DEFAULTS.token, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json',
      'User-Agent': 'TestForge-AI',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
    }).toString(),
  });

  const accessToken = tokenRes.data?.access_token;
  if (tokenRes.status < 200 || tokenRes.status >= 300 || !accessToken) {
    const reason = tokenRes.data?.error_description || tokenRes.data?.error || 'token exchange failed';
    throw new Error(`GitHub sign-in failed (${reason}). Please try again.`);
  }

  const apiBase = (process.env.GITHUB_OAUTH_API_URL || GITHUB_DEFAULTS.api).replace(/\/+$/, '');
  const headers = {
    Authorization: `Bearer ${accessToken}`,
    Accept: 'application/vnd.github+json',
    'User-Agent': 'TestForge-AI',
  };

  const userRes = await requestJson(`${apiBase}/user`, { headers });
  const githubUser = userRes.data;
  if (userRes.status < 200 || userRes.status >= 300 || !githubUser?.id) {
    throw new Error('Could not read your GitHub profile. Please try again.');
  }

  // GitHub hides private emails from the profile endpoint, so read verified addresses explicitly.
  let email: string | null = null;
  const emailsRes = await requestJson(`${apiBase}/user/emails`, { headers });
  if (Array.isArray(emailsRes.data)) {
    const emails = emailsRes.data as Array<{ email?: string; primary?: boolean; verified?: boolean }>;
    const primaryVerified = emails.find((entry) => entry.primary && entry.verified);
    const anyVerified = emails.find((entry) => entry.verified);
    email = primaryVerified?.email || anyVerified?.email || null;
  }
  if (!email) {
    throw new Error(
      'No verified email address is available on your GitHub account. Verify an email on GitHub and try again.'
    );
  }

  const login = typeof githubUser.login === 'string' ? githubUser.login : 'github-user';
  const name =
    typeof githubUser.name === 'string' && githubUser.name.trim()
      ? githubUser.name.trim()
      : login;

  return {
    providerId: String(githubUser.id),
    email: email.trim().toLowerCase(),
    name,
    image: typeof githubUser.avatar_url === 'string' ? githubUser.avatar_url : null,
  };
}

async function findOrCreateOAuthUser(provider: OAuthProvider, profile: OAuthProfile) {
  const existingByProvider = await prisma.user.findFirst({
    where: { provider, providerId: profile.providerId },
  });
  if (existingByProvider) {
    return prisma.user.update({
      where: { id: existingByProvider.id },
      data: {
        name: existingByProvider.name || profile.name,
        image: profile.image ?? existingByProvider.image,
      },
    });
  }

  const existingByEmail = await prisma.user.findFirst({
    where: { email: { equals: profile.email, mode: 'insensitive' } },
  });
  if (existingByEmail) {
    // Link the social account to the existing email account.
    return prisma.user.update({
      where: { id: existingByEmail.id },
      data: {
        provider,
        providerId: profile.providerId,
        name: existingByEmail.name || profile.name,
        image: existingByEmail.image ?? profile.image,
      },
    });
  }

  return prisma.user.create({
    data: {
      email: profile.email,
      name: profile.name,
      image: profile.image,
      provider,
      providerId: profile.providerId,
    },
  });
}

async function handleCallback(provider: OAuthProvider, req: Request, res: Response): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  // Always clear the short-lived state cookie once the callback is reached.
  res.setHeader('Set-Cookie', stateCookie('', 0));

  const label = providerLabel(provider);
  try {
    const { clientId, clientSecret, envPrefix } = getProviderCredentials(provider);
    if (!clientId || !clientSecret) {
      redirectWithError(
        res,
        `${label} sign-in is not configured on this server. Set ${envPrefix}_CLIENT_ID and ${envPrefix}_CLIENT_SECRET to enable it.`
      );
      return;
    }

    const providerError = typeof req.query.error === 'string' ? req.query.error : '';
    if (providerError) {
      redirectWithError(
        res,
        providerError === 'access_denied'
          ? `${label} sign-in was cancelled.`
          : `${label} sign-in failed: ${providerError}`
      );
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const cookieState = parseCookies(req)[STATE_COOKIE] || '';

    if (!code) {
      redirectWithError(res, `${label} did not return an authorization code. Please try again.`);
      return;
    }
    if (!state || !cookieState || !safeEqual(state, cookieState)) {
      redirectWithError(res, 'Your sign-in session expired or is invalid. Please try again.');
      return;
    }

    const redirectUri = `${getPublicApiUrl(req)}/api/auth/${provider}/callback`;
    const profile =
      provider === 'google'
        ? await fetchGoogleProfile(code, clientId, clientSecret, redirectUri)
        : await fetchGitHubProfile(code, clientId, clientSecret, redirectUri);

    const user = await findOrCreateOAuthUser(provider, profile);
    const jwtSecret = process.env.JWT_SECRET || 'default-secret';
    const expiresIn = (process.env.JWT_EXPIRES_IN || '7d') as jwt.SignOptions['expiresIn'];
    const token = jwt.sign({ userId: user.id, ver: user.tokenVersion }, jwtSecret, { expiresIn });

    // The token is returned in the URL fragment so it never reaches server logs.
    res.redirect(302, `${getFrontendUrl()}/auth/callback#token=${encodeURIComponent(token)}`);
  } catch (error) {
    console.error(`[oauth:${provider}]`, error);
    const message =
      error instanceof Error && error.message
        ? error.message
        : `Could not sign in with ${label}. Please try again.`;
    redirectWithError(res, message);
  }
}

router.get('/google', (req: Request, res: Response) => startOAuth('google', req, res));
router.get('/google/callback', (req: Request, res: Response) => {
  void handleCallback('google', req, res);
});

router.get('/github', (req: Request, res: Response) => startOAuth('github', req, res));
router.get('/github/callback', (req: Request, res: Response) => {
  void handleCallback('github', req, res);
});

export default router;
