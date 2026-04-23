"use client";

import React, { useEffect } from 'react';
import { useKeyboardShortcutStore } from '@/store/useKeyboardShortcutStore';

export function KeyboardShortcutProvider({ children }: { children: React.ReactNode }) {
  const keybindings = useKeyboardShortcutStore((state) => state.keybindings);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName) || (e.target as HTMLElement)?.isContentEditable) {
        return;
      }

      const keys: string[] = [];
      if (e.ctrlKey) keys.push('Ctrl');
      if (e.shiftKey) keys.push('Shift');
      if (e.altKey) keys.push('Alt');
      if (e.metaKey) keys.push('Meta');
      
      const keyMap: Record<string, string> = {
        ' ': 'Space',
        ',': ',',
        '.': '.',
        '/': '/',
        '=': '='
      };

      let key = e.key;
      if (keyMap[key]) {
        key = keyMap[key];
      } else if (key.length === 1) {
        key = key.toUpperCase();
      }

      if (!['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
        keys.push(key);
      }

      const combo = keys.join('+');

      for (const [commandId, binding] of Object.entries(keybindings)) {
        if (binding === combo) {
          e.preventDefault();
          window.dispatchEvent(new CustomEvent('ide-command', { detail: { commandId } }));
          break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [keybindings]);

  return <>{children}</>;
}
