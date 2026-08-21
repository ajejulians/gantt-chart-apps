import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import UploadCSV from '../UploadCSV';

describe('UploadCSV', () => {
  it('calls onUploadSuccess with tasks from API response', async () => {
    const mockTasks = [{ id: '1', name: 'Task A', startDate: '2026-01-01', endDate: '2026-01-10' }];
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ tasks: mockTasks }),
    } as any) as any;

    const onUploadSuccess = vi.fn();
    render(<UploadCSV onUploadSuccess={onUploadSuccess} />);

    const input = document.querySelector('input[type="file"]')!;
    const file = new File(['id,name\n1,Task A\n'], 'test.csv', { type: 'text/csv' });
    await userEvent.upload(input as HTMLInputElement, file);

    expect(onUploadSuccess).toHaveBeenCalledWith(mockTasks);
  });
});
