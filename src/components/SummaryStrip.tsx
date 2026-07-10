import { Deadline, UrgencyStatus } from '../types';
import { getUrgencyStatus, STATUS_CONFIG } from '../utils';
import { AlertCircle, CalendarRange, Clock, CheckCircle2 } from 'lucide-react';

interface SummaryStripProps {
  deadlines: Deadline[];
  activeUrgencyFilter: UrgencyStatus | null;
  onSelectUrgencyFilter: (status: UrgencyStatus | null) => void;
}

export default function SummaryStrip({
  deadlines,
  activeUrgencyFilter,
  onSelectUrgencyFilter,
}: SummaryStripProps) {
  // Count only active (non-archived) deadlines
  const activeDeadlines = deadlines.filter((d) => !d.isArchived);

  const counts = {
    overdue: 0,
    urgent: 0,
    upcoming: 0,
    safe: 0,
  };

  activeDeadlines.forEach((d) => {
    const status = getUrgencyStatus(d.dueDate);
    counts[status]++;
  });

  const items = [
    {
      key: 'overdue' as UrgencyStatus,
      label: 'Overdue',
      count: counts.overdue,
      icon: Clock,
      config: STATUS_CONFIG.overdue,
      borderColor: 'border-[#1F2937]',
      textColor: 'text-[#1F2937]',
      bgLight: 'bg-[#1F2937]/5',
      activeBg: 'bg-[#1F2937]/10 ring-2 ring-[#1F2937]/50',
    },
    {
      key: 'urgent' as UrgencyStatus,
      label: 'Urgent',
      count: counts.urgent,
      icon: AlertCircle,
      config: STATUS_CONFIG.urgent,
      borderColor: 'border-[#DC2626]',
      textColor: 'text-[#DC2626]',
      bgLight: 'bg-[#DC2626]/5',
      activeBg: 'bg-[#DC2626]/10 ring-2 ring-[#DC2626]/50',
    },
    {
      key: 'upcoming' as UrgencyStatus,
      label: 'Upcoming',
      count: counts.upcoming,
      icon: CalendarRange,
      config: STATUS_CONFIG.upcoming,
      borderColor: 'border-[#D97706]',
      textColor: 'text-[#D97706]',
      bgLight: 'bg-[#D97706]/5',
      activeBg: 'bg-[#D97706]/10 ring-2 ring-[#D97706]/50',
    },
    {
      key: 'safe' as UrgencyStatus,
      label: 'Safe',
      count: counts.safe,
      icon: CheckCircle2,
      config: STATUS_CONFIG.safe,
      borderColor: 'border-[#5C7A1E]',
      textColor: 'text-[#5C7A1E]',
      bgLight: 'bg-[#5C7A1E]/5',
      activeBg: 'bg-[#5C7A1E]/10 ring-2 ring-[#5C7A1E]/50',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mb-6">
      {items.map((item) => {
        const Icon = item.icon;
        const isActive = activeUrgencyFilter === item.key;

        return (
          <button
            key={item.key}
            id={`summary-card-${item.key}`}
            onClick={() => onSelectUrgencyFilter(isActive ? null : item.key)}
            className={`flex items-center justify-between p-4 bg-white rounded-xl border-l-4 ${
              item.borderColor
            } shadow-xs hover:shadow-md transition-all duration-200 text-left ${
              isActive ? item.activeBg : 'hover:bg-stone-50/50'
            }`}
          >
            <div className="space-y-1">
              <span className="text-xs font-medium text-stone-500 uppercase tracking-wider block">
                {item.label}
              </span>
              <span className="font-display text-2xl md:text-3xl font-bold text-stone-800">
                {item.count}
              </span>
            </div>
            <div className={`p-2 rounded-lg ${item.bgLight} ${item.textColor}`}>
              <Icon className="w-5 h-5 md:w-6 md:h-6" />
            </div>
          </button>
        );
      })}
    </div>
  );
}
