import React, { useState } from 'react';
import type { Task } from '../types/task';

interface Props {
  onUploadSuccess: (tasks: Task[]) => void;
}

export default function UploadCSV({ onUploadSuccess }: Props) {
  const [loading, setLoading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    
    setLoading(true);
    const formData = new FormData();
    formData.append('file', e.target.files[0]);

    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();
      if (data.tasks && Array.isArray(data.tasks)) {
        const mappedTasks: Task[] = data.tasks.map((row: any, index: number) => {
          const findKey = (variations: string[]) => {
            const keys = Object.keys(row);
            const foundKey = keys.find(k => variations.includes(k) || variations.includes(k.toLowerCase().trim()));
            return foundKey ? row[foundKey] : undefined;
          };

          const idVal = findKey(['id', 'Id', 'ID', 'Task ID']);
          const nameVal = findKey(['name', 'Name', 'Task Name', 'Task']);
          const startVal = findKey(['startDate', 'start', 'Start', 'Start Date', 'startdate']);
          const endVal = findKey(['endDate', 'end', 'End', 'End Date', 'enddate']);

          let startDate = startVal;
          let endDate = endVal;

          if (!startDate || isNaN(new Date(startDate).getTime())) {
            startDate = new Date().toISOString().split('T')[0];
          }
          if (!endDate || isNaN(new Date(endDate).getTime())) {
            endDate = new Date().toISOString().split('T')[0];
          }

          return {
            id: idVal || String(index + 1),
            name: nameVal || `Task ${index + 1}`,
            startDate,
            endDate,
            progress: typeof row.progress !== 'undefined' ? Number(row.progress) : 0,
            dependencies: Array.isArray(row.dependencies) ? row.dependencies : (typeof row.dependencies === 'string' ? row.dependencies.split(',').map(s => s.trim()).filter(Boolean) : [])
          };
        });
        onUploadSuccess(mappedTasks);
      }
    } catch (error) {
      console.error('Upload error', error);
      alert('Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 border border-dashed border-gray-400 rounded bg-gray-50">
      <h2 className="text-lg font-semibold mb-2">Upload Project CSV</h2>
      <input type="file" accept=".csv" onChange={handleUpload} disabled={loading} />
      {loading && <p className="text-sm text-blue-500 mt-2">Uploading and parsing...</p>}
    </div>
  );
}
