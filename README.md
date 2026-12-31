# TestForge AI

AI-Powered Test Case Generator SaaS for QA Engineers, Testers, SDETs, Product Managers, and Developers.

![TestForge AI](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)
![Frontend](https://img.shields.io/badge/Frontend-Next.js%2014-black.svg)
![Backend](https://img.shields.io/badge/Backend-Express.js%20%2B%20Prisma-green.svg)
![AI](https://img.shields.io/badge/AI-NVIDIA%20NIM%20%28Nemotron%203%20Ultra%29-purple.svg)

## 🚀 Live Demo

| Environment | URL |
|-------------|-----|
| **Frontend** | https://testforge-ai.fly.dev |
| **Backend API** | https://testforge-ai-api.fly.dev |
| **API Health** | https://testforge-ai-api.fly.dev/health |

## ✨ Features

- **AI-Powered Test Case Generation**: Transform requirements into comprehensive test cases using NVIDIA Nemotron 3 Ultra
- **16 Test Case Types**: Functional, Negative, Boundary, API, Database, Security, Accessibility, Performance, and more
- **Multiple Input Formats**: PDF, DOCX, JSON, Swagger/OpenAPI, Postman Collections, Plain Text
- **Test Data Generator**: Generate realistic test data for personal, contact, identity, banking, and business data
- **Automation Script Generation**: Export to Playwright, Cypress, and Selenium
- **Export Options**: Excel, CSV, PDF, DOCX, JSON, XML
- **Test Management Integration**: Jira, TestRail, Azure DevOps, Zephyr, Xray
- **Coverage Analytics**: Track requirement, risk, functional, and edge case coverage
- **Prompt Templates**: Quick-start templates for common testing scenarios
- **Authentication**: Email/password + OAuth (Google, GitHub)
- **Team Collaboration**: Projects, sharing, role-based access

## 📋 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI**: React 18
- **Styling**: TailwindCSS
- **Language**: TypeScript
- **State Management**: Zustand
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL 15+
- **Auth**: JWT + bcryptjs, Passport.js (OAuth)
- **Validation**: Zod
- **Rate Limiting**: express-rate-limit
- **Security**: Helmet, CORS

### AI / ML
- **Provider**: NVIDIA NIM (Nemotron 3 Ultra 550B)
- **API**: https://build.nvidia.com
- **Model**: `nvidia/nemotron-3-ultra-550b-a55b`

### DevOps
- **Containerization**: Docker & Docker Compose
- **Deployment**: Fly.io
- **CI/CD**: Fly.io deployments

## 🛠️ Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Docker & Docker Compose (optional)
- NVIDIA API Key (get one at https://build.nvidia.com)

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/Gourishkumbar123/AI-testcase-generator.git
cd AI-testcase-generator

# Copy environment variables
cp backend/.env.example backend/.env

# Edit backend/.env and add your NVIDIA_API_KEY
# NVIDIA_API_KEY=nvapi-your-actual-key

# Start all services (PostgreSQL + Backend + Frontend)
docker-compose up -d
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- API Health: http://localhost:3001/health

### Option 2: Manual Setup

#### Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Edit .env with your configuration:
# - DATABASE_URL (PostgreSQL connection string)
# - JWT_SECRET (secure random string)
# - NVIDIA_API_KEY (from https://build.nvidia.com)
# - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET (optional, for OAuth)
# - GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET (optional, for OAuth)

# Setup database
npx prisma migrate dev

# Start server
npm run dev
```

Backend runs on http://localhost:3001

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend runs on http://localhost:3000

## 📁 Project Structure

```
AI-testcase-generator/
├── frontend/                 # Next.js 14 Application
│   ├── src/
│   │   ├── app/             # App Router pages
│   │   │   ├── api/         # API routes (proxy to backend)
│   │   │   ├── auth/        # Auth pages (login, register, callback)
│   │   │   ├── dashboard/   # Dashboard pages
│   │   │   └── layout.tsx   # Root layout
│   │   ├── components/      # React components
│   │   │   ├── ui/          # Base UI components
│   │   │   ├── forms/       # Form components
│   │   │   └── layout/      # Layout components
│   │   ├── lib/             # Utilities & configurations
│   │   ├── hooks/           # Custom React hooks
│   │   ├── store/           # Zustand stores
│   │   └── types/           # TypeScript types
│   ├── public/              # Static assets
│   ├── Dockerfile
│   ├── fly.toml             # Fly.io config
│   └── package.json
│
├── backend/                  # Express.js Application
│   ├── src/
│   │   ├── routes/          # API route handlers
│   │   │   ├── auth.ts      # Authentication routes
│   │   │   ├── testCases.ts # Test case CRUD
│   │   │   ├── ai.ts        # AI generation endpoints
│   │   │   ├── testData.ts  # Test data generation
│   │   │   └── projects.ts  # Project management
│   │   ├── middleware/      # Express middleware
│   │   │   ├── auth.ts      # JWT verification
│   │   │   ├── validation.ts # Zod validation
│   │   │   └── errorHandler.ts
│   │   ├── services/        # Business logic
│   │   │   ├── ai.service.ts      # NVIDIA NIM integration
│   │   │   ├── auth.service.ts    # Auth logic
│   │   │   ├── testCase.service.ts
│   │   │   └── testData.service.ts
│   │   ├── utils/           # Helper functions
│   │   └── index.ts         # App entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── uploads/             # File uploads
│   ├── Dockerfile
│   ├── fly.toml             # Fly.io config
│   └── package.json
│
├── docker-compose.yml       # Local development stack
├── SPEC.md                  # Technical specification
├── LICENSE                  # MIT License
└── README.md
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register new user | ❌ |
| POST | /api/auth/login | Login user | ❌ |
| GET | /api/auth/me | Get current user | ✅ |
| POST | /api/auth/logout | Logout user | ✅ |
| GET | /api/auth/google | Google OAuth redirect | ❌ |
| GET | /api/auth/google/callback | Google OAuth callback | ❌ |
| GET | /api/auth/github | GitHub OAuth redirect | ❌ |
| GET | /api/auth/github/callback | GitHub OAuth callback | ❌ |

### Projects
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/projects | List user projects | ✅ |
| POST | /api/projects | Create project | ✅ |
| GET | /api/projects/:id | Get project details | ✅ |
| PUT | /api/projects/:id | Update project | ✅ |
| DELETE | /api/projects/:id | Delete project | ✅ |

### Test Cases
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | /api/test-cases | List test cases (with filters) | ✅ |
| POST | /api/test-cases | Create test case | ✅ |
| GET | /api/test-cases/:id | Get test case | ✅ |
| PUT | /api/test-cases/:id | Update test case | ✅ |
| DELETE | /api/test-cases/:id | Delete test case | ✅ |
| POST | /api/test-cases/bulk | Bulk create test cases | ✅ |
| POST | /api/test-cases/bulk-delete | Bulk delete test cases | ✅ |

### AI Generation
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/ai/generate | Generate test cases from requirements | ✅ |
| POST | /api/ai/generate-from-file | Generate from uploaded file | ✅ |

### Test Data
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/test-data/generate | Generate test data | ✅ |

### Health
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /health | Health check |

## 🔐 Environment Variables

### Backend (`.env`)
```env
# Server
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL="postgresql://user:password@localhost:5432/testforge"

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# NVIDIA NIM API (required for AI features)
NVIDIA_API_KEY=nvapi-your-api-key
NVIDIA_MODEL=nvidia/nemotron-3-ultra-550b-a55b

# OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
API_PUBLIC_URL=https://testforge-ai-api.fly.dev

# CORS
FRONTEND_URL=http://localhost:3000
```

### Frontend (`.env.local` - optional)
```env
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

## 🚀 Deployment

### Fly.io (Current Production)

Both apps are deployed on Fly.io:

```bash
# Backend
cd backend
flyctl deploy -a testforge-ai-api

# Frontend
cd frontend
flyctl deploy -a testforge-ai
```

**Configuration:**
- `fly.toml` in each app directory
- Secrets managed via `flyctl secrets set`
- PostgreSQL: `testforge-ai-db` (Fly.io managed)

### Docker Production Build

```bash
# Build images
docker build -t testforge-backend ./backend
docker build -t testforge-frontend ./frontend

# Run with docker-compose (production)
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 📊 Database Schema (Prisma)

Key models:
- **User** - Authentication, profile, subscription
- **Project** - Test project container
- **TestCase** - Individual test cases with steps, expected results
- **TestData** - Generated test data sets
- **Template** - Prompt templates for AI generation

Run migrations:
```bash
cd backend
npx prisma migrate dev    # Development
npx prisma migrate deploy # Production
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Use ESLint + Prettier (configured)
- Write meaningful commit messages
- Update tests for new features
- Update documentation

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [Prisma](https://www.prisma.io/)
- [NVIDIA NIM / Nemotron 3 Ultra](https://build.nvidia.com/)
- [Fly.io](https://fly.io/) for hosting
- [Lucide React](https://lucide.dev/) for icons
- [Zustand](https://zustand-demo.pmnd.rs/) for state management

---

Built with ❤️ for QA Engineers everywhere

**Repository:** https://github.com/Gourishkumbar123/AI-testcase-generator