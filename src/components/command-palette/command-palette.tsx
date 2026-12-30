'use client';

import { useEffect, useRef } from 'react';
import { Command, CommandInput, CommandList, CommandItem, CommandGroup, CommandSeparator } from 'cmdk';
import {
  Keyboard,
  MousePointer,
  LayoutGrid,
  Plus,
  User,
  Users,
  Bug,
  Sparkles,
  CheckSquare,
  Settings,
  LogOut,
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useCommandPalette } from '@/hooks/useCommandPalette';
import { useAuth } from '@/components/providers/auth-provider';

interface CommandPaletteProps {
  onClose: () => void;
}

const navigationItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid, shortcut: '⌘1' },
  { label: 'My Items', href: '/dashboard?filter=mine', icon: User, shortcut: '⌘2' },
  { label: 'Team Items', href: '/dashboard?filter=team', icon: Users, shortcut: '⌘3' },
  { label: 'Profile & Settings', href: '/dashboard/settings', icon: Settings, shortcut: '' },
];

const actionItems = [
  { label: 'New Issue', action: 'new-issue', icon: <Plus className='h-4 w-4' />, shortcut: 'I' },
  { label: 'New Bug', action: 'new-bug', icon: <Bug className='h-4 w-4' />, shortcut: 'B' },
  { label: 'New Feature', action: 'new-feature', icon: <Sparkles className='h-4 w-4' />, shortcut: 'F' },
  { label: 'New Task', action: 'new-task', icon: <CheckSquare className='h-4 w-4' />, shortcut: 'T' },
];

export function CommandPalette({ onClose }: CommandPaletteProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { signOut } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const { openShortcuts } = useCommandPalette();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleAction = (action: string) => {
    if (action.startsWith('new-')) {
      const type = action.replace('new-', '').toUpperCase();
      router.push('/dashboard/items/new?type=' + type);
    }
    onClose();
  };

  const handleNavigate = (href: string) => {
    router.push(href);
    onClose();
  };

  const handleSignOut = () => {
    onClose();
    void signOut();
  };

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-4 pt-[12vh]'>
      <div className='absolute inset-0 bg-black/60 backdrop-blur-sm' onClick={onClose} />
      <div
        role='dialog'
        aria-modal='true'
        aria-label='Command palette'
        className='relative w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-popover/95 text-popover-foreground shadow-2xl shadow-black/60 backdrop-blur-xl animate-scale-in'
      >
        <Command shouldFilter>
          <CommandInput
            ref={inputRef}
            placeholder='Type a command or search...'
            className='h-12 w-full border-b border-white/[0.07] bg-transparent px-4 py-3 text-sm outline-none placeholder:text-muted-foreground'
          />
          <CommandList className='max-h-[420px] overflow-auto p-2'>
            <CommandGroup
              heading='Navigation'
              className='[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground'
            >
              {navigationItems.map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.label}
                  onSelect={() => handleNavigate(item.href)}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground',
                    pathname === item.href ? 'bg-accent/60' : ''
                  )}
                >
                  <item.icon className='h-4 w-4 text-muted-foreground' />
                  <span className='flex-1'>{item.label}</span>
                  {item.shortcut && (
                    <kbd className='rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'>
                      {item.shortcut}
                    </kbd>
                  )}
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator className='my-2 h-px bg-white/[0.07]' />

            <CommandGroup
              heading='Actions'
              className='[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground'
            >
              {actionItems.map((item) => (
                <CommandItem
                  key={item.action}
                  value={item.label}
                  onSelect={() => handleAction(item.action)}
                  className='flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground'
                >
                  <span className='flex h-4 w-4 items-center justify-center text-muted-foreground'>{item.icon}</span>
                  <span className='flex-1'>{item.label}</span>
                  <kbd className='rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'>
                    {item.shortcut}
                  </kbd>
                </CommandItem>
              ))}
            </CommandGroup>

            <CommandSeparator className='my-2 h-px bg-white/[0.07]' />

            <CommandGroup
              heading='Help'
              className='[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-muted-foreground'
            >
              <CommandItem
                value='Keyboard Shortcuts'
                onSelect={() => {
                  onClose();
                  openShortcuts();
                }}
                className='flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors data-[selected=true]:bg-accent data-[selected=true]:text-accent-foreground'
              >
                <Keyboard className='h-4 w-4 text-muted-foreground' />
                <span className='flex-1'>Keyboard Shortcuts</span>
                <kbd className='rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground'>?</kbd>
              </CommandItem>
              <CommandItem
                value='Sign Out'
                onSelect={handleSignOut}
                className='flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-rose-300 transition-colors data-[selected=true]:bg-rose-500/10 data-[selected=true]:text-rose-200'
              >
                <LogOut className='h-4 w-4' />
                <span className='flex-1'>Sign Out</span>
              </CommandItem>
            </CommandGroup>
          </CommandList>
        </Command>
        <div className='flex items-center justify-between border-t border-white/[0.07] bg-white/[0.015] px-4 py-2.5 text-[11px] text-muted-foreground'>
          <span className='flex items-center gap-2'>
            <MousePointer className='h-3 w-3' /> Select with ↑↓ and Enter
          </span>
          <span>
            <kbd className='rounded border border-white/10 bg-white/[0.04] px-1 font-mono'>Esc</kbd> to close
          </span>
        </div>
      </div>
    </div>
  );
}
