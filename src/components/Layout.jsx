import React from 'react';

export default function Layout({ children, activeTab, setActiveTab, darkMode, toggleDarkMode, streak }) {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
    { id: 'planner', label: 'Daily Planner', icon: '📅' },
    { id: 'weekly', label: 'Weekly', icon: '🗓️' },
    { id: 'subjects', label: 'Subjects', icon: '📚' },
    { id: 'analytics', label: 'Analytics', icon: '📊' },
  ];

  return (
    <div className={`min-h-screen flex flex-col`}>
      {/* Header */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/30">
                S
              </div>
              <div>
                <h1 className="font-bold text-slate-800 dark:text-white text-base leading-tight">Smart Planner</h1>
                <p className="text-xs text-slate-400 leading-tight">Daily Study Tracker</p>
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-3">
              {/* Streak */}
              <div className="hidden sm:flex items-center gap-1.5 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-800/30 text-orange-600 dark:text-orange-400 px-3 py-1.5 rounded-xl text-sm font-medium">
                <span>🔥</span>
                <span>{streak.count} day streak</span>
              </div>
              {/* Dark mode toggle */}
              <button
                onClick={toggleDarkMode}
                className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                title="Toggle dark mode"
              >
                {darkMode ? '☀️' : '🌙'}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white dark:bg-slate-800 border-b border-slate-100 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`tab-btn whitespace-nowrap flex-shrink-0 ${activeTab === tab.id ? 'tab-active' : 'tab-inactive'}`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Footer */}
      <footer className="text-center py-4 text-xs text-slate-400 dark:text-slate-600">
        Made by Pradeep Kumar 🎯
      </footer>
    </div>
  );
}
