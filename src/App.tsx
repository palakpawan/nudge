import React, { useState, useEffect } from 'react';
import { Deadline, DeadlineType, UrgencyStatus } from './types';
import {
  getLocalDateString,
  getUrgencyStatus,
  getDaysRemaining,
  STATUS_CONFIG,
  formatHumanDate,
} from './utils';
import {
  Plus,
  Calendar,
  LayoutGrid,
  Search,
  RotateCcw,
  Trash2,
  Undo2,
  FolderOpen,
  CheckCircle,
  Archive,
  BookOpen,
  Compass,
  Sparkles,
  Info,
  CalendarDays,
  Bell,
} from 'lucide-react';
import SummaryStrip from './components/SummaryStrip';
import DeadlineCard from './components/DeadlineCard';
import DeadlineFormModal from './components/DeadlineFormModal';
import CalendarView from './components/CalendarView';

interface DeletedItem {
  id: string;
  deadline: Deadline;
  timeLeft: number;
}

const STORAGE_KEY = 'nudge_deadlines';
const CUSTOM_CATS_KEY = 'nudge_custom_categories';

const INITIAL_CATEGORIES = ['Identity', 'Money', 'Career', 'Devices', 'Health', 'Other'];

const SAMPLE_DEADLINES: Deadline[] = [
  {
    id: 'sample-1',
    title: 'Passport Renewal Application',
    category: 'Identity',
    dueDate: '2026-11-07',
    type: 'Expires',
    note: 'Start renewal early. Need to take new passport-sized photos and submit DS-82 form.',
    isArchived: false,
  },
  {
    id: 'sample-2',
    title: 'Health Insurance Premium Payment',
    category: 'Health',
    dueDate: '2026-07-15',
    type: 'Recurring',
    note: 'Premium amount: $245. Auto-debit scheduled from Main Checking Account.',
    isArchived: false,
  },
  {
    id: 'sample-3',
    title: 'Phone Warranty Coverage Expiration',
    category: 'Devices',
    dueDate: '2026-07-30',
    type: 'Expires',
    note: 'Check screen for micro-cracks or battery issues before warranty ends. Invoice inside Google Drive folder.',
    isArchived: false,
  },
  {
    id: 'sample-4',
    title: 'Job Application Submission Deadline',
    category: 'Career',
    dueDate: '2026-07-12',
    type: 'One-time',
    note: 'Submit cover letter and polished PDF resume to Senior Product Designer role.',
    isArchived: false,
  },
  {
    id: 'sample-5',
    title: 'Credit Card Outstanding Bill',
    category: 'Money',
    dueDate: '2026-07-09',
    type: 'Recurring',
    note: 'Overdue by 1 day! Statement balance: $128.50. Minimum payment due: $35.00 to avoid late fees.',
    isArchived: false,
  },
];

