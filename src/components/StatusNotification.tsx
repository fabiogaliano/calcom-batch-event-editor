import { useEffect } from "preact/hooks";
import { StatusMessage } from '../types';

interface StatusNotificationProps {
  status: StatusMessage;
  onRemove: (id: number) => void;
}

export function StatusNotification({ status, onRemove }: StatusNotificationProps) {
  useEffect(() => {
    if (status.type === 'success') {
      const timer = setTimeout(() => onRemove(status.id), 5000);
      return () => clearTimeout(timer);
    }
  }, [status.id, status.type, onRemove]);

  const bgColor = status.type === 'success' ? 'bg-green-100 text-green-800 border-green-300' :
                  status.type === 'error' ? 'bg-red-100 text-red-800 border-red-300' :
                  'bg-blue-100 text-blue-800 border-blue-300';

  return (
    <div className={`fixed top-4 right-4 z-50 max-w-md rounded-lg p-4 font-medium border-2 ${bgColor}`}>
      {status.message}
      <button 
        onClick={() => onRemove(status.id)}
        className="ml-2 text-sm opacity-70 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}