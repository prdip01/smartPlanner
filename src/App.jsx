import { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DailyPlanner from './components/DailyPlanner';
import WeeklySchedule from './components/WeeklySchedule';
import SubjectManager from './components/SubjectManager';
import Analytics from './components/Analytics';
import {
  getSubjects, saveSubjects, getDarkMode, saveDarkMode,
  getStreak, updateStreak, genId, getColorForIndex,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [streak, setStreak] = useState({ count: 0, lastDate: null });

  useEffect(() => {
    // Init dark mode
    const stored = getDarkMode();
    setDarkMode(stored);
    if (stored) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');

    // Init subjects
    setSubjects(getSubjects());

    // Update streak
    const newStreak = updateStreak();
    setStreak(newStreak);
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    saveDarkMode(next);
    if (next) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  };

  const handleSubjectsUpdate = (updated) => {
    setSubjects(updated);
    saveSubjects(updated);
  };

  // Called from Daily Planner's inline "add new subject" form
  const handleSubjectAdd = (name) => {
    const newId = genId();
    const newSubject = { id: newId, name, color: getColorForIndex(subjects.length) };
    const updated = [...subjects, newSubject];
    handleSubjectsUpdate(updated);
    return newId;
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard subjects={subjects} streak={streak} />;
      case 'planner':
        return <DailyPlanner subjects={subjects} onSubjectAdd={handleSubjectAdd} />;
      case 'weekly':
        return <WeeklySchedule subjects={subjects} />;
      case 'subjects':
        return <SubjectManager subjects={subjects} onUpdate={handleSubjectsUpdate} />;
      case 'analytics':
        return <Analytics subjects={subjects} />;
      default:
        return null;
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab} darkMode={darkMode} toggleDarkMode={toggleDarkMode} streak={streak}>
      {renderTab()}
    </Layout>
  );
}
