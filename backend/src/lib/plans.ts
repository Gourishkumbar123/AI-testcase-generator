export type PlanId = 'free' | 'pro' | 'team';

export const PLAN_IDS = ['free', 'pro', 'team'] as const;

export interface PlanConfig {
  id: PlanId;
  name: string;
  price: number;
  period: 'month';
  description: string;
  dailyLimit: number;
  /** null means unlimited */
  projectLimit: number | null;
  teamMembers: number | null;
  features: string[];
}

export const PLANS: Record<PlanId, PlanConfig> = {
  free: {
    id: 'free',
    name: 'Free',
    price: 0,
    period: 'month',
    description: 'Perfect for individual QA engineers getting started.',
    dailyLimit: 50,
    projectLimit: 5,
    teamMembers: null,
    features: [
      '50 test cases per day',
      '5 projects',
      'Basic templates',
      'CSV & JSON export',
      'Email support',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    price: 29,
    period: 'month',
    description: 'For professional QA engineers and small teams.',
    dailyLimit: 1000,
    projectLimit: null,
    teamMembers: null,
    features: [
      '1,000 test cases per day',
      'Unlimited projects',
      'All templates',
      'All export formats',
      'API access',
      'Priority support',
    ],
  },
  team: {
    id: 'team',
    name: 'Team',
    price: 99,
    period: 'month',
    description: 'For growing QA teams that need collaboration.',
    dailyLimit: 10000,
    projectLimit: null,
    teamMembers: 5,
    features: [
      'Everything in Pro',
      '10,000 test cases per day',
      '5 team members',
      'Shared workspaces',
      'Role management',
      'Audit logs',
      'SSO support',
    ],
  },
};

export function getPlan(plan: string | null | undefined): PlanConfig {
  return PLANS[(plan as PlanId) || 'free'] ?? PLANS.free;
}
