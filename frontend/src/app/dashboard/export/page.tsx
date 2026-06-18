'use client';

import { useState } from 'react';
import { Download, FileSpreadsheet, FileJson, FileText, Code, Copy, Check } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Select, Badge } from '@/components/ui';
import { demoTestCases } from '@/store';
import { cn } from '@/lib/utils';

const exportFormats = [
  { id: 'xlsx', name: 'Excel', icon: FileSpreadsheet, description: 'Multi-sheet workbook with formatting', extension: '.xlsx' },
  { id: 'csv', name: 'CSV', icon: FileJson, description: 'Simple spreadsheet format', extension: '.csv' },
  { id: 'pdf', name: 'PDF', icon: FileText, description: 'Formatted document for sharing', extension: '.pdf' },
  { id: 'docx', name: 'Word', icon: FileText, description: 'Microsoft Word document', extension: '.docx' },
  { id: 'json', name: 'JSON', icon: FileJson, description: 'Raw data format', extension: '.json' },
  { id: 'xml', name: 'XML', icon: FileJson, description: 'Structured data format', extension: '.xml' },
];

export default function ExportPage() {
  const [selectedFormat, setSelectedFormat] = useState('xlsx');
  const [copied, setCopied] = useState(false);

  const testCases = demoTestCases;

  const handleExport = () => {
    const format = exportFormats.find(f => f.id === selectedFormat);
    if (!format) return;

    let content: string;
    let filename: string;
    let mimeType: string;

    switch (selectedFormat) {
      case 'json':
        content = JSON.stringify(testCases, null, 2);
        filename = `test-cases${format.extension}`;
        mimeType = 'application/json';
        break;
      case 'csv':
        const headers = ['ID', 'Title', 'Type', 'Priority', 'Severity', 'Preconditions', 'Test Steps', 'Expected Result', 'Module'];
        const rows = testCases.map(tc => [
          tc.id, 
          `"${tc.title}"`, 
          tc.type, 
          tc.priority, 
          tc.severity,
          `"${tc.preconditions}"`,
          `"${tc.testSteps.join('; ')}"`,
          `"${tc.expectedResult}"`,
          tc.module
        ].join(','));
        content = [headers.join(','), ...rows].join('\n');
        filename = `test-cases${format.extension}`;
        mimeType = 'text/csv';
        break;
      default:
        // For other formats, show a message
        alert('This export format requires server-side processing. JSON and CSV are available for immediate download.');
        return;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyToClipboard = () => {
    const content = JSON.stringify(testCases, null, 2);
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Export Test Cases</h1>
        <p className="text-slate-600 mt-1">Download your test cases in various formats</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Export Formats */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Select Export Format</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {exportFormats.map(format => (
                  <button
                    key={format.id}
                    onClick={() => setSelectedFormat(format.id)}
                    className={cn(
                      'p-4 rounded-lg border-2 text-left transition-all',
                      selectedFormat === format.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                  >
                    <format.icon className={cn(
                      'w-8 h-8 mb-3',
                      selectedFormat === format.id ? 'text-indigo-500' : 'text-slate-400'
                    )} />
                    <h4 className="font-medium text-slate-900">{format.name}</h4>
                    <p className="text-sm text-slate-500 mt-1">{format.description}</p>
                    <Badge variant="neutral" className="mt-2">{format.extension}</Badge>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-slate-50 rounded-lg">
                <h4 className="font-medium text-slate-900 mb-2">Export Summary</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-slate-500">Selected Format:</span>
                    <span className="ml-2 font-medium">{exportFormats.find(f => f.id === selectedFormat)?.name}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Test Cases:</span>
                    <span className="ml-2 font-medium">{testCases.length}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Estimated Size:</span>
                    <span className="ml-2 font-medium">~{Math.ceil(testCases.length * 0.5)} KB</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-4 mt-6">
                <Button onClick={handleExport} className="flex-1">
                  <Download className="w-4 h-4 mr-2" />
                  Export Test Cases
                </Button>
                <Button variant="secondary" onClick={handleCopyToClipboard}>
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 mr-2" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copy JSON
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Test Management Integration */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle>Test Management Tools</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: 'Jira', description: 'Export to Jira Test Management' },
                { name: 'TestRail', description: 'Sync with TestRail' },
                { name: 'Azure DevOps', description: 'Integrate with ADO' },
                { name: 'Zephyr', description: 'Connect to Zephyr Scale' },
                { name: 'Xray', description: 'Jira Xray integration' },
              ].map(tool => (
                <div key={tool.name} className="p-3 border border-slate-200 rounded-lg hover:border-indigo-300 transition-colors cursor-pointer">
                  <h4 className="font-medium text-slate-900 text-sm">{tool.name}</h4>
                  <p className="text-xs text-slate-500">{tool.description}</p>
                  <Badge variant="warning" className="mt-2">Pro Feature</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Recent Exports</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-slate-500">
                <p>No recent exports</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
