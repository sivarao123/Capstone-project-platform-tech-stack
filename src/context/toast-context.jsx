'use client';

import { createContext, useContext } from 'react';

// Keep the context stable when Fast Refresh updates the provider component.
export const ToastContext = createContext(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
