import { useState } from 'react';

interface Props {
  onSuccess: () => void;
  onCancel: () => void;
}

export default function PasswordModal({ onSuccess, onCancel }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = () => {
    if (value === import.meta.env.VITE_EDIT_PASSWORD) {
      onSuccess();
    } else {
      setError(true);
      setValue('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-80 shadow-xl">
        <h2 className="text-lg font-semibold mb-4">Enter Password to Edit</h2>
        <input
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          className="w-full border rounded px-3 py-2 mb-2"
          autoFocus
        />
        {error && <p className="text-red-500 text-sm mb-2">Incorrect password.</p>}
        <div className="flex gap-2 justify-end mt-4">
          <button onClick={onCancel} className="px-4 py-2 rounded border">Cancel</button>
          <button onClick={handleSubmit} className="px-4 py-2 rounded bg-blue-600 text-white">Confirm</button>
        </div>
      </div>
    </div>
  );
}