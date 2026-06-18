# AI Test Case Generator - Technical Specification

## 1. Project Overview

### Project Name
**TestForge AI** - AI-Powered Test Case Generator

### Core Functionality
A SaaS platform that automatically generates comprehensive test cases from requirements documents, user stories, APIs, and various input formats using AI, enabling QA engineers and teams to accelerate their testing workflows.

### Target Users
- QA Engineers
- Testers
- SDETs
- Product Managers
- Developers
- QA Team Leads

---

## 2. Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **UI Library**: React 18
- **Styling**: TailwindCSS 3.4
- **Language**: TypeScript 5
- **State Management**: Zustand
- **Form Handling**: React Hook Form + Zod
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js 4
- **Language**: TypeScript 5
- **ORM**: Prisma
- **Database**: PostgreSQL 15

### AI Integration
- **Provider**: OpenRouter API
- **Models**: Claude 3.5, GPT-4, Gemini Pro

### Authentication
- **Provider**: NextAuth.js v5
- **Methods**: Google OAuth, GitHub OAuth, Email/Password

### File Processing
- **PDF**: pdf-parse, pdfjs-dist
- **DOCX**: mammoth.js
- **XLSX**: xlsx
- **CSV**: papaparse

### Export
- **Excel/CSV**: xlsx
- **PDF**: @react-pdf/renderer
- **DOCX**: docx
- **JSON/XML**: Native

---

## 3. UI/UX Specification

### Color Palette
| Role | Color | Hex |
|------|-------|-----|
| Primary | Deep Indigo | #4F46E5 |
| Primary Hover | Indigo 700 | #4338CA |
| Secondary | Slate | #64748B |
| Accent | Emerald | #10B981 |
| Success | Green | #22C55E |
| Warning | Amber | #F59E0B |
| Error | Red | #EF4444 |
| Background | Slate 50 | #F8FAFC |
| Surface | White | #FFFFFF |
| Text Primary | Slate 900 | #0F172A |
| Text Secondary | Slate 600 | #475569 |
| Border | Slate 200 | #E2E8F0 |

### Typography
- **Font Family**: Inter (Google Fonts)
- **Headings**: 
  - H1: 36px/700
  - H2: 30px/600
  - H3: 24px/600
  - H4: 20px/600
- **Body**: 16px/400
- **Small**: 14px/400
- **Caption**: 12px/400

### Spacing System
- Base unit: 4px
- Common spacings: 4, 8, 12, 16, 24, 32, 48, 64px

### Border Radius
- Small: 6px
- Medium: 8px
- Large: 12px
- Full: 9999px

### Shadows
- Small: 0 1px 2px rgba(0,0,0,0.05)
- Medium: 0 4px 6px rgba(0,0,0,0.1)
- Large: 0 10px 15px rgba(0,0,0,0.1)

---

## 4. Page Structure

### 4.1 Landing Page
**Sections:**
1. **Hero Section**
   - Headline: "Generate Test Cases 10x Faster with AI"
   - Subheadline: "Transform requirements, user stories, and APIs into comprehensive test cases instantly"
   - CTA Buttons: "Start Free Trial" / "Watch Demo"
   - Hero Illustration: Abstract testing workflow graphic

2. **Features Grid**
   - 6 feature cards in 3x2 grid
   - Icons with gradient backgrounds
   - Brief descriptions

3. **How It Works**
   - 3-step process with numbered circles
   - Step 1: Upload/Paste Requirements
   - Step 2: AI Analyzes Content
   - Step 3: Get Test Cases

4. **Test Case Types**
   - Visual showcase of all 16 test case types
   - Icon + name + brief description

5. **Pricing Section**
   - 3 pricing cards: Free, Pro, Team
   - Feature comparison

6. **Footer**
   - Links, Social icons, Copyright

### 4.2 Dashboard
**Layout:**
- Sidebar navigation (240px width)
- Main content area with padding

**Sidebar Items:**
- Dashboard (home icon)
- Generate (sparkles icon)
- Test Cases (clipboard icon)
- Projects (folder icon)
- Test Data (database icon)
- Templates (layout icon)
- Export (download icon)
- Settings (settings icon)
- Logout (log-out icon)

