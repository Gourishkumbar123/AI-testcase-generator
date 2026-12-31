'use client';

import Link from 'next/link';
import { 
  Sparkles, 
  ClipboardList, 
  FolderKanban, 
  TrendingUp, 
  ArrowRight, 
  Plus,
  Calendar,
  BarChart3,
  Zap,
  FileText,
} from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Badge } from '@/components/ui';
import { demoUser, demoTestCases, demoProjects, demoCoverage, useStore } from '@/store';
import { formatDate, getTestCaseTypeColor, getPriorityColor } from '@/lib/utils';
import type { Plan } from '@/types';

const DAILY_LIMITS: Record<Plan, number> = { free: 50, pro: 1000, team: 10000 };

export default function DashboardPage() {
  const user = useStore((state) => state.user) ?? demoUser;
  const testCases = demoTestCases;
  const projects = demoProjects;
  const coverage = demoCoverage;

  const planName = `${user.plan.charAt(0).toUpperCase()}${user.plan.slice(1)} tier`;
  const dailyLimit = DAILY_LIMITS[user.plan] ?? DAILY_LIMITS.free;
  const displayName = user.name?.trim() || user.email || 'there';

  const stats = [
    {
      label: 'Total Test Cases',
      value: '127',
      change: '+12%',
      icon: ClipboardList,
      color: 'text-indigo-500',
      bgColor: 'bg-indigo-50',
    },
    {
      label: 'Active Projects',
      value: projects.length.toString(),
      change: '+2',
      icon: FolderKanban,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-50',
    },
    {
      label: 'Coverage',
      value: `${coverage.overall}%`,
      change: '+5%',
      icon: TrendingUp,
      color: 'text-amber-500',
      bgColor: 'bg-amber-50',
    },
    {
      label: 'Daily Usage',
      value: `${user.dailyUsage}/${dailyLimit}`,
      change: planName,
      icon: Zap,
      color: 'text-cyan-500',
      bgColor: 'bg-cyan-50',
    },
  ];

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Welcome back, {displayName.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-600 mt-1">
          Here&apos;s what&apos;s happening with your test cases today.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <Card key={index} className="p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <Badge variant={stat.change.includes('+') ? 'success' : 'neutral'}>
                {stat.change}
              </Badge>
            </div>
            <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <Link href="/dashboard/generate" className="block">
          <Card hover className="p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 border-0">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <ArrowRight className="w-5 h-5 text-white/70" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Generate Test Cases</h3>
            <p className="text-sm text-indigo-100">Create new test cases with AI</p>
          </Card>
        </Link>

        <Link href="/dashboard/test-cases" className="block">
          <Card hover className="p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 border-0">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <ArrowRight className="w-5 h-5 text-white/70" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">View Test Cases</h3>
            <p className="text-sm text-emerald-100">Browse and manage existing cases</p>
          </Card>
        </Link>

        <Link href="/dashboard/projects" className="block">
          <Card hover className="p-6 bg-gradient-to-br from-amber-500 to-amber-600 border-0">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <FolderKanban className="w-6 h-6 text-white" />
              </div>
              <ArrowRight className="w-5 h-5 text-white/70" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-1">Manage Projects</h3>
            <p className="text-sm text-amber-100">Organize your test cases</p>
          </Card>
        </Link>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Test Cases */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Test Cases</CardTitle>
              <Link href="/dashboard/test-cases">
                <Button variant="ghost" size="sm">
                  View All
                  <ArrowRight className="ml-1 w-4 h-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {testCases.slice(0, 5).map((tc) => (
                  <div key={tc.id} className="flex items-start space-x-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="text-sm font-mono text-slate-400">{tc.id}</span>
                        <Badge className={getTestCaseTypeColor(tc.type)}>
                          {tc.type}
                        </Badge>
                        <Badge className={getPriorityColor(tc.priority)}>
                          {tc.priority}
                        </Badge>
                      </div>
                      <p className="text-sm font-medium text-slate-900 truncate">{tc.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{tc.module}</p>
                    </div>
                    <div className="text-xs text-slate-400 whitespace-nowrap">
                      {formatDate(tc.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coverage & Projects */}
        <div className="space-y-6">
          {/* Coverage Metrics */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-indigo-500" />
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
                      className="h-full bg-indigo-500 rounded-full transition-all"
                      style={{ width: `${coverage.overall}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Functional</span>
                    <span className="font-medium text-slate-900">{coverage.functional}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${coverage.functional}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">Security</span>
                    <span className="font-medium text-slate-900">{coverage.security}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-amber-500 rounded-full"
                      style={{ width: `${coverage.security}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-600">API</span>
                    <span className="font-medium text-slate-900">{coverage.api}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full"
                      style={{ width: `${coverage.api}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Projects */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Projects</CardTitle>
              <Link href="/dashboard/projects">
                <Button variant="ghost" size="sm">
                  <Plus className="w-4 h-4 mr-1" />
                  New
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {projects.map((project) => (
                  <div key={project.id} className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm text-slate-900">{project.name}</h4>
                      <Badge variant="neutral">{project.testCaseCount} TC</Badge>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{project.description}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
