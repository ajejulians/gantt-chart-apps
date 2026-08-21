import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { TaskRow } from './TaskRow';
import type { Task } from '../types/task';

interface Props {
  task: Task;
  startDate: Date;
  dayWidth: number;
}

export default function SortableTaskRow({ task, startDate, dayWidth }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition } = useSortable({ id: task.id });
  const style = { 
    transform: CSS.Transform.toString(transform), 
    transition,
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    marginBottom: '8px',
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div 
        ref={setActivatorNodeRef} 
        {...attributes} 
        {...listeners} 
        style={{ 
          cursor: 'grab', 
          padding: '0 8px', 
          display: 'flex', 
          alignItems: 'center',
          color: '#666'
        }}
        title="Drag to reorder"
      >
        <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
          <path d="M2 5h16v2H2zm0 6h16v2H2zm0 6h16v2H2z" />
        </svg>
      </div>
      <div style={{ flex: 1, position: 'relative' }}>
        <TaskRow task={task} startDate={startDate} dayWidth={dayWidth} />
      </div>
    </div>
  );
}