**Main Content:**
- Welcome header with user name
- Quick stats cards (4 cards in row)
- Recent projects list
- Recent test cases
- Quick actions

### 4.3 Generate Page
**Layout:**
- Two-column layout (sidebar + main)
- Breadcrumb navigation

**Main Content:**
1. **Input Section**
   - Tab navigation: Text | File Upload | URL | API
   - Text tab: Large textarea with placeholder
   - File tab: Drag-drop zone + file picker
   - URL tab: URL input field
   - API tab: JSON/Swagger input editor

2. **Configuration Panel**
   - Test case types selector (checkboxes)
   - Priority filter
   - Module/Feature input
   - Generate button

3. **Results Section**
   - Generated test cases list
   - Expandable cards
   - Coverage metrics
   - Export options

### 4.4 Test Cases Page
**Features:**
- Filterable/sortable table
- Bulk selection
- Quick actions (edit, delete, export)
- Pagination
- View mode toggle (table/card)

### 4.5 Test Data Generator
**Features:**
- Data type selector
- Quantity input
- Format options (JSON, CSV, SQL)
- Preview table
- Copy/Download

### 4.6 Templates Page
**Features:**
- Template categories
- Template cards with preview
- One-click generation

### 4.7 Settings Page
**Sections:**
- Profile settings
- API key management
- Team management
- Billing (placeholder)
- Notifications

---

## 5. Component Library

### Buttons
| Variant | Background | Text | Border | Hover |
|---------|------------|------|--------|-------|
| Primary | #4F46E5 | White | None | #4338CA |
| Secondary | White | #475569 | Slate 200 | Slate 50 bg |
| Ghost | Transparent | #475569 | None | Slate 100 bg |
| Danger | #EF4444 | White | None | #DC2626 |

**Sizes:** sm (32px), md (40px), lg (48px)

### Form Inputs
- Height: 40px
- Border: 1px solid #E2E8F0
- Border radius: 8px
- Focus ring: 2px #4F46E5 with 2px offset
- Error state: Red border + error message

### Cards
- Background: White
- Border: 1px solid #E2E8F0
- Border radius: 12px
- Padding: 24px
- Shadow: Medium on hover

### Badges
- Padding: 4px 8px
- Border radius: 6px
- Font size: 12px
- Variants: Primary, Success, Warning, Error, Neutral

### Tables
- Header: Slate 50 background
- Rows: Alternating white/slate-50
- Hover: Slate 100
- Border: 1px solid #E2E8F0

---

## 6. Data Models

### User
```typescript
{
  id: string (UUID)
  email: string (unique)
  name: string
  image: string (nullable)
  password: string (hashed, nullable)
  provider: 'google' | 'github' | 'email'
  providerId: string (nullable)
  plan: 'free' | 'pro' | 'team'
  dailyUsage: number
  lastUsageReset: Date
  createdAt: Date
  updatedAt: Date
}
```

### Project
```typescript
{
  id: string (UUID)
  name: string
  description: string (nullable)
  userId: string (FK)
  createdAt: Date
  updatedAt: Date
}
```

### TestCase
```typescript
{
  id: string (UUID)
  title: string
  description: string (nullable)
  type: TestCaseType
  priority: 'P0' | 'P1' | 'P2' | 'P3'
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  preconditions: string
  testSteps: string (JSON array)
  testData: string (nullable)
  expectedResult: string
  module: string
  status: 'draft' | 'active' | 'archived'
  projectId: string (FK, nullable)
  userId: string (FK)
  sourceRequirement: string (nullable)
  createdAt: Date
  updatedAt: Date
}
```

### TestCaseType Enum
```typescript
enum TestCaseType {
  FUNCTIONAL,
  NEGATIVE,
  BOUNDARY,
  API,
  DATABASE,
  SECURITY,
  ACCESSIBILITY,
  PERFORMANCE,
  SMOKE,
  REGRESSION,
  SANITY,
  INTEGRATION,
  UI,
  MOBILE,
  EXPLORATORY,
  UAT
}
```

