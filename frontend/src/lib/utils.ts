import { type ClassValue, clsx } from 'clsx';

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(date));
}

export function formatDateTime(date: string | Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date));
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function capitalizeFirst(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'P0':
      return 'bg-red-100 text-red-700';
    case 'P1':
      return 'bg-orange-100 text-orange-700';
    case 'P2':
      return 'bg-yellow-100 text-yellow-700';
    case 'P3':
      return 'bg-green-100 text-green-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'Critical':
      return 'bg-red-100 text-red-700';
    case 'High':
      return 'bg-orange-100 text-orange-700';
    case 'Medium':
      return 'bg-yellow-100 text-yellow-700';
    case 'Low':
      return 'bg-blue-100 text-blue-700';
    default:
      return 'bg-gray-100 text-gray-700';
  }
}

export function getTestCaseTypeColor(type: string): string {
  const colors: Record<string, string> = {
    FUNCTIONAL: 'bg-emerald-100 text-emerald-700',
    NEGATIVE: 'bg-rose-100 text-rose-700',
    BOUNDARY: 'bg-amber-100 text-amber-700',
    API: 'bg-blue-100 text-blue-700',
    DATABASE: 'bg-purple-100 text-purple-700',
    SECURITY: 'bg-red-100 text-red-700',
    ACCESSIBILITY: 'bg-cyan-100 text-cyan-700',
    PERFORMANCE: 'bg-indigo-100 text-indigo-700',
    SMOKE: 'bg-orange-100 text-orange-700',
    REGRESSION: 'bg-teal-100 text-teal-700',
    SANITY: 'bg-pink-100 text-pink-700',
    INTEGRATION: 'bg-violet-100 text-violet-700',
    UI: 'bg-sky-100 text-sky-700',
    MOBILE: 'bg-green-100 text-green-700',
    EXPLORATORY: 'bg-yellow-100 text-yellow-700',
    UAT: 'bg-gray-100 text-gray-700',
  };
  return colors[type] || 'bg-gray-100 text-gray-700';
}

export function getCoverageColor(percentage: number): string {
  if (percentage >= 80) return 'text-emerald-600';
  if (percentage >= 50) return 'text-amber-600';
  return 'text-red-600';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}
