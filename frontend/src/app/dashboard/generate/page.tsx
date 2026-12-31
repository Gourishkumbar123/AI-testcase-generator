'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  LayoutTemplate,
  X,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Textarea, Input, Select, Checkbox, Badge } from '@/components/ui';
import { cn, getTestCaseTypeColor, getPriorityColor, getSeverityColor } from '@/lib/utils';
import { ApiError, generateTestCasesRequest, getToken } from '@/lib/api';
import { getPromptTemplate, type PromptTemplate } from '@/lib/templates';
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

type InputTab = 'text' | 'file' | 'url' | 'api';

const DEFAULT_TYPES: TestCaseType[] = ['FUNCTIONAL', 'NEGATIVE', 'BOUNDARY'];

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_FILE_TEXT_LENGTH = 100_000;
const TEXT_FILE_EXTENSIONS = ['txt', 'md', 'markdown', 'json', 'csv', 'xml', 'yaml', 'yml', 'log'];
const BINARY_FILE_EXTENSIONS = ['pdf', 'doc', 'docx', 'xls', 'xlsx'];
const ACCEPTED_FILE_TYPES = TEXT_FILE_EXTENSIONS.map(ext => `.${ext}`).join(',');

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function GeneratePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const templateId = searchParams.get('template');

  const [activeTab, setActiveTab] = useState<InputTab>('text');
  const [requirement, setRequirement] = useState('');
  const [module, setModule] = useState('');
  const [priority, setPriority] = useState('all');
  const [selectedTypes, setSelectedTypes] = useState<TestCaseType[]>(DEFAULT_TYPES);
  const [appliedTemplate, setAppliedTemplate] = useState<PromptTemplate | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCases, setGeneratedCases] = useState<GeneratedTestCase[]>([]);
  const [coverage, setCoverage] = useState<CoverageMetrics | null>(null);
  const [expandedCase, setExpandedCase] = useState<string | null>(null);
  const [selectedCases, setSelectedCases] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: number; chars: number } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isReadingFile, setIsReadingFile] = useState(false);

  // Apply a prompt template when arriving from /dashboard/templates ("Use Template")
  useEffect(() => {
    if (!templateId) {
      setAppliedTemplate(null);
      return;
    }
    const template = getPromptTemplate(templateId);
    if (!template) {
      setAppliedTemplate(null);
      setError(`Template "${templateId}" was not found. You can still write your own requirement.`);
      return;
    }
    setActiveTab('text');
    setRequirement(template.requirement);
    setModule(template.module);
    setPriority('all');
    setSelectedTypes(template.types);
    setAppliedTemplate(template);
    setError(null);
    setUploadedFile(null);
    setFileError(null);
  }, [templateId]);

  const handleClearTemplate = () => {
    setRequirement('');
    setModule('');
    setPriority('all');
    setSelectedTypes(DEFAULT_TYPES);
    setAppliedTemplate(null);
    setError(null);
    setUploadedFile(null);
    setFileError(null);
    if (templateId) {
      router.replace('/dashboard/generate');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Reset the input so selecting the same file again still triggers onChange
    e.target.value = '';
    if (!file) return;

    setFileError(null);
    const ext = file.name.includes('.') ? file.name.split('.').pop()!.toLowerCase() : '';

    if (!TEXT_FILE_EXTENSIONS.includes(ext)) {
      setUploadedFile(null);
      if (BINARY_FILE_EXTENSIONS.includes(ext)) {
        setFileError(
          `Text cannot be extracted from .${ext} files in the browser. Please upload a .txt, .md, .json, .csv, .xml or .yaml file, or paste the content in the Text tab.`
        );
      } else {
        setFileError(
          `Unsupported file type${ext ? ` ".${ext}"` : ''}. Supported formats: TXT, MD, JSON, CSV, XML, YAML, LOG.`
        );
      }
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setUploadedFile(null);
      setFileError(`File is too large (${formatFileSize(file.size)}). Maximum size is 10MB.`);
      return;
    }

    setIsReadingFile(true);
    try {
      const text = (await file.text()).replace(/^\uFEFF/, '');
      const trimmed = text.trim();
      if (!trimmed) {
        setUploadedFile(null);
        setFileError('The selected file is empty.');
        return;
      }
      if (trimmed.length > MAX_FILE_TEXT_LENGTH) {
        setUploadedFile(null);
        setFileError(
          `The file contains too much text (${trimmed.length.toLocaleString()} characters). Maximum is ${MAX_FILE_TEXT_LENGTH.toLocaleString()} characters.`
        );
        return;
      }
      setRequirement(trimmed);
      setUploadedFile({ name: file.name, size: file.size, chars: trimmed.length });
      setError(null);
    } catch {
      setUploadedFile(null);
      setFileError('Could not read the selected file. Please try again.');
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setFileError(null);
    setRequirement('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTypeToggle = (type: TestCaseType) => {
    setSelectedTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleGenerate = async () => {
    setError(null);

    if (!requirement.trim()) {
      setError(activeTab === 'file' ? 'Please upload a requirement file.' : 'Please enter a requirement.');
      return;
    }
    if (requirement.trim().length < 10) {
      setError('Requirement must be at least 10 characters long.');
      return;
    }
    if (selectedTypes.length === 0) {
      setError('Select at least one test case type.');
      return;
    }
    if (!getToken()) {
      setError('You need to sign in before generating test cases.');
      return;
    }
    
    setIsGenerating(true);
    try {
      const result = await generateTestCasesRequest({
        requirement: requirement.trim(),
        types: selectedTypes,
        module: module.trim() || undefined,
        priority: priority === 'all' ? undefined : (priority as Priority),
      });
      setGeneratedCases(result.testCases);
      setCoverage(result.coverage);
      setSelectedCases([]);
      setExpandedCase(null);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError('Your session has expired. Please sign in again.');
      } else {
        setError(err instanceof Error ? err.message : 'Failed to generate test cases. Please try again.');
      }
    } finally {
      setIsGenerating(false);
    }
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

      {/* Applied template banner */}
      {appliedTemplate && (
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-3">
          <div className="flex items-start gap-2 text-sm text-indigo-800">
            <LayoutTemplate className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>
              <strong>Template applied: {appliedTemplate.name}.</strong>{' '}
              The requirement, module and test case types have been prefilled — review or edit them, then click Generate Test Cases.
            </span>
          </div>
          <Button variant="secondary" size="sm" onClick={handleClearTemplate} className="flex-shrink-0">
            <X className="w-4 h-4 mr-1" />
            Clear template
          </Button>
        </div>
      )}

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
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-6 text-center">
                    <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
                    <p className="text-base font-medium text-slate-800 mb-1">
                      Upload a requirement file
                    </p>
                    <p className="text-sm text-slate-500 mb-4">
                      The file content will be used as the requirement for test case generation.
                    </p>
                    <input
                      ref={fileInputRef}
                      id="requirement-file"
                      type="file"
                      accept={ACCEPTED_FILE_TYPES}
                      onChange={handleFileChange}
                      disabled={isReadingFile}
                      className="sr-only"
                      aria-label="Upload requirement file"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => fileInputRef.current?.click()}
                      isLoading={isReadingFile}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {uploadedFile ? 'Choose Another File' : 'Choose File'}
                    </Button>
                    <p className="text-xs text-slate-500 mt-3">
                      Supported: TXT, MD, JSON, CSV, XML, YAML, LOG (Max 10MB)
                    </p>
                  </div>

                  {fileError && (
                    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                      <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                      <span>{fileError}</span>
                    </div>
                  )}

                  {uploadedFile && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-start gap-3 min-w-0">
                          <FileText className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 break-all">{uploadedFile.name}</p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {formatFileSize(uploadedFile.size)} • {uploadedFile.chars.toLocaleString()} characters extracted
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleRemoveFile}
                          aria-label="Remove file"
                          className="p-1 text-slate-500 hover:text-red-600 rounded-md hover:bg-white/70"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="mt-3 rounded-md bg-white border border-emerald-100 p-3 text-xs font-mono text-slate-600 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                        {requirement.slice(0, 1200)}{requirement.length > 1200 ? '\n…' : ''}
                      </div>
                      <p className="mt-2 text-xs text-slate-500">
                        This content will be used as the requirement. Switch to the Text tab to review or edit it.
                      </p>
                    </div>
                  )}

                  {!uploadedFile && !fileError && (
                    <p className="text-sm text-slate-500 text-center">
                      No file selected yet.
                    </p>
                  )}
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

              {error && (
                <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <span>{error}</span>
                    {error.includes('sign in') && (
                      <a href="/login" className="ml-1 font-medium underline">Sign in</a>
                    )}
                  </div>
                </div>
              )}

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
                          <div onClick={(e) => e.stopPropagation()}>
                            <Checkbox
                              checked={selectedCases.includes(tc.id)}
                              onChange={() => toggleCaseSelection(tc.id)}
                            />
                          </div>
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

export default function GeneratePage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 lg:p-8">
          <p className="text-slate-500">Loading…</p>
        </div>
      }
    >
      <GeneratePageContent />
    </Suspense>
  );
}
