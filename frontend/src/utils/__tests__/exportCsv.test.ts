import { describe, it, expect, vi, beforeEach } from 'vitest';
import { exportToCsv } from '../exportCsv';
import type { Task } from '../../types/task';

describe('exportToCsv', () => {
  beforeEach(() => {
    // Mock browser APIs
    globalThis.URL.createObjectURL = vi.fn(() => 'blob:mock') as any;
    globalThis.URL.revokeObjectURL = vi.fn() as any;
    const mockAnchor = { href: '', download: '', click: vi.fn() };
    vi.spyOn(document, 'createElement').mockReturnValue(mockAnchor as any);
    globalThis.Blob = vi.fn() as any;
  });

  it('generates CSV with correct header and row', () => {
    const tasks: Task[] = [
      { id: '1', name: 'Task A', startDate: '2026-01-01', endDate: '2026-01-10', color: '#3b82f6' },
    ];
    exportToCsv(tasks);
    const blobCall = (globalThis.Blob as any).mock?.calls?.[0]?.[0]?.[0] ?? '';
    expect(blobCall).toContain('id,name,startDate,endDate,color');
    expect(blobCall).toContain('1,"Task A",2026-01-01,2026-01-10,#3b82f6');
  });
});
