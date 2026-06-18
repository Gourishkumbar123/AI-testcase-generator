# TestForge AI

AI-Powered Test Case Generator SaaS for QA Engineers, Testers, SDETs, Product Managers, and Developers.

![TestForge AI](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## 🚀 Features

- **AI-Powered Test Case Generation**: Transform requirements into comprehensive test cases using AI
- **16 Test Case Types**: Functional, Negative, Boundary, API, Database, Security, Accessibility, Performance, and more
- **Multiple Input Formats**: PDF, DOCX, JSON, Swagger/OpenAPI, Postman Collections, Plain Text
- **Test Data Generator**: Generate realistic test data for personal, contact, identity, banking, and business data
- **Automation Script Generation**: Export to Playwright, Cypress, and Selenium
- **Export Options**: Excel, CSV, PDF, DOCX, JSON, XML
- **Test Management Integration**: Jira, TestRail, Azure DevOps, Zephyr, Xray
- **Coverage Analytics**: Track requirement, risk, functional, and edge case coverage
- **Prompt Templates**: Quick-start templates for common testing scenarios

## 📋 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI**: React 18
- **Styling**: TailwindCSS
- **Language**: TypeScript
- **State Management**: Zustand

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL

### AI
- **Provider**: OpenRouter API
- **Models**: Claude 3.5, GPT-4, Gemini Pro

## 🛠️ Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Docker & Docker Compose (optional)

### Option 1: Using Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/yourusername/testforge-ai.git
cd testforge-ai

# Copy environment variables
cp backend/.env.example backend/.env

# Start all services
docker-compose up -d
```

### Option 2: Manual Setup

#### Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Setup database
npx prisma migrate dev

# Start server
npm run dev
```

#### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
testforge-ai/
├── frontend/              # Next.js application
│   ├── src/
│   │   ├── app/         # App router pages
│   │   ├── components/  # React components
│   │   ├── lib/         # Utilities
│   │   ├── hooks/       # Custom hooks
│   │   ├── store/       # Zustand store
│   │   └── types/       # TypeScript types
│   └── ...
├── backend/              # Express.js application
│   ├── src/
│   │   ├── routes/      # API routes
│   │   ├── middleware/  # Express middleware
│   │   ├── services/    # Business logic
│   │   └── ...
│   ├── prisma/          # Database schema
│   └── ...
├── docker-compose.yml
├── SPEC.md              # Technical specification
└── README.md
```

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| GET | /api/auth/me | Get current user |

### Test Cases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/test-cases | List test cases |
| POST | /api/test-cases | Create test case |
| GET | /api/test-cases/:id | Get test case |
| PUT | /api/test-cases/:id | Update test case |
| DELETE | /api/test-cases/:id | Delete test case |
| POST | /api/ai/generate | Generate test cases |

### Test Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/test-data/generate | Generate test data |

## 💰 Pricing

### Free
- 50 test cases/day
- 5 projects
- Basic templates
- CSV & JSON export

### Pro ($29/month)
- Unlimited test cases
- Unlimited projects
- All templates
- All export formats
- API access

### Team ($99/month)
- Everything in Pro
- 5 team members
- Shared workspaces
- Role management
- SSO support

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [TailwindCSS](https://tailwindcss.com/)
- [Prisma](https://www.prisma.io/)
- [OpenRouter](https://openrouter.ai/)

---

Built with ❤️ for QA Engineers everywhere
# AI-testcase-generator
