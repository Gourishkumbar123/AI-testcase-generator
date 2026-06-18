'use client';

import { useState } from 'react';
import { 
  FileText, 
  Upload, 
  Link2, 
  Terminal, 
  Sparkles,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Textarea, Input, Select, Checkbox, Badge } from '@/components/ui';
import { cn, getTestCaseTypeColor, getPriorityColor, getSeverityColor } from '@/lib/utils';
import type { TestCaseType, Priority, GeneratedTestCase, CoverageMetrics } from '@/types';

const testTypes: { value: TestCaseType; label: string }[] = [
  { value: 'FUNCTIONAL', label: 'Functional' },
  { value: 'NEGATIVE', label: 'Negative' },
  { value: 'BOUNDARY', label: 'Boundary' },
  { value: 'API', label: 'API' },
  { value: 'DATABASE', label: 'Database' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'ACCESSIBILITY', label: 'Accessibility' },
  { value: 'PERFORMANCE', label: 'Performance' },
  { value: 'SMOKE', label: 'Smoke' },
  { value: 'REGRESSION', label: 'Regression' },
  { value: 'SANITY', label: 'Sanity' },
  { value: 'INTEGRATION', label: 'Integration' },
  { value: 'UI', label: 'UI' },
  { value: 'MOBILE', label: 'Mobile' },
];

const priorityOptions = [
  { value: 'all', label: 'All Priorities' },
  { value: 'P0', label: 'P0 - Critical' },
  { value: 'P1', label: 'P1 - High' },
  { value: 'P2', label: 'P2 - Medium' },
  { value: 'P3', label: 'P3 - Low' },
];

// Mock generated test cases for demo
const mockGeneratedTestCases: GeneratedTestCase[] = [
  {
    id: 'TC-001',
    title: 'Verify user can login with valid email and password',
    type: 'FUNCTIONAL',
    priority: 'P0',
    severity: 'Critical',
    preconditions: 'User must be registered with a valid email and password',
    testSteps: [
      'Navigate to the login page',
      'Enter valid email address in the email field',
      'Enter valid password in the password field',
      'Click the "Login" button',
    ],
    testData: 'email: john@example.com, password: Test@123',
    expectedResult: 'User should be successfully logged in and redirected to the dashboard page',
    module: 'Authentication',
  },
  {
    id: 'TC-002',
    title: 'Verify system displays error for invalid password',
    type: 'NEGATIVE',
    priority: 'P1',
    severity: 'High',
    preconditions: 'User must be registered with a valid email',
    testSteps: [
      'Navigate to the login page',
      'Enter valid email address',
      'Enter invalid password (incorrect credentials)',
      'Click the "Login" button',
    ],
    testData: 'email: john@example.com, password: WrongPassword123',
    expectedResult: 'System should display error message "Invalid email or password"',
    module: 'Authentication',
  },
  {
    id: 'TC-003',
    title: 'Verify password field accepts maximum 128 characters',
    type: 'BOUNDARY',
    priority: 'P2',
    severity: 'Medium',
    preconditions: 'User must be on registration page',
    testSteps: [
      'Navigate to the registration page',
      'Enter valid name and email',
      'Enter 128 characters in password field',
      'Enter matching confirm password',
      'Click "Register" button',
    ],
    testData: 'password: aBcD1234!' + 'x'.repeat(119),
    expectedResult: 'Password should be accepted and registration should succeed',
    module: 'Authentication',
  },
  {
    id: 'TC-004',
    title: 'Verify SQL injection attack is prevented in login form',
    type: 'SECURITY',
    priority: 'P1',
    severity: 'Critical',
    preconditions: 'None',
    testSteps: [
      'Navigate to the login page',
      'Enter SQL injection payload in email field: \' OR \'1\'=\'1',
      'Enter any password',
      'Click the "Login" button',
    ],
    testData: 'email: \' OR \'1\'=\'1, password: anything',
    expectedResult: 'System should reject the input and display validation error, no data breach should occur',
    module: 'Authentication',
  },
  {
    id: 'TC-005',
    title: 'Verify login API returns correct response structure',
    type: 'API',
    priority: 'P1',
    severity: 'High',
    preconditions: 'API endpoint must be accessible',
    testSteps: [
      'Send POST request to /api/auth/login with valid credentials',
      'Verify response status code is 200',
      'Verify response body contains token field',
      'Verify response body contains user object with id, email, name',
    ],
    testData: '{ "email": "john@example.com", "password": "Test@123" }',
    expectedResult: 'Response should return status 200 with valid JWT token and user data',
    module: 'Authentication',
  },
  {
    id: 'TC-006',
    title: 'Verify user can request password reset',
    type: 'FUNCTIONAL',
    priority: 'P2',
    severity: 'Medium',
    preconditions: 'User must be registered with valid email',
    testSteps: [
      'Navigate to the login page',
      'Click "Forgot Password" link',
      'Enter registered email address',
      'Click "Send Reset Link" button',
    ],
    testData: 'email: john@example.com',
    expectedResult: 'System should display success message and send password reset email',
    module: 'Authentication',
  },
];

