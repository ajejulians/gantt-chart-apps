import React from 'react';
import type { Task } from '../types/task';
import { daysBetween } from '../utils/dateUtils';

interface TaskRowProps {
  task: Task;
  startDate: Date;
  dayWidth: number;
}

export const TaskRow: React.FC<TaskRowProps> = ({ task, startDate, dayWidth }) => {
  const taskStartDate = new Date(task.startDate);
  const taskEndDate = new Date(task.endDate);

  const leftOffset = daysBetween(startDate, taskStartDate) * dayWidth;
  const durationDays = daysBetween(taskStartDate, taskEndDate) + 1; // +1 to include end date fully
  const width = durationDays * dayWidth;
  const barColor = task.color || '#3b82f6';

  return (
    <div className="flex border-b border-slate-100 hover:bg-slate-50 transition-colors h-12 relative group">
      {/* Label Column */}
      <div 
        className="w-[200px] min-w-[200px] flex items-center px-4 bg-white border-r border-slate-200 z-10 sticky left-0 group-hover:bg-slate-50 truncate text-sm text-slate-800"
        title={task.name}
      >
        {task.name}
      </div>

      {/* Timeline Area */}
      <div className="flex-1 relative">
        <div 
          className="absolute top-2 bottom-2 rounded-md shadow-sm flex items-center px-2 text-white text-xs overflow-hidden"
          style={{
            left: `${leftOffset}px`,
            width: `${width}px`,
            backgroundColor: barColor,
          }}
          title={`${task.name} (${task.startDate} to ${task.endDate})`}
        >
          <span className="truncate">{task.name}</span>
          
          {/* Markers (stub - implemented fully in Task 8) */}
          {task.markers && task.markers.map(marker => (
             <span key={marker.id} className="ml-2 w-2 h-2 rounded-full bg-white opacity-75"></span>
          ))}
        </div>
      </div>
    </div>
  );
};
