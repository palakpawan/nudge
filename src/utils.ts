import { UrgencyStatus } from './types';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDaysRemaining(dueDateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const [year, month, day] = dueDateStr.split('-').map(Number);
  const dueDate = new Date(year, month - 1, day);
  dueDate.setHours(0, 0, 0, 0);
  
  const diffTime = dueDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

export function getUrgencyStatus(dueDateStr: string): UrgencyStatus {
  const days = getDaysRemaining(dueDateStr);
  if (days < 0) return 'overdue';
  if (days <= 30) return 'urgent';
  if (days <= 90) return 'upcoming';
  return 'safe';
}

export const STATUS_CONFIG = {
  overdue: {
    label: 'Overdue',
    color: '#1F2937', // charcoal
    bgClass: 'bg-[#1F2937]/10 text-[#1F2937]',
    borderClass: 'border-[#1F2937]',
    dotClass: 'bg-[#1F2937]',
  },
  urgent: {
    label: 'Urgent',
    color: '#DC2626', // red
    bgClass: 'bg-[#DC2626]/10 text-[#DC2626]',
    borderClass: 'border-[#DC2626]',
    dotClass: 'bg-[#DC2626]',
  },
  upcoming: {
    label: 'Upcoming',
    color: '#D97706', // amber
    bgClass: 'bg-[#D97706]/10 text-[#D97706]',
    borderClass: 'border-[#D97706]',
    dotClass: 'bg-[#D97706]',
  },
  safe: {
    label: 'Safe',
    color: '#5C7A1E', // olive green
    bgClass: 'bg-[#5C7A1E]/10 text-[#5C7A1E]',
    borderClass: 'border-[#5C7A1E]',
    dotClass: 'bg-[#5C7A1E]',
  }
};

/**
 * Generate Google Calendar link pre-filled template
 */
export function generateGoogleCalendarLink(title: string, dueDateStr: string, note: string): string {
  // Convert YYYY-MM-DD to YYYYMMDD
  const formattedDate = dueDateStr.replace(/-/g, '');
  
  // Format for all-day event on due date. For an all day event, the end date must be the next day.
  const [year, month, day] = dueDateStr.split('-').map(Number);
  const startDateObj = new Date(year, month - 1, day);
  const endDateObj = new Date(startDateObj);
  endDateObj.setDate(startDateObj.getDate() + 1);
  
  const startDateStr = formattedDate;
  const endDateStr = getLocalDateString(endDateObj).replace(/-/g, '');
  
  const dates = `${startDateStr}/${endDateStr}`;
  const details = encodeURIComponent(`${note ? note + '\n\n' : ''}Tracked with Nudge.`);
  const text = encodeURIComponent(`[Nudge] ${title}`);
  
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}`;
}

/**
 * Format date nicely for human consumption, e.g., "Oct 12, 2026"
 */
export function formatHumanDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  return dateObj.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
