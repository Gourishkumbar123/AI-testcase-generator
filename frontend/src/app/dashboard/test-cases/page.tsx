'use client';

import { useState } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  MoreVertical,
  ChevronDown,
  ChevronUp,
  CheckSquare,
  Square,
  Plus,
  Edit2,
  Copy,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Input, Select, Badge } from '@/components/ui';
import { demoTestCases } from '@/store';
import { cn, formatDate, getTestCaseTypeColor, getPriorityColor, getSeverityColor } from '@/lib/utils';
import type { TestCase, TestCaseType, Priority, Status } from '@/types';

const statusOptions = [
  { value: 'all', label: 'All Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Active' },
  { value: 'archived', label: 'Archived' },
];

const typeOptions = [
  { value: 'all', label: 'All Types' },
  { value: 'FUNCTIONAL', label: 'Functional' },
  { value: 'NEGATIVE', label: 'Negative' },
  { value: 'BOUNDARY', label: 'Boundary' },
  { value: 'API', label: 'API' },
  { value: 'SECURITY', label: 'Security' },
  { value: 'PERFORMANCE', label: 'Performance' },
  { value: 'ACCESSIBILITY', label: 'Accessibility' },
];

const priorityOptions = [
  { value: 'all', label: 'All Priorities' },
  { value: 'P0', label: 'P0' },
  { value: 'P1', label: 'P1' },
  { value: 'P2', label: 'P2' },
  { value: 'P3', label: 'P3' },
];

export default function TestCasesPage() {
  const [testCases] = useState<TestCase[]>(demoTestCases);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [selectedCases, setSelectedCases] = useState<string[]>([]);
  const [sortField, setSortField] = useState<'title' | 'priority' | 'createdAt'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [expandedCase, setExpandedCase] = useState<string | null>(null);

  const filteredCases = testCases
    .filter(tc => {
      if (searchQuery && !tc.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (statusFilter !== 'all' && tc.status !== statusFilter) return false;
      if (typeFilter !== 'all' && tc.type !== typeFilter) return false;
      if (priorityFilter !== 'all' && tc.priority !== priorityFilter) return false;
      return true;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'priority') {
        comparison = a.priority.localeCompare(b.priority);
      } else {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const toggleSelectAll = () => {
    if (selectedCases.length === filteredCases.length) {
      setSelectedCases([]);
    } else {
      setSelectedCases(filteredCases.map(tc => tc.id));
    }
  };

  const toggleCaseSelection = (id: string) => {
    setSelectedCases(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    );
  };

  const toggleSort = (field: 'title' | 'priority' | 'createdAt') => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const SortIcon = ({ field }: { field: 'title' | 'priority' | 'createdAt' }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />;
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Test Cases</h1>
          <p className="text-slate-600 mt-1">{filteredCases.length} test cases</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="secondary">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            New Test Case
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="Search test cases..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select
                options={statusOptions}
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-32"
              />
              <Select
                options={typeOptions}
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="w-36"
              />
              <Select
                options={priorityOptions}
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-32"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedCases.length > 0 && (
        <Card className="mb-4 bg-indigo-50 border-indigo-200">
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-indigo-700">
                {selectedCases.length} selected
              </span>
              <div className="flex items-center space-x-2">
                <Button variant="ghost" size="sm">
                  <Copy className="w-4 h-4 mr-1" />
                  Duplicate
                </Button>
                <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Test Cases Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-4 py-3 text-left">
                  <button
                    onClick={toggleSelectAll}
                    className="p-1 hover:bg-slate-200 rounded transition-colors"
                  >
                    {selectedCases.length === filteredCases.length && filteredCases.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-indigo-500" />
                    ) : (
                      <Square className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  <button
                    onClick={() => toggleSort('title')}
                    className="flex items-center space-x-1 hover:text-slate-700"
                  >
                    <span>Test Case</span>
                    <SortIcon field="title" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Type
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  <button
                    onClick={() => toggleSort('priority')}
                    className="flex items-center space-x-1 hover:text-slate-700"
                  >
                    <span>Priority</span>
                    <SortIcon field="priority" />
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Severity
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  <button
                    onClick={() => toggleSort('createdAt')}
                    className="flex items-center space-x-1 hover:text-slate-700"
                  >
                    <span>Created</span>
                    <SortIcon field="createdAt" />
                  </button>
                </th>
                <th className="px-4 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredCases.map((tc) => (
                <>
                  <tr 
                    key={tc.id}
                    className={cn(
                      'hover:bg-slate-50 transition-colors',
                      selectedCases.includes(tc.id) && 'bg-indigo-50/50'
                    )}
                  >
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleCaseSelection(tc.id)}
                        className="p-1 hover:bg-slate-200 rounded transition-colors"
                      >
                        {selectedCases.includes(tc.id) ? (
                          <CheckSquare className="w-4 h-4 text-indigo-500" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">{tc.title}</p>
                        <p className="text-xs text-slate-500 font-mono">{tc.id}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={getTestCaseTypeColor(tc.type)}>
                        {tc.type}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={getPriorityColor(tc.priority)}>
                        {tc.priority}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge className={getSeverityColor(tc.severity)}>
                        {tc.severity}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge 
                        variant={
                          tc.status === 'active' ? 'success' : 
                          tc.status === 'draft' ? 'warning' : 'neutral'
                        }
                      >
                        {tc.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-500">
                      {formatDate(tc.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end space-x-1">
                        <button className="p-1.5 hover:bg-slate-100 rounded transition-colors">
                          <Edit2 className="w-4 h-4 text-slate-400" />
                        </button>
                        <button className="p-1.5 hover:bg-slate-100 rounded transition-colors">
                          <Copy className="w-4 h-4 text-slate-400" />
                        </button>
                        <button className="p-1.5 hover:bg-red-50 rounded transition-colors">
                          <Trash2 className="w-4 h-4 text-slate-400 hover:text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Expanded Details */}
                  {expandedCase === tc.id && (
                    <tr key={`${tc.id}-details`}>
                      <td colSpan={8} className="px-4 py-4 bg-slate-50">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="text-sm font-medium text-slate-700 mb-2">Module</h4>
                            <p className="text-sm text-slate-600">{tc.module}</p>
                            
                            <h4 className="text-sm font-medium text-slate-700 mb-2 mt-4">Preconditions</h4>
                            <p className="text-sm text-slate-600">{tc.preconditions}</p>
                            
                            <h4 className="text-sm font-medium text-slate-700 mb-2 mt-4">Expected Result</h4>
                            <p className="text-sm text-slate-600">{tc.expectedResult}</p>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-slate-700 mb-2">Test Steps</h4>
                            <ol className="list-decimal list-inside text-sm text-slate-600 space-y-1">
                              {tc.testSteps.map((step, i) => (
                                <li key={i}>{step}</li>
                              ))}
                            </ol>
                            
                            {tc.testData && (
                              <>
                                <h4 className="text-sm font-medium text-slate-700 mb-2 mt-4">Test Data</h4>
                                <p className="text-sm text-slate-600 font-mono bg-white p-2 rounded border">
                                  {tc.testData}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        </div>

        {filteredCases.length === 0 && (
          <CardContent className="py-12 text-center">
            <p className="text-slate-500">No test cases found matching your criteria</p>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
