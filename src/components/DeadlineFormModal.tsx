import React, { useState, useEffect } from 'react';
import { Deadline, DeadlineType } from '../types';
import { X, Plus, Sparkles } from 'lucide-react';

interface DeadlineFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: {
    title: string;
    category: string;
    dueDate: string;
    type: DeadlineType;
    note: string;
  }) => void;
  initialData: Deadline | null;
  categories: string[];
}

export default function DeadlineFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialData,
  categories,
}: DeadlineFormModalProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Identity');
  const [customCategory, setCustomCategory] = useState('');
  const [isCustomSelected, setIsCustomSelected] = useState(false);
  const [dueDate, setDueDate] = useState('');
  const [type, setType] = useState<DeadlineType>('One-time');
  const [note, setNote] = useState('');

  // Prefill values if editing
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title);
      setDueDate(initialData.dueDate);
      setType(initialData.type);
      setNote(initialData.note);
      
      // Check if category is standard or custom
      if (categories.includes(initialData.category)) {
        setCategory(initialData.category);
        setIsCustomSelected(false);
      } else {
        setCategory('custom_trigger');
        setCustomCategory(initialData.category);
        setIsCustomSelected(true);
      }
    } else {
      // Reset form
      setTitle('');
      setCategory('Identity');
      setCustomCategory('');
      setIsCustomSelected(false);
      setDueDate('');
      setType('One-time');
      setNote('');
    }
  }, [initialData, isOpen, categories]);

  if (!isOpen) return null;

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setCategory(val);
    if (val === 'custom_trigger') {
      setIsCustomSelected(true);
    } else {
      setIsCustomSelected(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dueDate) return;

    const finalCategory = isCustomSelected ? customCategory.trim() : category;
    if (!finalCategory) return;

    onSubmit({
      title: title.trim(),
      category: finalCategory,
      dueDate,
      type,
      note: note.trim(),
    });
    
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        id="deadline-form-modal"
        className="bg-white rounded-2xl max-w-lg w-full shadow-xl border border-stone-100 overflow-hidden transform transition-all duration-300 scale-100 flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="bg-[#14532D] text-white p-5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">
              {initialData ? 'Edit Deadline' : 'Add New Deadline'}
            </h2>
            <p className="text-xs text-stone-200/90 mt-0.5">
              Keep your life aligned, one nudge at a time.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-white/90 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleFormSubmit} className="p-6 overflow-y-auto space-y-4 flex-1">
          {/* Title Input */}
          <div className="space-y-1.5">
            <label htmlFor="modal-title" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Deadline Title *
            </label>
            <input
              id="modal-title"
              type="text"
              required
              placeholder="e.g., Passport Renewal, Car Insurance"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 placeholder-stone-400 text-sm"
            />
          </div>

          {/* Category Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="modal-category" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Category *
            </label>
            <select
              id="modal-category"
              value={category}
              onChange={handleCategoryChange}
              className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 text-sm"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
              <option value="custom_trigger">+ Add custom category</option>
            </select>

            {/* Custom Category Text Input */}
            {isCustomSelected && (
              <div className="mt-2.5 animate-fade-in relative">
                <input
                  type="text"
                  required
                  placeholder="Enter custom category name"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 text-sm"
                />
                <Sparkles className="w-4 h-4 text-amber-500 absolute right-3 top-3 pointer-events-none" />
              </div>
            )}
          </div>

          {/* Due Date & Type Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Due Date Picker */}
            <div className="space-y-1.5">
              <label htmlFor="modal-dueDate" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                Due Date *
              </label>
              <input
                id="modal-dueDate"
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 text-sm"
              />
            </div>

            {/* Deadline Type Select */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
                Type *
              </label>
              <div className="flex bg-stone-100 p-1 rounded-lg">
                {(['Expires', 'One-time', 'Recurring'] as DeadlineType[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setType(t)}
                    className={`flex-1 text-center py-1.5 rounded-md text-xs font-medium transition-all cursor-pointer ${
                      type === t
                        ? 'bg-white text-stone-800 shadow-xs'
                        : 'text-stone-500 hover:text-stone-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional Note Field */}
          <div className="space-y-1.5">
            <label htmlFor="modal-note" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider">
              Notes (Optional)
            </label>
            <textarea
              id="modal-note"
              rows={3}
              placeholder="Add relevant notes, account numbers, or details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-[#14532D] focus:border-transparent bg-stone-50/50 text-stone-800 placeholder-stone-400 text-sm resize-none"
            />
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#14532D] hover:bg-[#166534] text-white text-sm font-bold transition-colors shadow-xs flex items-center gap-1 cursor-pointer"
            >
              {initialData ? 'Save Changes' : (
                <>
                  <Plus className="w-4 h-4" /> Add Deadline
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