const mockCoverage: CoverageMetrics = {
  functional: 85,
  boundary: 70,
  negative: 75,
  security: 80,
  api: 90,
  accessibility: 60,
  overall: 77,
};

type InputTab = 'text' | 'file' | 'url' | 'api';

export default function GeneratePage() {
  const [activeTab, setActiveTab] = useState<InputTab>('text');
  const [requirement, setRequirement] = useState('');
  const [module, setModule] = useState('');
  const [priority, setPriority] = useState('all');
  const [selectedTypes, setSelectedTypes] = useState<TestCaseType[]>(['FUNCTIONAL', 'NEGATIVE', 'BOUNDARY']);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCases, setGeneratedCases] = useState<GeneratedTestCase[]>([]);
  const [coverage, setCoverage] = useState<CoverageMetrics | null>(null);
  const [expandedCase, setExpandedCase] = useState<string | null>(null);
  const [selectedCases, setSelectedCases] = useState<string[]>([]);

  const handleTypeToggle = (type: TestCaseType) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    if (!requirement.trim()) {
      alert('Please enter a requirement');
      return;
    }
    
    setIsGenerating(true);
    // Simulate AI generation
    await new Promise(resolve => setTimeout(resolve, 2000));
    setGeneratedCases(mockGeneratedTestCases);
    setCoverage(mockCoverage);
    setIsGenerating(false);
  };

  const toggleCaseSelection = (id: string) => {
    setSelectedCases(prev => 
      prev.includes(id) 
        ? prev.filter(c => c !== id)
        : [...prev, id]
    );
  };

  const toggleExpandCase = (id: string) => {
    setExpandedCase(prev => prev === id ? null : id);
  };

  const handleExport = (format: string) => {
    const dataToExport = selectedCases.length > 0 
      ? generatedCases.filter(tc => selectedCases.includes(tc.id))
      : generatedCases;
    
    let content: string;
    let filename: string;
    let mimeType: string;

    switch (format) {
      case 'json':
        content = JSON.stringify(dataToExport, null, 2);
        filename = 'test-cases.json';
        mimeType = 'application/json';
        break;
      case 'csv':
        const headers = ['ID', 'Title', 'Type', 'Priority', 'Severity', 'Preconditions', 'Test Steps', 'Test Data', 'Expected Result', 'Module'];
        const rows = dataToExport.map(tc => [
          tc.id, tc.title, tc.type, tc.priority, tc.severity,
          `"${tc.preconditions}"`, `"${tc.testSteps.join('; ')}"`,
          tc.testData || '', `"${tc.expectedResult}"`, tc.module
        ].join(','));
        content = [headers.join(','), ...rows].join('\n');
        filename = 'test-cases.csv';
        mimeType = 'text/csv';
        break;
      default:
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Generate Test Cases</h1>
        <p className="text-slate-600 mt-1">Transform requirements into comprehensive test cases with AI</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Input Section */}
        <div className="xl:col-span-2 space-y-6">
          {/* Input Type Tabs */}
          <Card>
            <div className="border-b border-slate-200">
              <div className="flex space-x-1 p-1 bg-slate-100 rounded-lg w-fit m-4 mb-0">
                {[
                  { id: 'text' as const, icon: FileText, label: 'Text' },
                  { id: 'file' as const, icon: Upload, label: 'File' },
                  { id: 'url' as const, icon: Link2, label: 'URL' },
                  { id: 'api' as const, icon: Terminal, label: 'API' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors',
                      activeTab === tab.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    )}
                  >
                    <tab.icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <CardContent className="p-4">
              {activeTab === 'text' && (
                <div className="space-y-4">
                  <Textarea
                    placeholder="Paste your requirement here...

Example:
As a user, I want to login with my email and password so that I can access my account.

Acceptance Criteria:
- User should be able to login with valid credentials
- System should display error for invalid credentials
- User should receive password reset link via email"
                    value={requirement}
                    onChange={(e) => setRequirement(e.target.value)}
                    className="min-h-[300px] font-mono text-sm"
                  />
                  <p className="text-sm text-slate-500">
                    {requirement.length} characters
                  </p>
                </div>
              )}

              {activeTab === 'file' && (
                <div className="space-y-4">
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-indigo-400 transition-colors cursor-pointer">
                    <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-700 mb-2">
                      Drag and drop your files here
                    </p>
                    <p className="text-sm text-slate-500 mb-4">
                      or click to browse
                    </p>
                    <div className="flex flex-wrap justify-center gap-2">
                      {['PDF', 'DOCX', 'JSON', 'SWAGGER', 'POSTMAN'].map(ext => (
                        <span key={ext} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded">
                          {ext}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-500 text-center">
                    Supported: PDF, DOC, DOCX, TXT, CSV, XLSX, JSON, XML (Max 10MB)
                  </p>
                </div>
              )}

              {activeTab === 'url' && (
                <div className="space-y-4">
                  <Input
                    placeholder="Enter URL to a requirement document, Swagger/OpenAPI spec, or Figma file..."
                    type="url"
                  />
                  <p className="text-sm text-slate-500">
                    Supported: GitHub, GitLab, Swagger Hub, Postman, Figma
                  </p>
                </div>
              )}

              {activeTab === 'api' && (
                <div className="space-y-4">
                  <Textarea
                    placeholder="Paste your Swagger/OpenAPI JSON or Postman Collection here..."
                    className="min-h-[300px] font-mono text-sm"
                  />
                  <p className="text-sm text-slate-500">
                    Supports OpenAPI 3.0, Swagger 2.0, and Postman Collection v2.1
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Configuration */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Module / Feature"
                  placeholder="e.g., Authentication, Payment"
                  value={module}
                  onChange={(e) => setModule(e.target.value)}
                />
                <Select
                  label="Priority Filter"
                  options={priorityOptions}
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                  Test Case Types
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {testTypes.map(type => (
                    <Checkbox
                      key={type.value}
                      label={type.label}
                      checked={selectedTypes.includes(type.value)}
                      onChange={() => handleTypeToggle(type.value)}
                    />
                  ))}
                </div>
              </div>

              <Button 
                className="w-full" 
                size="lg"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="animate-spin mr-2 w-5 h-5" />
                    Generating Test Cases...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 w-5 h-5" />
                    Generate Test Cases
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Results Section */}
        <div className="space-y-6">
          {/* Coverage Metrics */}
          {coverage && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle2 className="w-5 h-5 mr-2 text-emerald-500" />
                  Coverage Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-600">Overall</span>
                      <span className="font-medium text-slate-900">{coverage.overall}%</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 rounded-full"
                        style={{ width: `${coverage.overall}%` }}
                      />
                    </div>
                  </div>
                  {Object.entries(coverage).filter(([key]) => key !== 'overall').map(([key, value]) => (
                    <div key={key}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500 capitalize">{key}</span>
                        <span className="text-slate-700">{value}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Generated Test Cases */}
          {generatedCases.length > 0 && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>
                  Generated ({generatedCases.length})
                </CardTitle>
                <div className="flex space-x-2">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleExport('json')}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleExport('csv')}
                  >
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {generatedCases.map(tc => (
                    <div 
                      key={tc.id}
                      className={cn(
                        'border rounded-lg transition-colors',
                        selectedCases.includes(tc.id) 
                          ? 'border-indigo-300 bg-indigo-50' 
                          : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      <div 
                        className="p-3 cursor-pointer"
                        onClick={() => toggleExpandCase(tc.id)}
                      >
                        <div className="flex items-start space-x-3">
                          <Checkbox
                            checked={selectedCases.includes(tc.id)}
                            onChange={() => toggleCaseSelection(tc.id)}
                            onClick={(e) => e.stopPropagation()}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-xs font-mono text-slate-400">{tc.id}</span>
                              <Badge className={getTestCaseTypeColor(tc.type)}>
                                {tc.type}
                              </Badge>
                              <Badge className={getPriorityColor(tc.priority)}>
                                {tc.priority}
                              </Badge>
                            </div>
                            <p className="text-sm font-medium text-slate-900 line-clamp-2">
                              {tc.title}
                            </p>
                          </div>
                          {expandedCase === tc.id ? (
                            <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                          )}
                        </div>
                      </div>

                      {expandedCase === tc.id && (
                        <div className="px-3 pb-3 pt-0 border-t border-slate-100 mt-2">
                          <div className="pt-3 space-y-3 text-sm">
                            <div>
                              <span className="font-medium text-slate-700">Severity:</span>{' '}
                              <Badge className={getSeverityColor(tc.severity)}>{tc.severity}</Badge>
                            </div>
                            <div>
                              <span className="font-medium text-slate-700">Module:</span>{' '}
                              <span className="text-slate-600">{tc.module}</span>
                            </div>
                            <div>
                              <span className="font-medium text-slate-700">Preconditions:</span>
                              <p className="text-slate-600 mt-1">{tc.preconditions}</p>
                            </div>
                            <div>
                              <span className="font-medium text-slate-700">Test Steps:</span>
                              <ol className="list-decimal list-inside text-slate-600 mt-1 space-y-1">
                                {tc.testSteps.map((step, i) => (
                                  <li key={i}>{step}</li>
                                ))}
                              </ol>
                            </div>
                            {tc.testData && (
                              <div>
                                <span className="font-medium text-slate-700">Test Data:</span>
                                <p className="text-slate-600 mt-1 font-mono text-xs bg-slate-100 p-2 rounded">
                                  {tc.testData}
                                </p>
                              </div>
                            )}
                            <div>
                              <span className="font-medium text-slate-700">Expected Result:</span>
                              <p className="text-slate-600 mt-1">{tc.expectedResult}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Empty State */}
          {!generatedCases.length && (
            <Card>
              <CardContent className="py-12 text-center">
                <Sparkles className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500">
                  Enter a requirement and click Generate to create test cases
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
