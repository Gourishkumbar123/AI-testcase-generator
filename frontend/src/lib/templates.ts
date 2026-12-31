import type { TestCaseType } from '@/types';

export interface PromptTemplate {
  id: string;
  name: string;
  module: string;
  types: TestCaseType[];
  requirement: string;
}

export const PROMPT_TEMPLATES: Record<string, PromptTemplate> = {
  login: {
    id: 'login',
    name: 'Login Feature',
    module: 'Authentication',
    types: ['FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'BOUNDARY', 'ACCESSIBILITY'],
    requirement: `As a user, I want to log in with my email and password so that I can securely access my account.

Acceptance Criteria:
- Registered users can log in with a valid email and password and are redirected to the dashboard
- An error message is shown for invalid credentials without revealing whether the email exists
- The account is locked temporarily after 5 consecutive failed login attempts
- Password reset is available via an email link that expires after 30 minutes
- "Remember me" keeps the user signed in for 30 days`,
  },
  signup: {
    id: 'signup',
    name: 'Signup / Registration',
    module: 'Authentication',
    types: ['FUNCTIONAL', 'NEGATIVE', 'BOUNDARY', 'SECURITY', 'UI'],
    requirement: `As a new user, I want to create an account with my name, email and password so that I can start using the application.

Acceptance Criteria:
- Registration requires a valid email, a name and a password of at least 8 characters
- A verification email is sent after successful registration and the account is activated once the link is clicked
- Duplicate email addresses are rejected with a clear error message
- Password and confirm password fields must match
- New users are automatically signed in and redirected to the dashboard`,
  },
  payment: {
    id: 'payment',
    name: 'Payment Gateway',
    module: 'Payments',
    types: ['FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'INTEGRATION', 'BOUNDARY'],
    requirement: `As a customer, I want to pay for my order with a credit or debit card so that I can complete my purchase securely.

Acceptance Criteria:
- Supported cards (Visa, Mastercard, Amex) are accepted and validated with a Luhn check
- Expired cards and invalid CVV values are rejected with specific error messages
- Failed payments do not create an order and show a retry option
- Successful payments generate a receipt and update the order status to "Paid"
- Duplicate payment submissions are prevented (idempotency)
- Card details are never stored in plain text`,
  },
  banking: {
    id: 'banking',
    name: 'Banking App',
    module: 'Banking',
    types: ['FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'INTEGRATION', 'DATABASE'],
    requirement: `As an account holder, I want to view my accounts and transfer money between them so that I can manage my finances.

Acceptance Criteria:
- Users can view account balances and the latest transactions for each account
- Transfers between own accounts complete instantly and show an updated balance
- Transfers above the daily limit or with insufficient funds are rejected
- Each transfer creates an audit entry visible in transaction history
- Concurrent transfer requests are handled safely with no double spending`,
  },
  ecommerce: {
    id: 'ecommerce',
    name: 'E-commerce Checkout',
    module: 'Checkout',
    types: ['FUNCTIONAL', 'NEGATIVE', 'UI', 'INTEGRATION', 'BOUNDARY'],
    requirement: `As a shopper, I want to add products to my cart and complete checkout so that I can buy items online.

Acceptance Criteria:
- Adding items, updating quantities and removing items updates the cart total immediately
- Out-of-stock products cannot be checked out and show a clear message
- Applying a valid coupon reduces the total; invalid or expired coupons show an error
- Checkout collects shipping address and payment details and creates an order confirmation
- Guest checkout is supported without forcing account creation`,
  },
  'corporate-card': {
    id: 'corporate-card',
    name: 'Corporate Card System',
    module: 'Corporate Cards',
    types: ['FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'INTEGRATION', 'API'],
    requirement: `As a finance admin, I want to issue corporate cards with spending limits and approval rules so that employees can pay for business expenses safely.

Acceptance Criteria:
- Admins can issue virtual cards with monthly and per-transaction limits
- Transactions above the configured limit require manager approval before settling
- Employees can freeze and unfreeze their own cards instantly
- Every card transaction is visible to admins with merchant, amount and status
- Blocked merchants or categories are declined with a clear reason`,
  },
  expense: {
    id: 'expense',
    name: 'Expense Management',
    module: 'Expenses',
    types: ['FUNCTIONAL', 'NEGATIVE', 'INTEGRATION', 'UI', 'BOUNDARY'],
    requirement: `As an employee, I want to submit expense reports and track their approval so that I can be reimbursed quickly.

Acceptance Criteria:
- Employees can create an expense report with multiple items, receipts and currency
- Reports can be saved as a draft and submitted for approval
- Approvers can approve or reject with a required comment
- Approved reports move to "Reimbursement pending" and then "Paid"
- Totals are recalculated automatically when items are added, edited or removed`,
  },
  kyc: {
    id: 'kyc',
    name: 'KYC Flow',
    module: 'KYC',
    types: ['FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'BOUNDARY', 'ACCESSIBILITY'],
    requirement: `As a compliance officer, I want to verify customer identity documents so that we meet regulatory requirements.

Acceptance Criteria:
- Customers can upload a government ID, proof of address and a selfie
- Documents must be JPG or PNG under 5MB; unsupported files are rejected
- Expired or unreadable documents are flagged for manual review
- A customer cannot transact until the verification status is "Approved"
- All verification decisions are logged with reviewer, timestamp and reason`,
  },
  mobile: {
    id: 'mobile',
    name: 'Mobile App',
    module: 'Mobile App',
    types: ['FUNCTIONAL', 'NEGATIVE', 'MOBILE', 'UI', 'ACCESSIBILITY'],
    requirement: `As a mobile app user, I want the app to work smoothly on iOS and Android so that I can use the features on the go.

Acceptance Criteria:
- Login and core navigation work on iOS and Android phones and tablets
- Layout adapts to portrait and landscape orientations without horizontal scroll
- Gestures (swipe, pull-to-refresh) behave consistently with platform conventions
- The app handles offline mode gracefully and syncs when connectivity returns
- Push notifications open the correct screen when tapped`,
  },
  'rest-api': {
    id: 'rest-api',
    name: 'REST API',
    module: 'REST API',
    types: ['API', 'FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'PERFORMANCE'],
    requirement: `As an API consumer, I want a REST endpoint to manage resources so that I can integrate it with other systems.

Acceptance Criteria:
- GET /resources returns a paginated list with filtering and sorting
- POST /resources validates input and returns 201 with the created resource
- Invalid or missing fields return 400 with a descriptive error body
- Unauthenticated requests return 401 and unauthorized roles return 403
- Rate limiting returns 429 with a Retry-After header
- Responses use a consistent JSON error format and correct HTTP status codes`,
  },
  crud: {
    id: 'crud',
    name: 'CRUD Operations',
    module: 'Backend',
    types: ['FUNCTIONAL', 'NEGATIVE', 'API', 'DATABASE', 'BOUNDARY'],
    requirement: `As an application user, I want to create, read, update and delete records so that I can manage my data.

Acceptance Criteria:
- Create validates required fields and persists a new record
- Read lists records and fetches a single record by id; a missing id returns 404
- Update modifies only the provided fields and rejects invalid values
- Delete removes the record after confirmation; deleting twice returns 404
- Authorization rules prevent users from modifying records they do not own`,
  },
  graphql: {
    id: 'graphql',
    name: 'GraphQL API',
    module: 'GraphQL API',
    types: ['API', 'FUNCTIONAL', 'NEGATIVE', 'SECURITY', 'PERFORMANCE'],
    requirement: `As a frontend developer, I want to query and mutate data through GraphQL so that I can fetch exactly what the UI needs.

Acceptance Criteria:
- Queries return only the requested fields and support nested relationships
- Mutations validate input and return field-level errors for invalid data
- Unauthorized queries and mutations return an UNAUTHENTICATED error
- Query depth and complexity limits reject excessively expensive requests
- Schema changes are backwards compatible and deprecations include a reason`,
  },
};

export function getPromptTemplate(id: string | null | undefined): PromptTemplate | null {
  if (!id) return null;
  return PROMPT_TEMPLATES[id] ?? null;
}
