import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { UserId } from "../backend";

interface UseNotificationPollingOptions {
  userId: UserId;
  enabled: boolean;
  includeNotificationsList?: boolean;
  intervalMs?: number;
}

/**
 * Hook that polls notification-related React Query data at a regular interval.
 * Automatically pauses when the browser tab is hidden and resumes with immediate refetch when visible.
 * Cleans up interval and visibility listeners on unmount or when disabled.
 */
export function useNotificationPolling({
  userId,
  enabled,
  includeNotificationsList = false,
  intervalMs = 45000, // Default 45 seconds (between 30-60s)
}: UseNotificationPollingOptions) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    if (!enabled || !userId) {
      return;
    }

    // Function to refetch/invalidate notification queries
    const refetchNotifications = () => {
      // Always refetch unread count
      queryClient.invalidateQueries({
        queryKey: ["notifications", "unread", userId],
      });

      // Optionally refetch notifications list
      if (includeNotificationsList) {
        queryClient.invalidateQueries({
          queryKey: ["notifications", userId],
        });
      }
    };

    // Start polling interval
    const startPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      intervalRef.current = setInterval(() => {
        if (isVisibleRef.current) {
          refetchNotifications();
        }
      }, intervalMs);
    };

    // Stop polling interval
    const stopPolling = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    // Handle visibility change
    const handleVisibilityChange = () => {
      const isVisible = !document.hidden;
      isVisibleRef.current = isVisible;

      if (isVisible) {
        // Tab became visible: immediate refetch and restart interval
        refetchNotifications();
        startPolling();
      } else {
        // Tab became hidden: pause polling
        stopPolling();
      }
    };

    // Set up visibility listener
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Start polling immediately
    startPolling();

    // Cleanup on unmount or when disabled
    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [enabled, userId, includeNotificationsList, intervalMs, queryClient]);
}
