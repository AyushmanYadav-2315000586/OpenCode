'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CommandPalette } from '@/components/command-palette/command-palette';
import { KeyboardShortcutsHelp } from '@/components/command-palette/keyboard-shortcuts';
import { useCommandPalette } from '@/hooks/useCommandPalette';

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

export function CommandPaletteWrapper() {
  const router = useRouter();
  const { isOpen, close, toggle, shortcutsOpen, open, openShortcuts, closeShortcuts } = useCommandPalette();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggle();
        return;
      }

      if (mod && !e.shiftKey && !e.altKey && ['1', '2', '3'].includes(e.key)) {
        e.preventDefault();
        const routes: Record<string, string> = {
          '1': '/dashboard',
          '2': '/dashboard?filter=mine',
          '3': '/dashboard?filter=team',
        };
        router.push(routes[e.key]);
        close();
        return;
      }

      if (e.key === 'Escape') {
        close();
        closeShortcuts();
        return;
      }

      if (mod || e.altKey || isEditableTarget(e.target) || isOpen || shortcutsOpen) return;

      if (e.key === '/') {
        e.preventDefault();
        open();
      } else if (e.key === '?') {
        e.preventDefault();
        openShortcuts();
      } else if (e.key.toLowerCase() === 'n') {
        e.preventDefault();
        close();
        router.push('/dashboard/items/new');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [close, closeShortcuts, isOpen, open, openShortcuts, router, shortcutsOpen, toggle]);

  return (
    <>
      {isOpen && <CommandPalette onClose={close} />}
      {shortcutsOpen && <KeyboardShortcutsHelp onClose={closeShortcuts} />}
    </>
  );
}
