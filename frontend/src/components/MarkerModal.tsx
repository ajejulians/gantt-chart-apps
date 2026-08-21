import React, { useState } from 'react';
import { useTaskStore } from '../store/taskStore';
import type { Marker } from '../types/task';
import PasswordModal from './PasswordModal';

interface MarkerModalProps {
  taskId: string;
  onClose: () => void;
}

export const MarkerModal: React.FC<MarkerModalProps> = ({ taskId, onClose }) => {
  const [type, setType] = useState<Marker['type']>('note');
  const [label, setLabel] = useState('');
  const addMarker = useTaskStore(state => state.addMarker);
  const isAuthenticated = useTaskStore(state => state.isAuthenticated);
  const setAuthenticated = useTaskStore(state => state.setAuthenticated);

  if (!isAuthenticated) {
    return <PasswordModal onSuccess={() => setAuthenticated(true)} onCancel={onClose} />;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim()) return;
    
    addMarker(taskId, {
      id: crypto.randomUUID(),
      type,
      label: label.trim()
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-96">
        <h3 className="text-lg font-semibold mb-4 text-gray-800">Add Marker</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as Marker['type'])}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="milestone">Milestone (♦)</option>
              <option value="sprint-boundary">Sprint Boundary (🚩)</option>
              <option value="note">Note (●)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Label
            </label>
            <input
              type="text"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g. Design review"
              autoFocus
            />
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!label.trim()}
              className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
            >
              Add Marker
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