### TestData
```typescript
{
  id: string (UUID)
  name: string
  type: string
  data: string (JSON)
  userId: string (FK)
  createdAt: Date
}
```

---

## 7. API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register with email |
| POST | /api/auth/login | Login with email |
| POST | /api/auth/logout | Logout |
| GET | /api/auth/session | Get current session |
| GET | /api/auth/google | Google OAuth |
| GET | /api/auth/github | GitHub OAuth |

### Test Cases
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/test-cases | List test cases |
| POST | /api/test-cases | Create test case |
| GET | /api/test-cases/:id | Get single test case |
| PUT | /api/test-cases/:id | Update test case |
| DELETE | /api/test-cases/:id | Delete test case |
| POST | /api/test-cases/generate | Generate test cases (AI) |
| POST | /api/test-cases/bulk-delete | Bulk delete |
| POST | /api/test-cases/export | Export test cases |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/projects/:id | Get project |
| PUT | /api/projects/:id | Update project |
| DELETE | /api/projects/:id | Delete project |

### Test Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/test-data | List test data |
| POST | /api/test-data/generate | Generate test data |
| DELETE | /api/test-data/:id | Delete test data |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/ai/generate | Generate test cases |
| POST | /api/ai/analyze | Analyze requirements |
| POST | /api/ai/coverage | Calculate coverage |
| POST | /api/ai/bug-predict | Predict bugs |

### Files
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/files/upload | Upload file |
| GET | /api/files/:id | Get file |
| DELETE | /api/files/:id | Delete file |

---

## 8. AI Prompt Templates

### Test Case Generation
```
You are an expert QA engineer. Generate comprehensive test cases based on the following requirement:

REQUIREMENT:
{requirement}

CONTEXT:
- Type: {type}
- Priority: {priority}
- Module: {module}

Generate test cases covering:
1. Functional test cases (positive scenarios)
2. Negative test cases (error handling)
3. Boundary value test cases
4. API test cases (if applicable)
5. Security test cases
6. Accessibility test cases

Output format: JSON array with structure:
{
  "testCases": [
    {
      "id": "TC-001",
      "title": "string",
      "type": "FUNCTIONAL|NEGATIVE|BOUNDARY|API|SECURITY|ACCESSIBILITY",
      "priority": "P0|P1|P2|P3",
      "severity": "Critical|High|Medium|Low",
      "preconditions": "string",
      "testSteps": ["step1", "step2", ...],
      "testData": "string",
      "expectedResult": "string",
      "module": "string"
    }
  ],
  "coverage": {
    "functional": 95,
    "boundary": 80,
    "negative": 75,
    "security": 60
  }
}
```

---

## 9. Feature Specifications

### 9.1 Requirement Input Module

**Text Input:**
- Large textarea (min 200px height)
- Character counter
- Placeholder with example user story
- Clear button

**File Upload:**
- Drag-and-drop zone with dashed border
- Click to browse
- Supported formats displayed
- File preview after upload
- File size limit: 10MB

**Supported File Types:**
| Category | Extensions |
|----------|------------|
| Documents | .pdf, .doc, .docx, .txt |
| Spreadsheets | .csv, .xlsx, .xls |
| API Files | .json, .xml |
| Images | .png, .jpg, .jpeg, .webp |

### 9.2 Test Case Types Generated

| Type | Description | Fields |
|------|-------------|--------|
| Functional | Happy path scenarios | All standard fields |
| Negative | Error conditions | All standard fields |
| Boundary | Min/Max values | All standard fields + boundary values |
| API | REST/GraphQL endpoints | Endpoint, Method, Headers, Body, Response |
| Database | Data operations | Table, Operation, Validations |
| Security | Vulnerability tests | Attack type, Payload, Expected |
| Accessibility | WCAG compliance | Checkpoint, WCAG criteria |
| Performance | Load/Stress scenarios | Scenario, Load, Duration |
| Smoke | Critical path only | All standard fields |
| Regression | Full coverage | All standard fields |
| UI | Interface elements | Element, Action, Expected UI |
| Mobile | Device-specific | Device, OS, Action |

