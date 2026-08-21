import React from 'react';
import { addDays } from '../utils/dateUtils';

interface GanttHeaderProps {
  startDate: Date;
  totalDays: number;
  dayWidth: number;
}

export const GanttHeader: React.FC<GanttHeaderProps> = ({ startDate, totalDays, dayWidth }) => {
  const days = Array.from({ length: totalDays }, (_, i) => addDays(startDate, i));
  
  // Group days by month
  const months: { name: string; daysCount: number }[] = [];
  let currentMonthName = '';
  let currentMonthCount = 0;

  days.forEach((day, i) => {
    const monthName = day.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    if (monthName !== currentMonthName) {
      if (currentMonthCount > 0) {
        months.push({ name: currentMonthName, daysCount: currentMonthCount });
      }
      currentMonthName = monthName;
      currentMonthCount = 1;
    } else {
      currentMonthCount++;
    }
    
    // Add the last month group
    if (i === days.length - 1) {
      months.push({ name: currentMonthName, daysCount: currentMonthCount });
    }
  });

  return (
    <div className="flex flex-col border-b border-slate-200">
      {/* Month Row */}
      <div className="flex h-8 bg-slate-50 border-b border-slate-200" style={{ paddingLeft: '200px' }}>
        {months.map((m, i) => (
          <div
            key={i}
            className="flex items-center justify-center font-semibold text-sm text-slate-700 border-r border-slate-200"
            style={{ width: `${m.daysCount * dayWidth}px`, minWidth: `${m.daysCount * dayWidth}px` }}
          >
            {m.name}
          </div>
        ))}
      </div>
      
      {/* Day Row */}
      <div className="flex h-8 bg-white" style={{ paddingLeft: '200px' }}>
        {days.map((d, i) => {
          const isWeekend = d.getDay() === 0 || d.getDay() === 6;
          return (
            <div
              key={i}
              className={`flex items-center justify-center text-xs text-slate-500 border-r border-slate-100 ${isWeekend ? 'bg-slate-100' : ''}`}
              style={{ width: `${dayWidth}px`, minWidth: `${dayWidth}px` }}
            >
              {d.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );
};
