import React, { useRef, useState, useEffect } from 'react';
import type { Task } from '../types/task';
import { daysBetween, addDays, snapToWorkday, formatDate } from '../utils/dateUtils';
import { useTaskStore } from '../store/taskStore';
import { MarkerModal } from './MarkerModal';
import { MarkerBadge } from './MarkerBadge';
import { TaskEditModal } from './TaskEditModal';

interface TaskRowProps {
  task: Task;
  startDate: Date;
  dayWidth: number;
}

export const TaskRow: React.FC<TaskRowProps> = ({ task, startDate, dayWidth }) => {
  const updateTask = useTaskStore((state) => state.updateTask);
  const selectedTaskIds = useTaskStore((state) => state.selectedTaskIds);
  const toggleSelect = useTaskStore((state) => state.toggleSelect);
  const clearSelection = useTaskStore((state) => state.clearSelection);
  // useTaskStore.getState().tasks can be used directly when needed instead of subscribing

  const [localStart, setLocalStart] = useState<Date>(new Date(task.startDate));
  const [localEnd, setLocalEnd] = useState<Date>(new Date(task.endDate));
  const [showMarkerModal, setShowMarkerModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const dragMode = useRef<'move' | 'resize-left' | 'resize-right' | null>(null);
  const startX = useRef<number>(0);
  const originalStart = useRef<Date>(new Date(task.startDate));
  const originalEnd = useRef<Date>(new Date(task.endDate));
  const lastDeltaDays = useRef<number>(0);
  const mouseMoveHandler = useRef<((e: MouseEvent) => void) | null>(null);
  const mouseUpHandler = useRef<((e: MouseEvent) => void) | null>(null);
  
  // Cleanup event listeners on unmount
  useEffect(() => {
    return () => {
      if (mouseMoveHandler.current) window.removeEventListener('mousemove', mouseMoveHandler.current);
      if (mouseUpHandler.current) window.removeEventListener('mouseup', mouseUpHandler.current);
    };
  }, []);

  // Sync with props when not dragging
  useEffect(() => {
    if (!dragMode.current) {
      setLocalStart(new Date(task.startDate));
      setLocalEnd(new Date(task.endDate));
    }
  }, [task.startDate, task.endDate]);

  const handleMouseDown = (e: React.MouseEvent, mode: 'move' | 'resize-left' | 'resize-right') => {
    e.preventDefault();
    e.stopPropagation();
    dragMode.current = mode;
    startX.current = e.clientX;
    originalStart.current = new Date(task.startDate);
    originalEnd.current = new Date(task.endDate);

    const handleMouseMove = (eMove: MouseEvent) => {
      if (!dragMode.current) return;
      const deltaDays = Math.round((eMove.clientX - startX.current) / dayWidth);
      
      if (deltaDays === lastDeltaDays.current) return;
      lastDeltaDays.current = deltaDays;
      
      if (dragMode.current === 'move') {
        setLocalStart(addDays(originalStart.current, deltaDays));
        setLocalEnd(addDays(originalEnd.current, deltaDays));
      } else if (dragMode.current === 'resize-left') {
        const newStart = addDays(originalStart.current, deltaDays);
        if (newStart <= originalEnd.current) {
          setLocalStart(newStart);
        }
      } else if (dragMode.current === 'resize-right') {
        const newEnd = addDays(originalEnd.current, deltaDays);
        if (newEnd >= originalStart.current) {
          setLocalEnd(newEnd);
        }
      }
    };

    const handleMouseUp = (eUp: MouseEvent) => {
      if (!dragMode.current) return;
      const deltaDays = Math.round((eUp.clientX - startX.current) / dayWidth);
      
      const applyUpdate = (tId: string, tOrigStart: Date, tOrigEnd: Date) => {
        let newStart = tOrigStart;
        let newEnd = tOrigEnd;

        if (dragMode.current === 'move') {
          newStart = addDays(tOrigStart, deltaDays);
          newEnd = addDays(tOrigEnd, deltaDays);
          newStart = snapToWorkday(newStart, 'forward');
          newEnd = snapToWorkday(newEnd, 'backward');
          if (newEnd < newStart) newEnd = newStart; // fallback if snapped past each other
        } else if (dragMode.current === 'resize-left') {
          newStart = addDays(tOrigStart, deltaDays);
          newStart = snapToWorkday(newStart, 'forward');
          if (newStart > tOrigEnd) newStart = tOrigEnd;
        } else if (dragMode.current === 'resize-right') {
          newEnd = addDays(tOrigEnd, deltaDays);
          newEnd = snapToWorkday(newEnd, 'backward');
          if (newEnd < tOrigStart) newEnd = tOrigStart;
        }

        updateTask(tId, {
          startDate: formatDate(newStart),
          endDate: formatDate(newEnd),
        });
      };

      if (selectedTaskIds.includes(task.id) && dragMode.current === 'move') {
        // Apply to all selected tasks if moving
        selectedTaskIds.forEach(id => {
          const t = useTaskStore.getState().tasks.find(x => x.id === id);
          if (t) applyUpdate(t.id, new Date(t.startDate), new Date(t.endDate));
        });
      } else {
        applyUpdate(task.id, originalStart.current, originalEnd.current);
      }

      dragMode.current = null;
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      mouseMoveHandler.current = null;
      mouseUpHandler.current = null;
    };

    mouseMoveHandler.current = handleMouseMove;
    mouseUpHandler.current = handleMouseUp;
    lastDeltaDays.current = 0; // Reset on new drag
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const leftOffset = daysBetween(startDate, localStart) * dayWidth;
  const durationDays = daysBetween(localStart, localEnd) + 1;
  const width = durationDays * dayWidth;
  const barColor = task.color || '#3b82f6';

  return (
    <div className="flex border-b border-slate-100 hover:bg-slate-50 transition-colors h-12 relative group">
      {/* Label Column */}
      <div 
        className="w-[200px] min-w-[200px] flex items-center px-4 bg-white border-r border-slate-200 z-10 sticky left-0 group-hover:bg-slate-50 truncate text-sm text-slate-800 cursor-pointer select-none"
        title={task.name}
        onClick={(e) => {
          if (e.shiftKey) {
            toggleSelect(task.id);
          } else {
            clearSelection();
          }
        }}
        onDoubleClick={() => setShowEditModal(true)}
      >
        {task.name}
      </div>

      {/* Timeline Area */}
      <div className="flex-1 relative">
        <div 
          className={`absolute top-2 bottom-2 rounded-md shadow-sm flex items-center px-2 text-white text-xs overflow-hidden cursor-move ${selectedTaskIds.includes(task.id) ? 'ring-2 ring-blue-400' : ''}`}
          style={{
            left: `${leftOffset}px`,
            width: `${Math.max(width, dayWidth)}px`, // prevent completely zero width visually during resize
            backgroundColor: barColor,
            userSelect: 'none'
          }}
          title={`${task.name} (${formatDate(localStart)} to ${formatDate(localEnd)})`}
          onMouseDown={(e) => handleMouseDown(e, 'move')}
          onContextMenu={(e) => {
            e.preventDefault();
            setShowMarkerModal(true);
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            setShowEditModal(true);
          }}
        >
          {/* Left Resize Handle */}
          <div 
            className="absolute left-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-black/20 z-10"
            onMouseDown={(e) => handleMouseDown(e, 'resize-left')}
          />
          
          <span className="truncate flex-1 pointer-events-none">{task.name}</span>
          
          <div className="flex items-center space-x-1 pr-2">
            {task.markers?.map(m => <MarkerBadge key={m.id} marker={m} />)}
          </div>

          {/* Right Resize Handle */}
          <div 
            className="absolute right-0 top-0 bottom-0 w-2 cursor-ew-resize hover:bg-black/20 z-10"
            onMouseDown={(e) => handleMouseDown(e, 'resize-right')}
          />
        </div>
      </div>
      {showMarkerModal && (
        <MarkerModal taskId={task.id} onClose={() => setShowMarkerModal(false)} />
      )}
      {showEditModal && (
        <TaskEditModal task={task} onClose={() => setShowEditModal(false)} />
      )}
    </div>
  );
};
