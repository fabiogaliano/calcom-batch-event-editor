import { useState } from "preact/hooks";
import { StatusMessage } from '../types';

let statusIdCounter = 0;

export interface StatusNotificationsState {
  statusMessages: StatusMessage[];
}

export interface StatusNotificationsActions {
  showStatus: (message: string, type: 'success' | 'error' | 'loading') => void;
  removeStatus: (id: number) => void;
  clearAllStatus: () => void;
  clearLoadingStatus: () => void;
}

export function useStatusNotifications(): StatusNotificationsState & StatusNotificationsActions {
  const [statusMessages, setStatusMessages] = useState<StatusMessage[]>([]);

  const showStatus = (message: string, type: 'success' | 'error' | 'loading') => {
    const id = ++statusIdCounter;
    setStatusMessages(prev => {
      // Clear loading notifications when success or error appears
      if (type === 'success' || type === 'error') {
        const withoutLoading = prev.filter(status => status.type !== 'loading');
        return [...withoutLoading, { id, message, type }];
      }
      return [...prev, { id, message, type }];
    });
  };

  const removeStatus = (id: number) => {
    setStatusMessages(prev => prev.filter(status => status.id !== id));
  };

  const clearAllStatus = () => {
    setStatusMessages([]);
  };

  const clearLoadingStatus = () => {
    setStatusMessages(prev => prev.filter(status => status.type !== 'loading'));
  };

  return {
    // State
    statusMessages,
    // Actions
    showStatus,
    removeStatus,
    clearAllStatus,
    clearLoadingStatus
  };
}