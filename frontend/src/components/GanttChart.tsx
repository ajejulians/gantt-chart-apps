import React, { useMemo } from 'react';
import { useTaskStore } from '../store/taskStore';
import { addDays, daysBetween } from '../utils/dateUtils';
import { GanttHeader } from './GanttHeader';
import SortableTaskRow from './SortableTaskRow';
import { DndContext, closestCenter } from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';

export const GanttChart = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>((props, ref) => {
  const { tasks, reorderTasks, selectedTaskIds, clearSelection } = useTaskStore();
  const DAY_WIDTH = 40;

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = tasks.findIndex((t) => t.id === active.id);
      const newIndex = tasks.findIndex((t) => t.id === over.id);
      reorderTasks(oldIndex, newIndex);
    }
  };

  const { projectStart, totalDays } = useMemo(() => {
    if (!tasks || tasks.length === 0) {
      const today = new Date();
      return { projectStart: today, projectEnd: today, totalDays: 0 };
    }

    const startDates = tasks.map(t => new Date(t.startDate).getTime());
    const endDates = tasks.map(t => new Date(t.endDate).getTime());

    const minDate = new Date(Math.min(...startDates));
    const maxDate = new Date(Math.max(...endDates));

    const projectStart = addDays(minDate, -2);
    const projectEnd = addDays(maxDate, 5);
    const totalDays = daysBetween(projectStart, projectEnd) + 1; // Inclusive

    return { projectStart, totalDays };
  }, [tasks]);

  if (tasks.length === 0) {
    return null;
  }

  return (
    <div className="w-full relative" {...props}>
      {selectedTaskIds.length > 0 && (
        <div className="absolute top-[-40px] right-0 z-10">
          <button
            onClick={() => clearSelection()}
            className="px-3 py-1 bg-white border border-slate-300 text-slate-700 text-sm rounded-md shadow-sm hover:bg-slate-50 transition-colors"
          >
            Deselect all ({selectedTaskIds.length})
          </button>
        </div>
      )}
      <div className="w-full overflow-hidden bg-white rounded-lg shadow border border-slate-200">
        <div 
          ref={ref}
          className="w-full overflow-x-auto overflow-y-auto max-h-[70vh] custom-scrollbar" 
          style={{ position: 'relative' }}
        >
          <div style={{ minWidth: `${(totalDays * DAY_WIDTH) + 200}px` }}>
          <GanttHeader 
            startDate={projectStart} 
            totalDays={totalDays} 
            dayWidth={DAY_WIDTH} 
          />
          <div className="flex flex-col relative">
            {/* Grid lines background */}
            <div className="absolute inset-0 flex pointer-events-none" style={{ left: '200px' }}>
              {Array.from({ length: totalDays }).map((_, i) => {
                 const d = addDays(projectStart, i);
                 const isWeekend = d.getDay() === 0 || d.getDay() === 6;
                 return (
                  <div 
                    key={i} 
                    className={`border-r border-slate-100 ${isWeekend ? 'bg-slate-50/50' : ''}`}
                    style={{ width: `${DAY_WIDTH}px`, minWidth: `${DAY_WIDTH}px` }}
                  />
                 );
              })}
            </div>
            
            {/* Tasks */}
            <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
              <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
                {tasks.map(task => (
                  <SortableTaskRow 
                    key={task.id} 
                    task={task} 
                    startDate={projectStart} 
                    dayWidth={DAY_WIDTH} 
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
});

GanttChart.displayName = 'GanttChart';
