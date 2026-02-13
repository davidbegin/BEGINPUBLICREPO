import { useEffect, useRef } from 'react';
import { playNotificationSound } from '../utils/notification-sound';

/**
 * Hook that plays a notification sound whenever a task completes
 * 
 * @param taskCount - Current number of completed tasks
 */
export function useTaskNotification(taskCount: number): void {
  const previousCountRef = useRef(taskCount);

  useEffect(() => {
    // Play sound if task count increased (task completed)
    if (taskCount > previousCountRef.current) {
      playNotificationSound();
    }
    previousCountRef.current = taskCount;
  }, [taskCount]);
}
