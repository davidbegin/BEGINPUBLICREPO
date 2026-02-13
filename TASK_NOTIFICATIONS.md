# Task Notification System

## Overview
This feature plays a random "ding" notification sound whenever a task completes in the application, helping users stay aware of progress without constantly watching the CLI.

## Implementation

### Files Created
1. **`apps/the_real_humans/src/utils/notification-sound.ts`**
   - Generates random notification sounds using Web Audio API
   - Creates pleasant "ding" sounds with varying frequencies (800-1200Hz)
   - Handles graceful degradation if audio context is unavailable

2. **`apps/the_real_humans/src/hooks/use-task-notification.ts`**
   - React hook for tracking task count changes
   - Triggers sound when task count increases

3. **`apps/the_real_humans/src/components/TaskNotificationProvider.tsx`**
   - Provider component that wraps the app
   - Subscribes to React Query mutation cache
   - Plays notification sound on successful mutation completion

### Integration
The `TaskNotificationProvider` is integrated into the app bootstrap (`bootstrap.tsx`), wrapping the router within the QueryClientProvider. This ensures all successful mutations (like creating posts, following users, etc.) trigger notification sounds.

## How It Works
1. The provider subscribes to React Query's mutation cache
2. When any mutation succeeds (e.g., post created, user followed), the event fires
3. A random frequency "ding" sound (800-1200Hz) plays via Web Audio API
4. Each sound has a quick attack and exponential decay for a pleasant notification

## User Experience
- **No configuration needed** - works automatically for all tasks
- **Random variation** - each ding has a slightly different pitch to avoid monotony
- **Non-intrusive** - brief, pleasant sounds that don't interrupt work
- **Browser-native** - uses Web Audio API, no external audio files needed
- **Graceful degradation** - silently fails if audio is unavailable

## Tasks That Trigger Notifications
Any successful React Query mutation, including:
- Creating a post
- Following/unfollowing users
- Updating profile
- Any other async operations that use mutations

Suggested by Twitch chat user **jittzzu**.
