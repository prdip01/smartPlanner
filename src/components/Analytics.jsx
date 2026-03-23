import React, { useEffect, useState } from 'react';
import { getTasks, toDateStr, getDurationHours } from '../utils/storage';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from 'recharts';

function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(toDateStr(d));
  }
  return days;
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-lg px-4 py-3">
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{label}</p>
        <p className="text-lg font-bold text-primary-600">{payload[0].value.toFixed(1)}h</p>
        <p className="text-xs text-slate-400">studied</p>
      </div>
    );
  }
  return null;
};

export default function Analytics({ subjects }) {
  const [chartData, setChartData] = useState([]);
  const [totalHours, setTotalHours] = useState(0);
  const [totalTasks, setTotalTasks] = useState(0);
  const [completedTasks, setCompletedTasks] = useState(0);
  const [subjectBreakdown, setSubjectBreakdown] = useState([]);

  useEffect(() => {
    const allTasks = getTasks();
    const last7 = getLastNDays(7);
    let totalH = 0, totT = 0, compT = 0;
    const subjectHours = {};

    const data = last7.map(dateStr => {
      const tasks = allTasks[dateStr] || [];
      const hours = tasks.reduce((sum, t) => sum + getDurationHours(t.startTime, t.endTime), 0);
      totalH += hours;
      totT += tasks.length;
      compT += tasks.filter(t => t.completed).length;

      tasks.forEach(t => {
        if (t.subjectId) {
          subjectHours[t.subjectId] = (subjectHours[t.subjectId] || 0) + getDurationHours(t.startTime, t.endTime);
        }
      });

      const d = new Date(dateStr + 'T00:00:00');
      return {
        day: d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        shortDay: d.toLocaleDateString('en-US', { weekday: 'short' }),
        hours: parseFloat(hours.toFixed(2)),
        tasks: tasks.length,
        date: dateStr,
        isToday: dateStr === toDateStr(new Date()),
      };
    });

    setChartData(data);
    setTotalHours(totalH);
    setTotalTasks(totT);
    setCompletedTasks(compT);

    const subjectMap = subjects.reduce((acc, s) => { acc[s.id] = s; return acc; }, {});
    const breakdown = Object.entries(subjectHours)
      .map(([id, hrs]) => ({ ...subjectMap[id], hours: hrs }))
      .filter(s => s && s.name)
      .sort((a, b) => b.hours - a.hours);
    setSubjectBreakdown(breakdown);
  }, [subjects]);

  const completionRate = totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);
  const avgHours = (totalHours / 7).toFixed(1);
  const performanceScore = Math.min(100, Math.round((completionRate * 0.5) + (Math.min(totalHours, 21) / 21 * 50)));

  const scoreColor = performanceScore >= 70 ? 'text-green-500' : performanceScore >= 40 ? 'text-amber-500' : 'text-red-500';
  const scoreLabel = performanceScore >= 80 ? 'Excellent 🚀' : performanceScore >= 60 ? 'Good 👍' : performanceScore >= 40 ? 'Fair 📈' : 'Getting started 💪';

  const maxHours = Math.max(...chartData.map(d => d.hours), 1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Analytics</h2>
        <p className="text-sm text-slate-400 mt-0.5">Last 7 days performance overview</p>
      </div>

      {/* Score + Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="card col-span-2 md:col-span-1 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-primary-50 to-primary-100 dark:from-primary-900/20 dark:to-primary-900/10 border-primary-100 dark:border-primary-800/30">
          <p className="text-xs font-semibold text-primary-500 uppercase tracking-wide mb-1">Performance Score</p>
          <div className={`text-5xl font-black ${scoreColor}`}>{performanceScore}</div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">{scoreLabel}</p>
        </div>
        {[
          { label: 'Total Hours', value: totalHours.toFixed(1) + 'h', icon: '⏱️', sub: `${avgHours}h avg/day` },
          { label: 'Completion Rate', value: completionRate + '%', icon: '✅', sub: `${completedTasks}/${totalTasks} tasks` },
          { label: 'Tasks Logged', value: totalTasks, icon: '📋', sub: 'last 7 days' },
        ].map(stat => (
          <div key={stat.label} className="card text-center">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-3xl font-bold text-slate-800 dark:text-white">{stat.value}</div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1">{stat.label}</div>
            <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Chart */}
      <div className="card">
        <h3 className="font-semibold text-slate-800 dark:text-white mb-6 flex items-center gap-2">
          <span>📈</span> Daily Study Hours (Last 7 Days)
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
            <XAxis
              dataKey="shortDay"
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              axisLine={false}
              tickLine={false}
              tickFormatter={v => v + 'h'}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(97,114,245,0.08)', radius: 8 }} />
            <Bar dataKey="hours" radius={[6, 6, 0, 0]} maxBarSize={40}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.isToday ? '#6172f5' : entry.hours > 0 ? '#a4bbfd' : '#e2e8f0'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <div className="flex items-center gap-4 mt-3 justify-center">
          <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 rounded-sm bg-primary-500" />Today</div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 rounded-sm bg-primary-200" />Study day</div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500"><div className="w-3 h-3 rounded-sm bg-slate-200" />No data</div>
        </div>
      </div>

      {/* Subject breakdown */}
      <div className="card">
        <h3 className="font-semibold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
          <span>📚</span> Subject Breakdown
        </h3>
        {subjectBreakdown.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-4xl mb-2">📊</div>
            <p className="text-sm text-slate-400">No subject data for the last 7 days.</p>
            <p className="text-xs text-slate-400 mt-1">Add tasks with time slots in the Daily Planner to see analytics.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {subjectBreakdown.map(subj => {
              const pct = maxHours === 0 ? 0 : Math.round((subj.hours / totalHours) * 100);
              return (
                <div key={subj.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: subj.color }} />
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{subj.name}</span>
                    </div>
                    <span className="text-sm text-slate-500 dark:text-slate-400">{subj.hours.toFixed(1)}h · {pct}%</span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: subj.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Day-by-day table */}
      <div className="card overflow-hidden p-0">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-700">
          <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <span>🗓️</span> Day-by-Day Summary
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-700">
                <th className="text-left px-6 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">Day</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">Tasks</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">Hours</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-slate-500 dark:text-slate-400">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {chartData.map(row => (
                <tr key={row.date} className={`hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors ${row.isToday ? 'bg-primary-50 dark:bg-primary-900/10' : ''}`}>
                  <td className="px-6 py-3 text-sm text-slate-700 dark:text-slate-300 font-medium">
                    {row.day} {row.isToday && <span className="ml-1 text-xs text-primary-500">•today</span>}
                  </td>
                  <td className="px-4 py-3 text-center text-sm text-slate-600 dark:text-slate-400">{row.tasks}</td>
                  <td className="px-4 py-3 text-center text-sm font-medium text-slate-700 dark:text-slate-300">{row.hours.toFixed(1)}h</td>
                  <td className="px-4 py-3 text-center">
                    {row.hours >= 4 ? (
                      <span className="badge bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">Great</span>
                    ) : row.hours >= 2 ? (
                      <span className="badge bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">Good</span>
                    ) : row.hours > 0 ? (
                      <span className="badge bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">Light</span>
                    ) : (
                      <span className="badge bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
