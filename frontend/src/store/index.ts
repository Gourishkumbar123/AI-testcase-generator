import { create } from 'zustand';
import type { User, TestCase, Project, CoverageMetrics, GenerationResponse } from '@/types';

interface AppState {
  user: User | null;
  testCases: TestCase[];
  projects: Project[];
  coverage: CoverageMetrics | null;
  isLoading: boolean;
  isGenerating: boolean;
  setUser: (user: User | null) => void;
  setTestCases: (testCases: TestCase[]) => void;
  addTestCases: (testCases: TestCase[]) => void;
  removeTestCase: (id: string) => void;
  updateTestCase: (id: string, updates: Partial<TestCase>) => void;
  setProjects: (projects: Project[]) => void;
  addProject: (project: Project) => void;
  removeProject: (id: string) => void;
  setCoverage: (coverage: CoverageMetrics | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setIsGenerating: (isGenerating: boolean) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  testCases: [],
  projects: [],
  coverage: null,
  isLoading: false,
  isGenerating: false,
  setUser: (user) => set({ user }),
  setTestCases: (testCases) => set({ testCases }),
  addTestCases: (newTestCases) => set((state) => ({ 
    testCases: [...state.testCases, ...newTestCases] 
  })),
  removeTestCase: (id) => set((state) => ({ 
    testCases: state.testCases.filter((tc) => tc.id !== id) 
  })),
  updateTestCase: (id, updates) => set((state) => ({ 
    testCases: state.testCases.map((tc) => 
      tc.id === id ? { ...tc, ...updates } : tc 
    ) 
  })),
  setProjects: (projects) => set({ projects }),
  addProject: (project) => set((state) => ({ 
    projects: [...state.projects, project] 
  })),
  removeProject: (id) => set((state) => ({ 
    projects: state.projects.filter((p) => p.id !== id) 
  })),
  setCoverage: (coverage) => set({ coverage }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),
}));

// Demo user for testing
export const demoUser: User = {
  id: 'demo-user-1',
  email: 'demo@testforge.ai',
  name: 'Demo User',
  plan: 'free',
  dailyUsage: 25,
  createdAt: new Date().toISOString(),
};

// Demo data for testing
export const demoTestCases: TestCase[] = [
  {
    id: 'tc-001',
    title: 'Verify user can login with valid credentials',
    type: 'FUNCTIONAL',
    priority: 'P0',
    severity: 'Critical',
    preconditions: 'User must be registered with valid email and password',
    testSteps: ['Navigate to login page', 'Enter valid email', 'Enter valid password', 'Click login button'],
    testData: 'email: test@example.com, password: Test123!',
    expectedResult: 'User should be successfully logged in and redirected to dashboard',
    module: 'Authentication',
    status: 'active',
    userId: 'demo-user-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tc-002',
    title: 'Verify user cannot login with invalid password',
    type: 'NEGATIVE',
    priority: 'P1',
    severity: 'High',
    preconditions: 'User must be registered with valid email',
    testSteps: ['Navigate to login page', 'Enter valid email', 'Enter invalid password', 'Click login button'],
    testData: 'email: test@example.com, password: WrongPassword123!',
    expectedResult: 'Error message should be displayed: "Invalid email or password"',
    module: 'Authentication',
    status: 'active',
    userId: 'demo-user-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'tc-003',
    title: 'Verify password field accepts maximum 128 characters',
    type: 'BOUNDARY',
    priority: 'P2',
    severity: 'Medium',
    preconditions: 'User must be on registration page',
    testSteps: ['Navigate to registration page', 'Enter valid name and email', 'Enter 128 characters in password field', 'Enter matching confirm password', 'Click register button'],
    testData: 'password: 128 character string',
    expectedResult: 'Password should be accepted and registration should succeed',
    module: 'Authentication',
    status: 'active',
    userId: 'demo-user-1',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const demoProjects: Project[] = [
  {
    id: 'proj-001',
    name: 'E-Commerce Platform',
    description: 'Full-stack e-commerce application with payment integration',
    userId: 'demo-user-1',
    testCaseCount: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'proj-002',
    name: 'Banking API',
    description: 'REST API for core banking operations',
    userId: 'demo-user-1',
    testCaseCount: 32,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const demoCoverage: CoverageMetrics = {
  functional: 92,
  boundary: 78,
  negative: 85,
  security: 65,
  api: 88,
  accessibility: 72,
  overall: 80,
};
