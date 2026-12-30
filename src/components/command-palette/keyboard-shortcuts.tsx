'use client';

import { useEffect } from 'react';

interface Shortcut {
  key: string;
  description: string;
}

const groups: { title: string; shortcuts: Shortcut[] }[] = [
  {
    title: 'Global',
    shortcuts: [
      { key: '⌘K / Ctrl+K', description: 'Open command palette' },
      { key: '/', description: 'Focus search (open command palette)' },
      { key: 'N', description: 'Create new item' },
      { key: '?', description: 'Show keyboard shortcuts' },
      { key: 'Esc', description: 'Close palette or dialog' },
    ],
  },
  {
    title: 'Navigation',
    shortcuts: [
      { key: '⌘1', description: 'Go to Dashboard' },
      { key: '⌘2', description: 'Go to My Items' },
      { key: '⌘3', description: 'Go to Team Items' },
    ],
  },
  {
    title: 'Create from palette',
    shortcuts: [
      { key: 'I', description: 'New Issue' },
      { key: 'B', description: 'New Bug' },
      { key: 'F', description: 'New Feature' },
      { key: 'T', description: 'New Task' },
    ],
  },
  {
    title: 'Inside command palette',
    shortcuts: [
      { key: '↑ / ↓', description: 'Move between results' },
      { key: 'Enter', description: 'Select result' },
      { key: 'Esc', description: 'Close palette' },
    ],
  },
];

interface KeyboardShortcutsHelpProps {
  onClose: () => void;
}

export function KeyboardShortcutsHelp({ onClose }: KeyboardShortcutsHelpProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center p-4'>
      <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' onClick={onClose} />
      <div
        role='dialog'
        aria-modal='true'
        aria-label='Keyboard shortcuts'
        className='relative w-full max-w-lg rounded-xl border bg-popover text-popover-foreground shadow-2xl'
      >
        <div className='flex items-center justify-between border-b px-6 py-4'>
          <div>
            <h2 className='text-lg font-semibold'>Keyboard shortcuts</h2>
            <p className='text-xs text-muted-foreground'>Move around PulseBoard without touching the mouse.</p>
          </div>
          <button
            onClick={onClose}
            aria-label='Close keyboard shortcuts'
            className='rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground'
          >
            ✕
          </button>
        </div>
        <div className='max-h-[65vh] space-y-5 overflow-auto px-6 py-5'>
          {groups.map((group) => (
            <div key={group.title}>
              <p className='mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground'>
                {group.title}
              </p>
              <div className='space-y-1'>
                {group.shortcuts.map((shortcut) => (
                  <div
                    key={group.title + shortcut.key}
                    className='flex items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-accent/60'
                  >
                    <span>{shortcut.description}</span>
                    <kbd className='rounded border bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground'>
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
