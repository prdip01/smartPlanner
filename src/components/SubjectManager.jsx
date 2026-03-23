import React, { useState } from 'react';
import { genId, getColorForIndex } from '../utils/storage';

export default function SubjectManager({ subjects, onUpdate }) {
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [newName, setNewName] = useState('');
  const [addingNew, setAddingNew] = useState(false);

  const handleAdd = () => {
    if (!newName.trim()) return;
    const newSubject = {
      id: genId(),
      name: newName.trim(),
      color: getColorForIndex(subjects.length),
    };
    onUpdate([...subjects, newSubject]);
    setNewName('');
    setAddingNew(false);
  };

  const handleEdit = (id) => {
    if (!editName.trim()) return;
    onUpdate(subjects.map(s => s.id === id ? { ...s, name: editName.trim() } : s));
    setEditingId(null);
    setEditName('');
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this subject? This won\'t affect saved tasks.')) return;
    onUpdate(subjects.filter(s => s.id !== id));
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Subject Manager</h2>
          <p className="text-sm text-slate-400 mt-0.5">{subjects.length} subject{subjects.length !== 1 ? 's' : ''} configured</p>
        </div>
        <button
          onClick={() => setAddingNew(!addingNew)}
          className={addingNew ? 'btn-secondary' : 'btn-primary'}
        >
          {addingNew ? '✕ Cancel' : '+ Add Subject'}
        </button>
      </div>

      {/* Add new */}
      {addingNew && (
        <div className="card border-2 border-dashed border-primary-200 dark:border-primary-800">
          <h3 className="font-medium text-slate-700 dark:text-slate-300 mb-3">New Subject</h3>
          <div className="flex gap-3">
            <input
              autoFocus
              className="input flex-1"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              placeholder="e.g. Biology, Computer Science..."
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
            <button onClick={handleAdd} className="btn-primary">Add</button>
          </div>
          <p className="text-xs text-slate-400 mt-2">A color will be auto-assigned. You can change it later.</p>
        </div>
      )}

      {/* Subject list */}
      <div className="card p-0 overflow-hidden">
        {subjects.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-3">📚</div>
            <p className="text-slate-400 dark:text-slate-500 text-sm">No subjects yet. Add your first one!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-700">
            {subjects.map((subject, idx) => (
              <div key={subject.id} className="flex items-center gap-4 px-6 py-4 hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                {/* Color dot + index */}
                <div className="flex-shrink-0 flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-md"
                    style={{ backgroundColor: subject.color }}
                  >
                    {subject.name.charAt(0).toUpperCase()}
                  </div>
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  {editingId === subject.id ? (
                    <div className="flex gap-2">
                      <input
                        autoFocus
                        className="input flex-1 text-sm py-1.5"
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleEdit(subject.id);
                          if (e.key === 'Escape') setEditingId(null);
                        }}
                      />
                      <button onClick={() => handleEdit(subject.id)} className="btn-primary text-sm px-3">Save</button>
                      <button onClick={() => setEditingId(null)} className="btn-secondary text-sm px-3">✕</button>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-slate-800 dark:text-slate-100">{subject.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Subject #{idx + 1}</p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                {editingId !== subject.id && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => { setEditingId(subject.id); setEditName(subject.name); }}
                      className="text-sm px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-primary-100 dark:hover:bg-primary-900/30 text-slate-600 dark:text-slate-300 hover:text-primary-700 dark:hover:text-primary-400 transition-colors font-medium"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(subject.id)}
                      className="btn-danger"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick info */}
      <div className="card bg-blue-50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-800/30">
        <div className="flex gap-3">
          <span className="text-xl">💡</span>
          <div>
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300">Tips</p>
            <ul className="text-xs text-blue-600 dark:text-blue-400 mt-1 space-y-1">
              <li>• Subjects are used when adding tasks in the Daily Planner</li>
              <li>• Deleting a subject won't remove existing tasks linked to it</li>
              <li>• You can also add new subjects directly from the Daily Planner form</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
