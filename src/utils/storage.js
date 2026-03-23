// localStorage keys
const KEYS = {
  TASKS: 'sdp_tasks',
  SUBJECTS: 'sdp_subjects',
  NOTES: 'sdp_notes',
  WEEKLY: 'sdp_weekly',
  DARK_MODE: 'sdp_dark_mode',
  STREAK: 'sdp_streak',
};

// Tasks
export const getTasks = () => JSON.parse(localStorage.getItem(KEYS.TASKS) || '{}');
export const saveTasks = (tasks) => localStorage.setItem(KEYS.TASKS, JSON.stringify(tasks));
export const getTasksForDate = (dateStr) => {
  const all = getTasks();
  return all[dateStr] || [];
};
export const saveTasksForDate = (dateStr, tasks) => {
  const all = getTasks();
  all[dateStr] = tasks;
  saveTasks(all);
};

// Subjects
export const getSubjects = () => JSON.parse(localStorage.getItem(KEYS.SUBJECTS) || JSON.stringify([
  { id: '1', name: 'Mathematics', color: '#6172f5' },
  { id: '2', name: 'Physics', color: '#22c55e' },
  { id: '3', name: 'Chemistry', color: '#f59e0b' },
  { id: '4', name: 'English', color: '#ec4899' },
  { id: '5', name: 'History', color: '#14b8a6' },
]));
export const saveSubjects = (subjects) => localStorage.setItem(KEYS.SUBJECTS, JSON.stringify(subjects));

// Notes
export const getNotes = () => JSON.parse(localStorage.getItem(KEYS.NOTES) || '{}');
export const saveNotes = (notes) => localStorage.setItem(KEYS.NOTES, JSON.stringify(notes));
export const getNoteForDate = (dateStr) => {
  const notes = getNotes();
  return notes[dateStr] || '';
};
export const saveNoteForDate = (dateStr, note) => {
  const notes = getNotes();
  notes[dateStr] = note;
  saveNotes(notes);
};

// Weekly schedule
export const getWeeklySchedule = () => JSON.parse(localStorage.getItem(KEYS.WEEKLY) || '{}');
export const saveWeeklySchedule = (schedule) => localStorage.setItem(KEYS.WEEKLY, JSON.stringify(schedule));

// Dark mode
export const getDarkMode = () => JSON.parse(localStorage.getItem(KEYS.DARK_MODE) || 'false');
export const saveDarkMode = (val) => localStorage.setItem(KEYS.DARK_MODE, JSON.stringify(val));

// Streak
export const getStreak = () => JSON.parse(localStorage.getItem(KEYS.STREAK) || JSON.stringify({ count: 0, lastDate: null }));
export const saveStreak = (streak) => localStorage.setItem(KEYS.STREAK, JSON.stringify(streak));

export const updateStreak = () => {
  const today = new Date().toISOString().split('T')[0];
  const streak = getStreak();
  if (streak.lastDate === today) return streak;

  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  const newStreak = {
    count: streak.lastDate === yesterday ? streak.count + 1 : 1,
    lastDate: today,
  };
  saveStreak(newStreak);
  return newStreak;
};

// Date utilities
export const formatDate = (date) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};

export const toDateStr = (date) => {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toISOString().split('T')[0];
};

export const getDurationHours = (startTime, endTime) => {
  if (!startTime || !endTime) return 0;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  return Math.max(0, (eh * 60 + em - sh * 60 - sm) / 60);
};

// Convert "HH:MM" (24h) → "H:MM AM/PM" (12h)
export const formatTime = (timeStr) => {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${ampm}`;
};

// Generate unique id
export const genId = () => Math.random().toString(36).slice(2, 10);

// Subject color map
const COLORS = [
  '#6172f5','#22c55e','#f59e0b','#ec4899','#14b8a6',
  '#8b5cf6','#f97316','#06b6d4','#ef4444','#84cc16',
];
export const getColorForIndex = (i) => COLORS[i % COLORS.length];
