'use client';

import { useEffect } from 'react';

export function useKeyShortcut(key: string, action: () => void) {
  useEffect(() => {
    function handle(event: KeyboardEvent) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === key.toLowerCase()
      ) {
        event.preventDefault();
        action();
      }
    }
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, [key, action]);
}
