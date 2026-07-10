export type DeadlineType = 'Expires' | 'One-time' | 'Recurring';

export interface Deadline {
  id: string;
  title: string;
  category: string;
  dueDate: string; // YYYY-MM-DD
  type: DeadlineType;
  note: string;
  isArchived: boolean;
  archivedAt?: string; // YYYY-MM-DD
}

export type UrgencyStatus = 'overdue' | 'urgent' | 'upcoming' | 'safe';

export interface CategoryOption {
  id: string;
  name: string;
  isCustom?: boolean;
}
