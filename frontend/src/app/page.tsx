'use client';

import Link from 'next/link';
import { 
  Sparkles, 
  FileText, 
  Zap, 
  Shield, 
  Database, 
  Globe,
  CheckCircle2,
  ArrowRight,
  Play,
  Upload,
  Wand2,
  Download,
  ClipboardList,
  BarChart3,
  Lock,
  Smartphone,
  Code2,
  Layers,
  RefreshCcw,
  Search,
  Settings,
  Users,
  FileUp,
  Link2,
  Terminal,
  Image,
} from 'lucide-react';
import { Button } from '@/components/ui';
import { Header, Footer } from '@/components/layout/Header';

const features = [
  {
    icon: Sparkles,
    title: 'AI-Powered Generation',
    description: 'Generate comprehensive test cases from requirements, user stories, and APIs using advanced AI.',
    color: 'from-indigo-500 to-indigo-600',
  },
  {
    icon: FileText,
    title: 'Multiple Input Formats',
    description: 'Support for PDF, DOCX, JSON, Swagger, Postman collections, and plain text.',
    color: 'from-emerald-500 to-emerald-600',
  },
  {
    icon: Zap,
    title: '10x Faster',
    description: 'Generate hundreds of test cases in seconds, not hours.',
    color: 'from-amber-500 to-amber-600',
  },
  {
    icon: Shield,
    title: 'Security Testing',
    description: 'Automatic generation of security test cases including SQL injection, XSS, and CSRF.',
    color: 'from-red-500 to-red-600',
  },
  {
    icon: Database,
    title: 'Database Validation',
    description: 'Generate database validation test cases for data integrity and constraints.',
    color: 'from-purple-500 to-purple-600',
  },
  {
    icon: Globe,
    title: 'API Testing',
    description: 'Create comprehensive API test cases from Swagger/OpenAPI specifications.',
    color: 'from-cyan-500 to-cyan-600',
  },
];

const testTypes = [
  { icon: ClipboardList, name: 'Functional', description: 'Happy path scenarios' },
  { icon: Shield, name: 'Security', description: 'Vulnerability testing' },
  { icon: RefreshCcw, name: 'Regression', description: 'Full coverage suite' },
  { icon: Zap, name: 'Smoke', description: 'Critical path tests' },
  { icon: Search, name: 'Negative', description: 'Error conditions' },
  { icon: Settings, name: 'Sanity', description: 'Quick verification' },
  { icon: Layers, name: 'Integration', description: 'System interaction' },
  { icon: Globe, name: 'API', description: 'REST/GraphQL endpoints' },
  { icon: Database, name: 'Database', description: 'Data operations' },
  { icon: Lock, name: 'Accessibility', description: 'WCAG compliance' },
  { icon: BarChart3, name: 'Performance', description: 'Load and stress' },
  { icon: Smartphone, name: 'Mobile', description: 'Device-specific' },
  { icon: Code2, name: 'UI', description: 'Interface elements' },
  { icon: FileText, name: 'Boundary', description: 'Min/max values' },
  { icon: Users, name: 'UAT', description: 'User acceptance' },
  { icon: Image, name: 'Exploratory', description: 'Ad-hoc testing' },
];

const steps = [
  {
    number: '01',
    icon: Upload,
    title: 'Upload Requirements',
    description: 'Paste text, upload files, or provide URLs. We support PDFs, DOCX, JSON, Swagger, and more.',
  },
  {
    number: '02',
    icon: Wand2,
    title: 'AI Analyzes & Generates',
    description: 'Our AI analyzes your requirements and generates comprehensive test cases with optimal coverage.',
  },
  {
    number: '03',
    icon: Download,
    title: 'Export & Execute',
    description: 'Export to Excel, CSV, PDF, or directly to your test management tool like Jira or TestRail.',
  },
];

