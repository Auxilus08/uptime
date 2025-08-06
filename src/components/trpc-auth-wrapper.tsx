'use client';

import { useAuth } from '~/contexts/auth-context';
import { api } from '~/trpc/react';
import { useEffect } from 'react';

export function TRPCAuthWrapper({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  useEffect(() => {
    // Add Firebase auth token to tRPC headers when user changes
    if (user) {
      user.getIdToken().then(token => {
        // You can add headers to tRPC client here if needed
        // For now, we'll handle auth in the tRPC procedures
      }).catch(console.error);
    }
  }, [user]);

  return <>{children}</>;
}
