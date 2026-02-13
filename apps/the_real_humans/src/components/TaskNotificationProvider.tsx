import { useEffect, useRef, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { playNotificationSound } from '../utils/notification-sound';

type TaskNotificationProviderProps = {
  children: ReactNode;
};

/**
 * Provider that plays notification sounds whenever tasks complete.
 * Monitors React Query mutations for successful completions.
 */
export function TaskNotificationProvider({ children }: TaskNotificationProviderProps) {
  const queryClient = useQueryClient();
  const mutationCountRef = useRef(0);

  useEffect(() => {
    // Subscribe to mutation cache to detect successful mutations (completed tasks)
    const unsubscribe = queryClient.getMutationCache().subscribe((event) => {
      if (event?.type === 'updated' && event.action?.type === 'success') {
        mutationCountRef.current += 1;
        playNotificationSound();
      }
    });

    return () => {
      unsubscribe();
    };
  }, [queryClient]);

  return <>{children}</>;
}
