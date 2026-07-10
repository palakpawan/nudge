import { useState } from 'react';
import { Deadline, UrgencyStatus } from '../types';
import { getUrgencyStatus, STATUS_CONFIG, formatHumanDate, getDaysRemaining } from '../utils';
import { ChevronLeft, ChevronRight, CalendarCheck, Clock, RefreshCw } from 'lucide-react';
import { getCategoryIcon } from './DeadlineCard';

interface CalendarViewProps {
  deadlines: Deadline[];
  onEdit: (deadline: Deadline) => void;
  onDelete: (id: string) => void;
  onMarkDone: (id: string, nextDueDate?: string) => void;
}

export default function CalendarView({
  deadlines,
  onEdit,
  onDelete,
  onMarkDone,
}: CalendarViewProps) {
  const activeDeadlines = deadlines.filter((d) => !d.isArchived);

  // Calendar State (0-indexed month)
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  );

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  const handleGoToToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
    setSelectedDateStr(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
        today.getDate()
      ).padStart(2, '0')}`
    );
  };

  // Month stats
  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  // Logic to build calendar grid
  const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();
  const totalDaysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const totalDaysInPrevMonth = new Date(currentYear, currentMonth, 0).getDate();

  // Create an array representing all cells in a 6-row grid (42 cells)
  const cells: { dateStr: string; dayNumber: number; isCurrentMonth: boolean }[] = [];

  // Previous month padding cells
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const day = totalDaysInPrevMonth - i;
    const prevMonthNum = currentMonth === 0 ? 12 : currentMonth;
    const prevYearNum = currentMonth === 0 ? currentYear - 1 : currentYear;
    const dateStr = `${prevYearNum}-${String(prevMonthNum).padStart(2, '0')}-${String(day).padStart(
      2,
      '0'
    )}`;
    cells.push({ dateStr, dayNumber: day, isCurrentMonth: false });
  }

  // Current month cells
  for (let i = 1; i <= totalDaysInMonth; i++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(
      i
    ).padStart(2, '0')}`;
    cells.push({ dateStr, dayNumber: i, isCurrentMonth: true });
  }

  // Next month padding cells
  const remainingCells = 42 - cells.length;
  for (let i = 1; i <= remainingCells; i++) {
    const nextMonthNum = currentMonth === 11 ? 1 : currentMonth + 2;
    const nextYearNum = currentMonth === 11 ? currentYear + 1 : currentYear;
    const dateStr = `${nextYearNum}-${String(nextMonthNum).padStart(2, '0')}-${String(i).padStart(
      2,
      '0'
    )}`;
    cells.push({ dateStr, dayNumber: i, isCurrentMonth: false });
  }

  // Group deadlines by date
  const deadlinesByDate: { [key: string]: Deadline[] } = {};
  activeDeadlines.forEach((d) => {
    if (!deadlinesByDate[d.dueDate]) {
      deadlinesByDate[d.dueDate] = [];
    }
    deadlinesByDate[d.dueDate].push(d);
  });

  // Selected date deadlines (usually displayed below grid)
  const selectedDeadlines = selectedDateStr ? deadlinesByDate[selectedDateStr] || [] : [];

  return (
    <div className="space-y-6">
      {/* Calendar Grid & Controls */}
      <div className="bg-white rounded-2xl border border-stone-200/60 p-4 md:p-6 shadow-xs">
        {/* Controls Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="space-y-0.5 text-center sm:text-left">
            <h2 className="font-display text-xl font-bold text-stone-800">
              {monthNames[currentMonth]} {currentYear}
            </h2>
            <p className="text-xs text-stone-500">
              Select any date to see deadlines listed below.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleGoToToday}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
            >
              Today
            </button>
            <div className="flex items-center bg-stone-100 p-0.5 rounded-lg border border-stone-200">
              <button
                onClick={handlePrevMonth}
                title="Previous Month"
                className="p-1.5 rounded-md hover:bg-white text-stone-600 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                title="Next Month"
                className="p-1.5 rounded-md hover:bg-white text-stone-600 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 text-center mb-2">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div key={day} className="text-xs font-bold text-stone-500 py-1 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Monthly Grid */}
        <div className="grid grid-cols-7 gap-1 md:gap-1.5">
          {cells.map((cell, idx) => {
            const hasDeadlines = !!deadlinesByDate[cell.dateStr];
            const dateDeadlines = deadlinesByDate[cell.dateStr] || [];
            const isSelected = selectedDateStr === cell.dateStr;
            const isToday =
              cell.dateStr ===
              `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
                today.getDate()
              ).padStart(2, '0')}`;

            // Determine highest urgency in this cell
            let cellStatus: UrgencyStatus | null = null;
            if (hasDeadlines) {
              const urgencies = dateDeadlines.map((d) => getUrgencyStatus(d.dueDate));
              if (urgencies.includes('overdue')) cellStatus = 'overdue';
              else if (urgencies.includes('urgent')) cellStatus = 'urgent';
              else if (urgencies.includes('upcoming')) cellStatus = 'upcoming';
              else cellStatus = 'safe';
            }

            const statusDotColor = cellStatus
              ? STATUS_CONFIG[cellStatus].color
              : 'transparent';

            return (
              <button
                key={idx}
                onClick={() => setSelectedDateStr(cell.dateStr)}
                className={`min-h-[56px] md:min-h-[84px] p-1.5 rounded-lg border flex flex-col justify-between text-left transition-all cursor-pointer relative ${
                  cell.isCurrentMonth
                    ? 'bg-stone-50/30 text-stone-800 border-stone-200/50 hover:bg-stone-100/40'
                    : 'bg-stone-100/20 text-stone-400 border-stone-100 hover:bg-stone-100/40'
                } ${isSelected ? 'ring-2 ring-[#14532D] border-transparent bg-[#14532D]/5' : ''} ${
                  isToday ? 'font-bold bg-amber-50/50 border-amber-300' : ''
                }`}
              >
                {/* Cell Day Number & Dot */}
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs w-5 h-5 flex items-center justify-center rounded-full ${
                      isToday ? 'bg-amber-600 text-white font-bold' : ''
                    }`}
                  >
                    {cell.dayNumber}
                  </span>
                  
                  {cellStatus && (
                    <span
                      style={{ backgroundColor: statusDotColor }}
                      className="w-2 h-2 rounded-full ring-2 ring-white"
                      title={`${dateDeadlines.length} deadlines`}
                    />
                  )}
                </div>

                {/* Deadlines list (Desktop Only) */}
                <div className="hidden md:block w-full space-y-1 mt-1 text-[10px] overflow-hidden max-h-[46px]">
                  {dateDeadlines.slice(0, 2).map((d) => {
                    const dStatus = getUrgencyStatus(d.dueDate);
                    const dConfig = STATUS_CONFIG[dStatus];
                    return (
                      <div
                        key={d.id}
                        className="truncate px-1 py-0.5 rounded-xs bg-white border border-stone-200 border-l-2 font-medium"
                        style={{ borderLeftColor: dConfig.color }}
                      >
                        {d.title}
                      </div>
                    );
                  })}
                  {dateDeadlines.length > 2 && (
                    <div className="text-[9px] font-semibold text-stone-500 pl-1 text-right">
                      +{dateDeadlines.length - 2} more
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Date Details Panel (highly responsive & friendly) */}
      <div className="bg-white rounded-2xl border border-stone-200/60 p-5 shadow-xs">
        <div className="flex items-center gap-2 pb-3 border-b border-stone-100 mb-4">
          <CalendarCheck className="w-5 h-5 text-[#14532D]" />
          <h3 className="font-display font-bold text-stone-800 text-base">
            Deadlines on {selectedDateStr ? formatHumanDate(selectedDateStr) : ''}
          </h3>
          <span className="ml-auto text-xs font-semibold px-2 py-0.5 bg-stone-100 text-stone-600 rounded-full">
            {selectedDeadlines.length} total
          </span>
        </div>

        {selectedDeadlines.length === 0 ? (
          <div className="py-8 text-center text-stone-400 space-y-1">
            <p className="text-sm">No deadlines scheduled on this date.</p>
            <p className="text-xs">Enjoy a relaxed schedule or select another day.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {selectedDeadlines.map((d) => {
              const dStatus = getUrgencyStatus(d.dueDate);
              const dConfig = STATUS_CONFIG[dStatus];
              const dDaysRemaining = getDaysRemaining(d.dueDate);
              const dCategoryIcon = getCategoryIcon(d.category);

              // Left-edge border style
              const borderLeftColor = {
                overdue: 'border-l-[#1F2937]',
                urgent: 'border-l-[#DC2626]',
                upcoming: 'border-l-[#D97706]',
                safe: 'border-l-[#5C7A1E]',
              }[dStatus];

              return (
                <div
                  key={d.id}
                  className={`bg-stone-50/50 p-4 rounded-xl border border-stone-200 border-l-4 ${borderLeftColor} relative flex flex-col justify-between`}
                >
                  <div>
                    {/* Top Row with Badges */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-stone-200/60 text-stone-700">
                        {d.category}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full ${dConfig.bgClass}`}>
                        {dConfig.label}
                      </span>
                    </div>

                    {/* Title */}
                    <h4 className="font-display font-bold text-stone-800 text-sm mb-1 line-clamp-1">
                      {d.title}
                    </h4>

                    {/* Countdown */}
                    <p className={`text-xs font-semibold mb-2 flex items-center gap-1 ${
                      dDaysRemaining < 0 ? 'text-[#DC2626]' : dDaysRemaining <= 30 ? 'text-[#DC2626]' : 'text-stone-600'
                    }`}>
                      <Clock className="w-3.5 h-3.5" />
                      {dDaysRemaining < 0
                        ? `${Math.abs(dDaysRemaining)} days overdue`
                        : dDaysRemaining === 0
                        ? 'Due today'
                        : `${dDaysRemaining} days remaining`}
                    </p>

                    {/* Optional Note */}
                    {d.note && (
                      <p className="text-xs text-stone-500 italic bg-white/70 p-1.5 rounded border border-stone-100 line-clamp-2">
                        {d.note}
                      </p>
                    )}
                  </div>

                  {/* Actions Tray */}
                  <div className="flex justify-end gap-2 mt-3 pt-2.5 border-t border-stone-200/50">
                    <button
                      onClick={() => onEdit(d)}
                      className="px-2 py-1 hover:bg-stone-200 text-stone-600 rounded text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(d.id)}
                      className="px-2 py-1 hover:bg-red-50 text-red-600 rounded text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => {
                        if (d.type === 'Recurring') {
                          // set default next date
                          const [year, month, day] = d.dueDate.split('-').map(Number);
                          const currentDue = new Date(year, month - 1, day);
                          currentDue.setMonth(currentDue.getMonth() + 1);
                          const nextStr = `${currentDue.getFullYear()}-${String(currentDue.getMonth() + 1).padStart(2, '0')}-${String(currentDue.getDate()).padStart(2, '0')}`;
                          
                          // Trigger next date prompt directly in window
                          const val = prompt(`"${d.title}" is recurring. Enter the next due date (YYYY-MM-DD):`, nextStr);
                          if (val) {
                            onMarkDone(d.id, val);
                          }
                        } else {
                          onMarkDone(d.id);
                        }
                      }}
                      className="px-2.5 py-1 bg-[#14532D] text-white rounded text-xs font-bold hover:bg-[#166534] transition-colors cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