### 9.3 Coverage Metrics

**Calculated Metrics:**
- Requirement Coverage % = (Tested Requirements / Total Requirements) × 100
- Risk Coverage % = (Covered Risks / Total Risks) × 100
- Functional Coverage % = (Functional Cases / Total Cases) × 100
- Edge Case Coverage % = (Edge Cases / Total Cases) × 100

**Visual Display:**
- Circular progress indicators
- Color-coded (Red < 50%, Amber 50-80%, Green > 80%)
- Detailed breakdown below each metric

### 9.4 Export Formats

| Format | Extension | Content |
|--------|----------|---------|
| Excel | .xlsx | Multi-sheet workbook |
| CSV | .csv | Single sheet |
| PDF | .pdf | Formatted document |
| DOCX | .docx | Word document |
| JSON | .json | Raw data |
| XML | .xml | Structured data |

### 9.5 Prompt Templates

**Included Templates:**
1. Login Feature
2. Signup Feature
3. Payment Gateway
4. Banking App
5. E-commerce Checkout
6. Corporate Card System
7. Expense Management
8. KYC Flow
9. Mobile App
10. REST API
11. GraphQL API
12. CRUD Operations

---

## 10. Security Specifications

### Authentication
- Password hashing: bcrypt (12 rounds)
- Session management: JWT with HTTP-only cookies
- OAuth: Secure callback handling
- Rate limiting: 5 requests/minute for auth endpoints

### API Security
- CORS: Configured origins only
- Helmet.js: Security headers
- Input validation: Zod schemas
- SQL injection: Prisma parameterized queries
- XSS: Output sanitization

### File Upload Security
- Max size: 10MB
- Type validation: Magic bytes check
- Storage: Local with unique names
- Cleanup: Automatic after processing

---

## 11. Performance Specifications

### Frontend
- Lighthouse score: > 90
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Bundle size: < 500KB initial

### Backend
- Response time: < 500ms (simple operations)
- Response time: < 30s (AI generation)
- Concurrent users: 100+
- API rate limits per plan

---

## 12. Pricing Plans

### Free Tier
- 50 test cases/day
- 5 projects
- Basic templates
- Email support
- Export: CSV, JSON

### Pro Tier ($29/month)
- Unlimited test cases
- Unlimited projects
- All templates
- Priority support
- Export: All formats
- API access

### Team Tier ($99/month)
- Everything in Pro
- Team collaboration
- 5 team members
- Role management
- Audit logs
- SSO support

---

## 13. File Structure

```
/workspace/project
├── frontend/                    # Next.js application
│   ├── app/
│   │   ├── (auth)/            # Auth pages
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   └── layout.tsx
│   │   ├── (dashboard)/       # Protected pages
│   │   │   ├── dashboard/
│   │   │   ├── generate/
│   │   │   ├── test-cases/
│   │   │   ├── projects/
│   │   │   ├── test-data/
│   │   │   ├── templates/
│   │   │   ├── settings/
│   │   │   └── layout.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx           # Landing page
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                # Base components
│   │   ├── forms/             # Form components
│   │   ├── layout/            # Layout components
│   │   └── features/           # Feature components
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   └── utils.ts
│   ├── hooks/
│   ├── store/
│   └── types/
├── backend/                    # Express.js application
│   ├── src/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── types/
│   │   └── index.ts
│   ├── prisma/
│   │   └── schema.prisma
│   └── package.json
├── docker-compose.yml
└── README.md
```

---

## 14. Implementation Notes

### Phase 1: Foundation
1. Set up monorepo structure
2. Initialize Next.js frontend
3. Initialize Express backend
4. Set up PostgreSQL with Prisma
5. Implement authentication

### Phase 2: Core Features
1. Requirement input module
2. AI integration
3. Test case generation
4. Test case management UI

### Phase 3: Advanced Features
1. Export functionality
2. Test data generator
3. Templates
4. Coverage analytics

### Phase 4: Polish
1. UI/UX refinements
2. Performance optimization
3. Error handling
4. Documentation
