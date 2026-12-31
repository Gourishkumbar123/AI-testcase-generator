export type TestCaseType =
  | 'FUNCTIONAL'
  | 'NEGATIVE'
  | 'BOUNDARY'
  | 'API'
  | 'DATABASE'
  | 'SECURITY'
  | 'ACCESSIBILITY'
  | 'PERFORMANCE'
  | 'SMOKE'
  | 'REGRESSION'
  | 'SANITY'
  | 'INTEGRATION'
  | 'UI'
  | 'MOBILE'
  | 'EXPLORATORY'
  | 'UAT';

export type Priority = 'P0' | 'P1' | 'P2' | 'P3';
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';
export type Status = 'draft' | 'active' | 'archived';
export type Plan = 'free' | 'pro' | 'team';

export interface User {
  id: string;
  email: string;
  name: string;
  image?: string | null;
  company?: string | null;
  jobTitle?: string | null;
  plan: Plan;
  dailyUsage: number;
  createdAt: string;
}

export interface TestCase {
  id: string;
  title: string;
  description?: string;
  type: TestCaseType;
  priority: Priority;
  severity: Severity;
  preconditions: string;
  testSteps: string[];
  testData?: string;
  expectedResult: string;
  module: string;
  status: Status;
  projectId?: string;
  userId: string;
  sourceRequirement?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  userId: string;
  testCaseCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CoverageMetrics {
  functional: number;
  boundary: number;
  negative: number;
  security: number;
  api: number;
  accessibility: number;
  overall: number;
}

export interface GeneratedTestCase {
  id: string;
  title: string;
  type: TestCaseType;
  priority: Priority;
  severity: Severity;
  preconditions: string;
  testSteps: string[];
  testData?: string;
  expectedResult: string;
  module: string;
}

export interface GenerationRequest {
  requirement: string;
  types: TestCaseType[];
  module?: string;
  priority?: Priority;
}

export interface GenerationResponse {
  testCases: GeneratedTestCase[];
  coverage: CoverageMetrics;
  analysis: {
    features: string[];
    validations: string[];
    edgeCases: string[];
    risks: string[];
  };
}

export interface TestDataRequest {
  type: string;
  count: number;
  format: 'json' | 'csv' | 'sql';
}

export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  prompt: string;
  icon: string;
}

export interface PricingPlan {
  id: string;
  name: string;
  price: number;
  period: 'month' | 'year';
  features: string[];
  limits: {
    dailyTestCases: number;
    projects: number;
    teamMembers?: number;
  };
  isPopular?: boolean;
}

export interface FileUpload {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
}
