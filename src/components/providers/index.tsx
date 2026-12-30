'use client';

import { Providers as QueryProviders } from './query-provider';
import { AuthProvider } from './auth-provider';
import { ReactNode } from 'react';

export function Providers({ children }: { children: ReactNode }) {
  return (
    <QueryProviders>
      <AuthProvider>
        {children}
      </AuthProvider>
    </QueryProviders>
  );
}
