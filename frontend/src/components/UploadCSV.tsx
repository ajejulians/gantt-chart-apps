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
      if (data.tasks) {
        onUploadSuccess(data.tasks);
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
