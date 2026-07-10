import React, { useState } from 'react';
import { Deadline, UrgencyStatus } from '../types';
import {
  getDaysRemaining,
  getUrgencyStatus,
  STATUS_CONFIG,
  formatHumanDate,
  generateGoogleCalendarLink,
} from '../utils';
import {
  Shield,
  CreditCard,
  Briefcase,
  Laptop,
  Heart,
  Tag,
  Calendar,
  Clock,
  RefreshCw,
  Edit2,
  Trash2,
  CheckCircle,
  Bell,
  ArrowRight,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface DeadlineCardProps {
  key?: string;
  deadline: Deadline;
  onEdit: (deadline: Deadline) => void;
  onDelete: (id: string) => void;
  onMarkDone: (id: string, nextDueDate?: string) => void;
}

// Map categories to visual icons
export function getCategoryIcon(category: string) {
  const normalized = category.toLowerCase();
  switch (normalized) {
    case 'identity':
      return Shield;
    case 'money':
      return CreditCard;
    case 'career':
      return Briefcase;
    case 'devices':
      return Laptop;
    case 'health':
      return Heart;
    default:
      return Tag;
  }
}

export default function DeadlineCard({
  deadline,
  onEdit,
  onDelete,
  onMarkDone,
}: DeadlineCardProps) {
  const [isRollingForward, setIsRollingForward] = useState(false);
  const [nextDate, setNextDate] = useState('');
  const [showFullNote, setShowFullNote] = useState(false);

  const daysRemaining = getDaysRemaining(deadline.dueDate);
  const status: UrgencyStatus = getUrgencyStatus(deadline.dueDate);
  const config = STATUS_CONFIG[status];
  const CategoryIcon = getCategoryIcon(deadline.category);

  // Style helper for the left border of the card
  const borderLeftColor = {
    overdue: 'border-l-[#1F2937]',
    urgent: 'border-l-[#DC2626]',
    upcoming: 'border-l-[#D97706]',
    safe: 'border-l-[#5C7A1E]',
  }[status];

  // Helper for countdown text
  const getCountdownText = () => {
    if (daysRemaining < 0) {
      const absDays = Math.abs(daysRemaining);
      return `${absDays} ${absDays === 1 ? 'day' : 'days'} overdue`;
    } else if (daysRemaining === 0) {
      return 'Due today';
    } else if (daysRemaining === 1) {
      return 'Due tomorrow';
    } else {
      return `${daysRemaining} days remaining`;
    }
  };

  const handleDoneClick = () => {
    if (deadline.type === 'Recurring') {
      // Set default next date based on current due date (e.g., +1 month)
      const [year, month, day] = deadline.dueDate.split('-').map(Number);
      const currentDue = new Date(year, month - 1, day);
      const proposedNext = new Date(currentDue);
      proposedNext.setMonth(currentDue.getMonth() + 1);

      // Format YYYY-MM-DD
      const nextY = proposedNext.getFullYear();
      const nextM = String(proposedNext.getMonth() + 1).padStart(2, '0');
      const nextD = String(proposedNext.getDate()).padStart(2, '0');
      
      setNextDate(`${nextY}-${nextM}-${nextD}`);
      setIsRollingForward(true);
    } else {
      onMarkDone(deadline.id);
    }
  };

  const handleRollForwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextDate) return;
    onMarkDone(deadline.id, nextDate);
    setIsRollingForward(false);
  };

  const gCalUrl = generateGoogleCalendarLink(deadline.title, deadline.dueDate, deadline.note);

  return (
    <div
      id={`deadline-card-${deadline.id}`}
      className={`bg-white rounded-xl shadow-xs border border-stone-200/60 border-l-4 ${borderLeftColor} hover:shadow-md transition-all duration-300 relative overflow-hidden flex flex-col justify-between`}
    >
      {/* Top Section */}
      <div className="p-4 md:p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          {/* Category Badge & Type */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-stone-100 text-stone-700">
              <CategoryIcon className="w-3 h-3 text-stone-500" />
              {deadline.category}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium bg-[#14532D]/5 text-[#14532D]">
              {deadline.type === 'Recurring' && <RefreshCw className="w-3 h-3" />}
              {deadline.type}
            </span>
          </div>

          {/* Status Badge */}
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${config.bgClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${config.dotClass}`} />
            {config.label}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-display text-lg font-bold text-stone-800 line-clamp-2 leading-snug mb-1">
          {deadline.title}
        </h3>

        {/* Live Days Countdown / Overdue Indicator */}
        <p className={`text-sm font-semibold mb-3 flex items-center gap-1 ${
          daysRemaining < 0 ? 'text-[#DC2626]' : daysRemaining <= 30 ? 'text-[#DC2626]' : 'text-stone-600'
        }`}>
          <Clock className="w-4 h-4 shrink-0" />
          {getCountdownText()}
        </p>

        {/* Due Date Display */}
        <div className="flex items-center gap-1.5 text-xs text-stone-500 mb-3 bg-stone-50 p-2 rounded-md border border-stone-100">
          <Calendar className="w-3.5 h-3.5 text-stone-400" />
          <span className="font-medium">Due Date:</span>
          <span>{formatHumanDate(deadline.dueDate)}</span>
        </div>

        {/* Optional Note */}
        {deadline.note && (
          <div className="text-xs text-stone-600 bg-stone-50/50 p-2 rounded-md border border-stone-100/60 mb-2">
            <p className={`${showFullNote ? '' : 'line-clamp-2'}`}>
              {deadline.note}
            </p>
            {deadline.note.length > 80 && (
              <button
                type="button"
                onClick={() => setShowFullNote(!showFullNote)}
                className="text-[#14532D] hover:underline font-medium mt-1 flex items-center gap-0.5 cursor-pointer"
              >
                {showFullNote ? (
                  <>Show Less <ChevronUp className="w-3 h-3" /></>
                ) : (
                  <>Show More <ChevronDown className="w-3 h-3" /></>
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Action Tray */}
      <div className="border-t border-stone-100 px-4 py-3 bg-stone-50/40 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {/* Edit Button */}
          <button
            onClick={() => onEdit(deadline)}
            title="Edit"
            className="p-1.5 rounded-md text-stone-500 hover:bg-stone-100 hover:text-stone-800 transition-colors cursor-pointer"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          
          {/* Delete Button */}
          <button
            onClick={() => onDelete(deadline.id)}
            title="Delete"
            className="p-1.5 rounded-md text-stone-500 hover:bg-red-50 hover:text-red-600 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* Google Calendar Link */}
          <a
            href={gCalUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Add reminder to Google Calendar"
            className="p-1.5 rounded-md text-[#14532D] hover:bg-[#14532D]/5 transition-colors inline-flex items-center justify-center cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </a>
        </div>

        {/* Mark as Done Button */}
        <button
          onClick={handleDoneClick}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#14532D] text-white hover:bg-[#166534] active:scale-95 transition-all shadow-xs cursor-pointer"
        >
          <CheckCircle className="w-3.5 h-3.5" />
          Mark Done
        </button>
      </div>

      {/* Roll Forward Prompt Overlay (For Recurring Deadlines) */}
      {isRollingForward && (
        <div className="absolute inset-0 bg-[#FDFBF7]/95 flex flex-col justify-center p-5 z-10 animate-fade-in">
          <form onSubmit={handleRollForwardSubmit} className="space-y-4">
            <div className="text-center space-y-1">
              <h4 className="font-display font-bold text-stone-800 text-sm">
                Next Recurring Due Date?
              </h4>
              <p className="text-xs text-stone-500">
                "{deadline.title}" is recurring. Set the next date:
              </p>
            </div>

            <div className="space-y-1">
              <label htmlFor={`next-due-${deadline.id}`} className="sr-only">Next Due Date</label>
              <input
                id={`next-due-${deadline.id}`}
                type="date"
                required
                value={nextDate}
                onChange={(e) => setNextDate(e.target.value)}
                className="w-full px-3 py-1.5 text-sm rounded-lg border border-stone-300 focus:outline-none focus:ring-2 focus:ring-[#14532D] bg-white"
              />
            </div>

            <div className="flex gap-2 justify-center">
              <button
                type="button"
                onClick={() => setIsRollingForward(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-300 text-stone-600 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#14532D] text-white hover:bg-[#166534] flex items-center gap-1 cursor-pointer"
              >
                Roll Forward <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
