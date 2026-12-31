'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Layout, ChevronRight, Sparkles, Zap, CreditCard, ShoppingCart, Building2, FileText, Smartphone, Globe } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';

const templates = [
  {
    id: 'login',
    name: 'Login Feature',
    category: 'Authentication',
    description: 'Comprehensive test cases for user authentication including positive, negative, and security scenarios.',
    icon: Zap,
    color: 'from-blue-500 to-blue-600',
    testCasesCount: 24,
  },
  {
    id: 'signup',
    name: 'Signup / Registration',
    category: 'Authentication',
    description: 'User registration flow with validation, email verification, and error handling.',
    icon: FileText,
    color: 'from-indigo-500 to-indigo-600',
    testCasesCount: 18,
  },
  {
    id: 'payment',
    name: 'Payment Gateway',
    category: 'Finance',
    description: 'Payment processing including card validation, transaction handling, and error scenarios.',
    icon: CreditCard,
    color: 'from-emerald-500 to-emerald-600',
    testCasesCount: 32,
  },
  {
    id: 'banking',
    name: 'Banking App',
    category: 'Finance',
    description: 'Core banking operations including transfers, balance checks, and account management.',
    icon: Building2,
    color: 'from-purple-500 to-purple-600',
    testCasesCount: 45,
  },
  {
    id: 'ecommerce',
    name: 'E-commerce Checkout',
    category: 'E-commerce',
    description: 'Complete shopping flow from cart to order confirmation including payment and shipping.',
    icon: ShoppingCart,
    color: 'from-amber-500 to-amber-600',
    testCasesCount: 38,
  },
  {
    id: 'corporate-card',
    name: 'Corporate Card System',
    category: 'Finance',
    description: 'Corporate card management including spending limits, approvals, and expense tracking.',
    icon: CreditCard,
    color: 'from-cyan-500 to-cyan-600',
    testCasesCount: 28,
  },
  {
    id: 'expense',
    name: 'Expense Management',
    category: 'Finance',
    description: 'Expense reporting, approval workflows, and reimbursement processing.',
    icon: FileText,
    color: 'from-teal-500 to-teal-600',
    testCasesCount: 22,
  },
  {
    id: 'kyc',
    name: 'KYC Flow',
    category: 'Compliance',
    description: 'Know Your Customer verification including document upload, validation, and approval.',
    icon: FileText,
    color: 'from-rose-500 to-rose-600',
    testCasesCount: 26,
  },
  {
    id: 'mobile',
    name: 'Mobile App',
    category: 'Mobile',
    description: 'Cross-platform mobile testing including iOS, Android, gestures, and device compatibility.',
    icon: Smartphone,
    color: 'from-slate-600 to-slate-700',
    testCasesCount: 35,
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'API',
    description: 'API testing covering CRUD operations, authentication, error handling, and performance.',
    icon: Globe,
    color: 'from-orange-500 to-orange-600',
    testCasesCount: 40,
  },
  {
    id: 'crud',
    name: 'CRUD Operations',
    category: 'Backend',
    description: 'Create, Read, Update, Delete operations with validation, authorization, and edge cases.',
    icon: FileText,
    color: 'from-lime-500 to-lime-600',
    testCasesCount: 20,
  },
  {
    id: 'graphql',
    name: 'GraphQL API',
    category: 'API',
    description: 'GraphQL queries, mutations, subscriptions, and validation testing.',
    icon: Globe,
    color: 'from-pink-500 to-pink-600',
    testCasesCount: 30,
  },
];

const categories = ['All', 'Authentication', 'Finance', 'E-commerce', 'Compliance', 'Mobile', 'API', 'Backend'];

export default function TemplatesPage() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

  const filteredTemplates = selectedCategory === 'All' 
    ? templates 
    : templates.filter(t => t.category === selectedCategory);

  const handleUseTemplate = (templateId: string) => {
    router.push(`/dashboard/generate?template=${encodeURIComponent(templateId)}`);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Prompt Templates</h1>
        <p className="text-slate-600 mt-1">Use pre-built templates to generate test cases faster</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-medium transition-colors',
              selectedCategory === category
                ? 'bg-indigo-500 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
            )}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map(template => (
          <Card 
            key={template.id} 
            hover 
            className={cn(
              'cursor-pointer transition-all',
              selectedTemplate === template.id && 'ring-2 ring-indigo-500'
            )}
            onClick={() => setSelectedTemplate(template.id)}
          >
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className={cn(
                  'w-12 h-12 rounded-lg bg-gradient-to-br flex items-center justify-center',
                  template.color
                )}>
                  <template.icon className="w-6 h-6 text-white" />
                </div>
                <Badge variant="neutral">{template.testCasesCount} TC</Badge>
              </div>
              
              <h3 className="text-lg font-semibold text-slate-900 mb-1">{template.name}</h3>
              <p className="text-sm text-slate-500 mb-3">{template.category}</p>
              <p className="text-sm text-slate-600 line-clamp-2 mb-4">
                {template.description}
              </p>
              
              <Button 
                className="w-full" 
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUseTemplate(template.id);
                }}
              >
                Use Template
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <Layout className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No templates found in this category</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
