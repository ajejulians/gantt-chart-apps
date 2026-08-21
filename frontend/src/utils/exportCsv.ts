import type { Task } from '../types/task';

export function exportToCsv(tasks: Task[]): void {
  const header = 'id,name,startDate,endDate,color';
  const rows = tasks.map((t) =>
    [t.id, `"${t.name.replace(/"/g, '""')}"`, t.startDate, t.endDate, t.color ?? ''].join(',')
  );
  const csv = [header, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'gantt-export.csv';
  a.click();
  URL.revokeObjectURL(url);
}