const plans = [
  {
    name: 'Free',
    price: 0,
    description: 'Perfect for individual QA engineers getting started.',
    features: [
      '50 test cases per day',
      '5 projects',
      'Basic templates',
      'CSV & JSON export',
      'Email support',
    ],
    buttonText: 'Start Free',
    popular: false,
  },
  {
    name: 'Pro',
    price: 29,
    description: 'For professional QA engineers and small teams.',
    features: [
      'Unlimited test cases',
      'Unlimited projects',
      'All templates',
      'All export formats',
      'API access',
      'Priority support',
    ],
    buttonText: 'Start Pro Trial',
    popular: true,
  },
  {
    name: 'Team',
    price: 99,
    description: 'For growing QA teams that need collaboration.',
    features: [
      'Everything in Pro',
      '5 team members',
      'Shared workspaces',
      'Role management',
      'Audit logs',
      'SSO support',
    ],
    buttonText: 'Contact Sales',
    popular: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      
      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4 mr-2" />
              AI-Powered Test Case Generation
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Generate Test Cases{' '}
              <span className="gradient-text">10x Faster</span>{' '}
              with AI
            </h1>
            <p className="text-xl text-slate-600 mb-8 max-w-2xl mx-auto">
              Transform requirements, user stories, and APIs into comprehensive test cases instantly. 
              Save hours of manual work and improve test coverage with intelligent AI.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="group">
                  Start Free Trial
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="secondary" size="lg" className="group">
                <Play className="mr-2 w-4 h-4" />
                Watch Demo
              </Button>
            </div>
            <p className="mt-6 text-sm text-slate-500">
              No credit card required • 50 free test cases daily
            </p>
          </div>

          {/* Hero Illustration */}
          <div className="mt-16 relative">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-50 to-transparent z-10 pointer-events-none" />
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-100 px-4 py-3 flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="ml-4 text-sm text-slate-500">TestForge AI Dashboard</span>
              </div>
              <div className="p-6 bg-gradient-to-br from-slate-50 to-white">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Input Section */}
                  <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center space-x-2 mb-4">
                      <FileText className="w-4 h-4 text-indigo-500" />
                      <span className="text-sm font-medium text-slate-700">Requirement Input</span>
                    </div>
                    <textarea 
                      className="w-full h-32 p-3 border border-slate-200 rounded-md text-sm bg-slate-50 resize-none"
                      placeholder="As a user, I want to login with email and password so that I can access my account..."
                      readOnly
                    />
                    <div className="flex items-center space-x-2 mt-3">
                      <div className="flex items-center space-x-1 px-2 py-1 bg-indigo-50 rounded text-xs text-indigo-600">
                        <FileUp className="w-3 h-3" />
                        <span>PDF</span>
                      </div>
                      <div className="flex items-center space-x-1 px-2 py-1 bg-emerald-50 rounded text-xs text-emerald-600">
                        <Terminal className="w-3 h-3" />
                        <span>JSON</span>
                      </div>
                      <div className="flex items-center space-x-1 px-2 py-1 bg-purple-50 rounded text-xs text-purple-600">
                        <Link2 className="w-3 h-3" />
                        <span>URL</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Generated Test Cases */}
                  <div className="bg-white rounded-lg border border-slate-200 p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <Sparkles className="w-4 h-4 text-amber-500" />
                        <span className="text-sm font-medium text-slate-700">Generated Test Cases</span>
                      </div>
                      <span className="px-2 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded">
                        48 Cases
                      </span>
                    </div>
                    <div className="space-y-2">
                      {['Login with valid credentials', 'Login with invalid password', 'Password max length validation', 'SQL injection prevention'].map((title, i) => (
                        <div key={i} className="flex items-center space-x-2 p-2 bg-slate-50 rounded text-sm">
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0" />
                          <span className="text-slate-600 truncate">{title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need for Test Generation
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Powerful features designed to accelerate your QA workflow and improve test coverage.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="group p-6 bg-white border border-slate-200 rounded-xl hover:shadow-lg hover:border-slate-300 transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              How It Works
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Generate comprehensive test cases in three simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                <div className="text-8xl font-bold text-slate-100 absolute -top-4 -left-2 select-none">
                  {step.number}
                </div>
                <div className="relative pt-8">
                  <div className="w-16 h-16 bg-white rounded-xl shadow-md flex items-center justify-center mb-4">
                    <step.icon className="w-8 h-8 text-indigo-500" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">{step.title}</h3>
                  <p className="text-slate-600">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-20 right-0 translate-x-1/2">
                    <ArrowRight className="w-6 h-6 text-slate-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Test Types Section */}
      <section id="test-types" className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              16 Test Case Types
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Generate comprehensive test coverage across all testing dimensions.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4">
            {testTypes.map((type, index) => (
              <div 
                key={index}
                className="p-4 bg-slate-50 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-all cursor-pointer group"
              >
                <type.icon className="w-6 h-6 text-indigo-500 mb-2 group-hover:scale-110 transition-transform" />
                <h4 className="font-medium text-slate-900 text-sm">{type.name}</h4>
                <p className="text-xs text-slate-500 mt-1">{type.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-slate-600 max-w-2xl mx-auto">
              Start free, upgrade when you need more.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {plans.map((plan, index) => (
              <div 
                key={index}
                className={`relative p-6 bg-white rounded-2xl border-2 ${
                  plan.popular ? 'border-indigo-500 shadow-xl' : 'border-slate-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-indigo-500 text-white text-sm font-medium rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-slate-900">{plan.name}</h3>
                  <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
                </div>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-slate-900">${plan.price}</span>
                  {plan.price > 0 && <span className="text-slate-500">/month</span>}
                </div>
                <ul className="space-y-3 mb-6">
                  {plan.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-start space-x-2">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      <span className="text-sm text-slate-600">{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  variant={plan.popular ? 'primary' : 'secondary'} 
                  className="w-full"
                >
                  {plan.buttonText}
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-600 to-indigo-800">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to Transform Your QA Workflow?
          </h2>
          <p className="text-xl text-indigo-100 mb-8">
            Join thousands of QA engineers who are already saving time with AI-powered test generation.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/dashboard">
              <Button size="lg" className="bg-white text-indigo-600 hover:bg-indigo-50">
                Start Free Trial
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
            <Button variant="ghost" size="lg" className="text-white hover:bg-white/10">
              Schedule a Demo
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
