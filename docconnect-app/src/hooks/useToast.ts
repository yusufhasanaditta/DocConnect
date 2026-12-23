import { createContext, useContext } from 'react';

export const ToastContext = createContext<(message: string) => void>(() => {});

/** Returns show(message). Announced politely and never takes focus. */
export const useToast = () => useContext(ToastContext);
