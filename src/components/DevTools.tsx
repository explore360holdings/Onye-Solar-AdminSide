import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export function DevTools() {
  // Only render in development
  if (import.meta.env.DEV) {
    return <ReactQueryDevtools initialIsOpen={false} />;
  }
  
  return null;
} 