export default function App() {
  // --- States ---
  const [deadlines, setDeadlines] = useState<Deadline[]>([]);
  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeUrgencyFilter, setActiveUrgencyFilter] = useState<UrgencyStatus | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'dashboard' | 'calendar'>('dashboard');
  const [showArchived, setShowArchived] = useState(false);

  // Modal form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDeadline, setEditingDeadline] = useState<Deadline | null>(null);

  // Undo deletion list states
  const [deletedList, setDeletedList] = useState<DeletedItem[]>([]);

  // --- Initial Data Load ---
  useEffect(() => {
    // Load deadlines
    const savedDeadlines = localStorage.getItem(STORAGE_KEY);
    if (savedDeadlines) {
      try {
        setDeadlines(JSON.parse(savedDeadlines));
      } catch (e) {
        console.error('Failed to parse saved deadlines, loading defaults', e);
        setDeadlines(SAMPLE_DEADLINES);
      }
    } else {
      setDeadlines(SAMPLE_DEADLINES);
    }

    // Load custom categories
    const savedCustomCats = localStorage.getItem(CUSTOM_CATS_KEY);
    if (savedCustomCats) {
      try {
        setCustomCategories(JSON.parse(savedCustomCats));
      } catch (e) {
        console.error('Failed to parse custom categories', e);
      }
    }
  }, []);

  // --- Sync to LocalStorage ---
  useEffect(() => {
    if (deadlines.length > 0 || localStorage.getItem(STORAGE_KEY)) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deadlines));
    }
  }, [deadlines]);

  useEffect(() => {
    if (customCategories.length > 0 || localStorage.getItem(CUSTOM_CATS_KEY)) {
      localStorage.setItem(CUSTOM_CATS_KEY, JSON.stringify(customCategories));
    }
  }, [customCategories]);

  // --- Undo Toast Countdown Timer ---
  useEffect(() => {
    const interval = setInterval(() => {
      setDeletedList((prev) => {
        return prev
          .map((item) => ({ ...item, timeLeft: item.timeLeft - 1 }))
          .filter((item) => item.timeLeft > 0);
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // --- Get Combined Categories List ---
  const allCategories = [...INITIAL_CATEGORIES, ...customCategories];

  // --- Handlers ---
  const handleAddClick = () => {
    setEditingDeadline(null);
    setIsFormOpen(true);
  };

  const handleEditClick = (deadline: Deadline) => {
    setEditingDeadline(deadline);
    setIsFormOpen(true);
  };

  const handleFormSubmit = (data: {
    title: string;
    category: string;
    dueDate: string;
    type: DeadlineType;
    note: string;
  }) => {
    // Add custom category if it's new and not in defaults
    if (!INITIAL_CATEGORIES.includes(data.category) && !customCategories.includes(data.category)) {
      setCustomCategories((prev) => [...prev, data.category]);
    }

    if (editingDeadline) {
      // Edit mode
      setDeadlines((prev) =>
        prev.map((d) => (d.id === editingDeadline.id ? { ...d, ...data } : d))
      );
    } else {
      // Create mode
      const newDeadline: Deadline = {
        id: `deadline-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...data,
        isArchived: false,
      };
      setDeadlines((prev) => [...prev, newDeadline]);
    }
    setIsFormOpen(false);
  };

  const handleDelete = (id: string) => {
    const cardToDelete = deadlines.find((d) => d.id === id);
    if (!cardToDelete) return;

    // Filter out from active deadlines
    setDeadlines((prev) => prev.filter((d) => d.id !== id));

    // Add to deletedList
    const uniqueId = `deleted-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
    setDeletedList((prev) => [
      ...prev,
      { id: uniqueId, deadline: cardToDelete, timeLeft: 5 }
    ]);
  };

  const handleUndoDelete = (uniqueId: string) => {
    const item = deletedList.find((d) => d.id === uniqueId);
    if (!item) return;

    setDeadlines((prev) => [...prev, item.deadline]);
    setDeletedList((prev) => prev.filter((d) => d.id !== uniqueId));
  };

  const handleMarkDone = (id: string, nextDueDate?: string) => {
    setDeadlines((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          if (d.type === 'Recurring' && nextDueDate) {
            // Roll forward with the next selected due date
            return {
              ...d,
              dueDate: nextDueDate,
            };
          } else {
            // Archive one-time or expires
            return {
              ...d,
              isArchived: true,
              archivedAt: getLocalDateString(),
            };
          }
        }
        return d;
      })
    );
  };

  const handleRestoreFromArchive = (id: string) => {
    setDeadlines((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isArchived: false, archivedAt: undefined } : d))
    );
  };

  const handleClearAllData = () => {
    if (confirm('Are you sure you want to reset Nudge to default sample data?')) {
      setDeadlines(SAMPLE_DEADLINES);
      setCustomCategories([]);
      setSelectedCategory(null);
      setActiveUrgencyFilter(null);
      setSearchQuery('');
      setShowArchived(false);
    }
  };

  // --- Filtering & Sorting ---
  const filteredDeadlines = deadlines.filter((d) => {
    // 1. Archive filter
    if (showArchived) {
      if (!d.isArchived) return false;
    } else {
      if (d.isArchived) return false;
    }

    // 2. Category filter
    if (selectedCategory && d.category !== selectedCategory) return false;

    // 3. Urgency filter
    if (activeUrgencyFilter && getUrgencyStatus(d.dueDate) !== activeUrgencyFilter) return false;

    // 4. Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = d.title.toLowerCase().includes(q);
      const matchesNote = d.note.toLowerCase().includes(q);
      const matchesCat = d.category.toLowerCase().includes(q);
      if (!matchesTitle && !matchesNote && !matchesCat) return false;
    }

    return true;
  });

  // Sort deadlines: overdue first, then soonest first
  const sortedDeadlines = [...filteredDeadlines].sort((a, b) => {
    const daysA = getDaysRemaining(a.dueDate);
    const daysB = getDaysRemaining(b.dueDate);

    // If both are overdue, sort by how overdue they are (most overdue first)
    if (daysA < 0 && daysB < 0) {
      return daysA - daysB; // -5 comes before -1
    }

    // If one is overdue, put it first
    if (daysA < 0) return -1;
    if (daysB < 0) return 1;

    // Standard sorting for upcoming (soonest first)
    return daysA - daysB;
  });

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#292524] pb-16 flex flex-col font-sans selection:bg-[#14532D]/10 selection:text-[#14532D]">
      {/* --- Top Header Navigation --- */}
      <header className="sticky top-0 bg-[#14532D] text-[#FDFBF7] border-b border-[#14532D]/30 shadow-sm z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          {/* Logo & Branding */}
          <div className="flex items-center gap-2.5">
            <div className="bg-white/10 p-2 rounded-xl flex items-center justify-center border border-white/10">
              <Bell className="w-5 h-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="font-display font-extrabold text-xl tracking-tight text-white flex items-center gap-1.5">
                Nudge
              </h1>
              <p className="text-[10px] text-stone-200 font-medium tracking-wide">
                ALIGNED TIMEKEEPER
              </p>
            </div>
          </div>

          {/* Action and Layout Selectors */}
          <div className="flex items-center gap-2.5">
            {/* View Mode Toggle */}
            <div className="bg-white/10 p-0.5 rounded-lg border border-white/10 flex">
              <button
                onClick={() => setViewMode('dashboard')}
                title="Dashboard Card Grid"
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === 'dashboard'
                    ? 'bg-white text-[#14532D] shadow-xs font-semibold'
                    : 'text-stone-100 hover:text-white hover:bg-white/5'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('calendar')}
                title="Monthly Calendar Grid"
                className={`p-1.5 rounded-md transition-all cursor-pointer ${
                  viewMode === 'calendar'
                    ? 'bg-white text-[#14532D] shadow-xs font-semibold'
                    : 'text-stone-100 hover:text-white hover:bg-white/5'
                }`}
              >
                <Calendar className="w-4 h-4" />
              </button>
            </div>

            {/* Add Deadline Action */}
            <button
              onClick={handleAddClick}
              className="inline-flex items-center gap-1 bg-white hover:bg-stone-100 text-[#14532D] font-bold text-xs sm:text-sm px-3.5 py-2 rounded-lg transition-all shadow-xs active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add Deadline
            </button>
          </div>
        </div>
      </header>

      {/* --- Main Workspace Content --- */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 flex-1 w-full space-y-6">
        {viewMode === 'calendar' ? (
          <>
            <CalendarView
              deadlines={deadlines}
              onEdit={handleEditClick}
              onDelete={handleDelete}
              onMarkDone={handleMarkDone}
            />
            {/* Summary Strip (active counts only) shifted below the calendar grid */}
            <SummaryStrip
              deadlines={deadlines}
              activeUrgencyFilter={activeUrgencyFilter}
              onSelectUrgencyFilter={setActiveUrgencyFilter}
            />
          </>
        ) : (
          <>
            {/* Summary Strip (active counts only) at the top of the Dashboard */}
            <SummaryStrip
              deadlines={deadlines}
              activeUrgencyFilter={activeUrgencyFilter}
              onSelectUrgencyFilter={setActiveUrgencyFilter}
            />

            {/* --- Toolbar: Search, Filters, and Status toggles --- */}
            <div className="bg-white rounded-2xl border border-stone-200/60 p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Search Input */}
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4.5 h-4.5 text-stone-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search deadlines, notes, categories..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9.5 pr-4 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 placeholder-stone-400"
                  />
                </div>

                {/* View Mode (Active vs Archived) & Reset Controls */}
                <div className="flex items-center justify-between sm:justify-start gap-4">
                  <div className="inline-flex bg-stone-100 p-1 rounded-xl border border-stone-200 text-xs font-medium">
                    <button
                      onClick={() => setShowArchived(false)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                        !showArchived
                          ? 'bg-white text-stone-800 shadow-xs font-bold'
                          : 'text-stone-500 hover:text-stone-700'
                      }`}
                    >
                      <FolderOpen className="w-3.5 h-3.5" />
                      Active
                    </button>
                    <button
                      onClick={() => setShowArchived(true)}
                      className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                        showArchived
                          ? 'bg-white text-stone-800 shadow-xs font-bold'
                          : 'text-stone-500 hover:text-stone-700'
                      }`}
                    >
                      <Archive className="w-3.5 h-3.5" />
                      Archived
                    </button>
                  </div>

                  {/* Reset to Defaults button */}
                  <button
                    onClick={handleClearAllData}
                    title="Reset Workspace"
                    className="inline-flex items-center gap-1 text-xs text-stone-500 hover:text-stone-800 transition-colors font-semibold py-1.5 px-2.5 hover:bg-stone-100 rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset
                  </button>
                </div>
              </div>

              {/* --- Category Tabs Filter --- */}
              <div className="pt-2 border-t border-stone-100">
                <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-2">
                  Filter by Category
                </span>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
                  <button
                    onClick={() => setSelectedCategory(null)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                      selectedCategory === null
                        ? 'bg-[#14532D] text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    All Categories
                  </button>
                  {allCategories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#14532D] text-white shadow-xs'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* --- Active filter breadcrumb / summary line --- */}
              {(selectedCategory || activeUrgencyFilter || searchQuery) && (
                <div className="flex flex-wrap items-center gap-2 p-2 bg-amber-50/50 rounded-xl border border-amber-200/60 text-xs text-stone-700 animate-fade-in">
                  <span className="font-semibold">Active Filters:</span>
                  {selectedCategory && (
                    <span className="bg-white border border-stone-200 px-2 py-0.5 rounded font-medium">
                      Category: {selectedCategory}
                    </span>
                  )}
                  {activeUrgencyFilter && (
                    <span className="bg-white border border-stone-200 px-2 py-0.5 rounded font-medium capitalize">
                      Urgency: {activeUrgencyFilter}
                    </span>
                  )}
                  {searchQuery && (
                    <span className="bg-white border border-stone-200 px-2 py-0.5 rounded font-medium truncate max-w-[150px]">
                      Search: "{searchQuery}"
                    </span>
                  )}
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      setActiveUrgencyFilter(null);
                      setSearchQuery('');
                    }}
                    className="text-[#14532D] font-bold hover:underline ml-auto pl-2 cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              )}
            </div>

            {/* Dashboard Layout */}
            <div>
              {sortedDeadlines.length === 0 ? (
                <div className="bg-white rounded-2xl border border-stone-200/60 p-12 text-center max-w-md mx-auto shadow-xs space-y-4">
                  <div className="p-3 bg-stone-50 text-stone-400 rounded-full inline-flex items-center justify-center">
                    <CalendarDays className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display font-bold text-stone-800 text-lg">
                      No deadlines found
                    </h3>
                    <p className="text-stone-500 text-sm">
                      {showArchived
                        ? "You haven't archived any deadlines yet."
                        : "Try tweaking your filters, searching for something else, or add a brand new deadline to get started!"}
                    </p>
                  </div>
                  {!showArchived && (
                    <button
                      onClick={handleAddClick}
                      className="px-4 py-2 bg-[#14532D] text-white hover:bg-[#166534] font-bold text-sm rounded-lg transition-colors cursor-pointer"
                    >
                      Add Your First Deadline
                    </button>
                  )}
                </div>
              ) : (
                /* Grid Layout - Cards stack vertically on mobile, multi-col on desktop */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
                  {sortedDeadlines.map((deadline) => {
                    if (showArchived) {
                      // Render custom simple archived cards if viewing archived
                      return (
                        <div
                          key={deadline.id}
                          className="bg-white rounded-xl border border-stone-200/60 border-l-4 border-l-stone-400 p-4 shadow-xs flex flex-col justify-between"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-semibold bg-stone-100 text-stone-600 px-1.5 py-0.5 rounded">
                                {deadline.category}
                              </span>
                              <span className="text-[10px] font-medium text-stone-400 italic">
                                Archived on {deadline.archivedAt ? formatHumanDate(deadline.archivedAt) : 'N/A'}
                              </span>
                            </div>
                            <h3 className="font-display font-bold text-stone-600 line-clamp-1 line-through">
                              {deadline.title}
                            </h3>
                            <p className="text-xs text-stone-400">
                              Was due: {formatHumanDate(deadline.dueDate)}
                            </p>
                          </div>
                          <div className="flex items-center justify-between border-t border-stone-100 pt-3 mt-4">
                            <button
                              onClick={() => handleDelete(deadline.id)}
                              className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                              title="Delete Permanently"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleRestoreFromArchive(deadline.id)}
                              className="inline-flex items-center gap-1 text-xs text-[#14532D] hover:underline font-bold cursor-pointer"
                            >
                              <Undo2 className="w-3.5 h-3.5" /> Restore
                            </button>
                          </div>
                        </div>
                      );
                    }

                    // Main active deadline card
                    return (
                      <DeadlineCard
                        key={deadline.id}
                        deadline={deadline}
                        onEdit={handleEditClick}
                        onDelete={handleDelete}
                        onMarkDone={handleMarkDone}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* --- Floating 5-Second Undo Deletion Toast Stack --- */}
      {deletedList.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-11/12 max-w-md pointer-events-none">
          {deletedList.map((item) => (
            <div
              key={item.id}
              className="bg-stone-900 text-white px-5 py-4 rounded-xl shadow-xl flex items-center justify-between gap-6 animate-fade-in border border-stone-800 pointer-events-auto"
            >
              <div className="space-y-0.5 min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">
                  Deleted "{item.deadline.title}"
                </p>
                <p className="text-xs text-stone-400">
                  Permanently deleting in {item.timeLeft}s...
                </p>
              </div>
              <button
                onClick={() => handleUndoDelete(item.id)}
                className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-stone-950 font-bold text-xs rounded-lg hover:bg-stone-100 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <Undo2 className="w-3.5 h-3.5" /> Undo
              </button>
            </div>
          ))}
        </div>
      )}

      {/* --- Add / Edit Form Modal Dialog --- */}
      <DeadlineFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={editingDeadline}
        categories={allCategories}
      />
    </div>
  );
}
