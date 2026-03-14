import { ArrowLeft, Loader2 } from "lucide-react";
import type { NotificationDTO, UserId } from "../backend";
import { useNotificationPolling } from "../hooks/useNotificationPolling";
import {
  useGetNotifications,
  useMarkNotificationRead,
} from "../hooks/useQueries";
import { formatTimeAgo } from "../lib/timeAgo";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface NotificationsScreenProps {
  userId: UserId;
  onClose: () => void;
  onNavigateToResponse: (expressionId: string) => void;
}

export function NotificationsScreen({
  userId,
  onClose,
  onNavigateToResponse,
}: NotificationsScreenProps) {
  const {
    data: notifications,
    isLoading,
    isError,
    error,
  } = useGetNotifications(userId);
  const markReadMutation = useMarkNotificationRead();

  // Enable polling for both unread count and notifications list while on this screen
  useNotificationPolling({
    userId,
    enabled: !!userId,
    includeNotificationsList: true,
    intervalMs: 45000, // 45 seconds
  });

  const handleNotificationClick = (notification: NotificationDTO) => {
    if (!notification.read) {
      markReadMutation.mutate({
        notificationId: notification.id,
        userId,
      });
    }
    // Navigate to response viewer with the expression ID
    onNavigateToResponse(notification.expressionId);
  };

  const getNotificationMessage = (notification: NotificationDTO): string => {
    switch (notification.responseType) {
      case "voice":
        return "You received a voice response";
      case "presence":
        return "Someone sent you their presence";
      default:
        return "You have new activity";
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
          <Button onClick={onClose} variant="ghost" size="sm" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <h1 className="text-3xl font-bold tracking-tight">Notifications</h1>
          <p className="text-muted-foreground mt-2">Your recent activity</p>
        </header>

        <main className="max-w-2xl mx-auto">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          )}

          {isError && (
            <Card>
              <CardContent className="pt-6">
                <p className="text-sm text-destructive">
                  Error loading notifications:{" "}
                  {error?.message || "Unknown error"}
                </p>
              </CardContent>
            </Card>
          )}

          {!isLoading &&
            !isError &&
            notifications &&
            notifications.length === 0 && (
              <Card>
                <CardContent className="pt-6 text-center py-12">
                  <p className="text-muted-foreground">No notifications yet</p>
                </CardContent>
              </Card>
            )}

          {!isLoading &&
            !isError &&
            notifications &&
            notifications.length > 0 && (
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                      notification.read ? "opacity-60" : ""
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start gap-3">
                        {!notification.read && (
                          <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm ${
                              notification.read
                                ? "text-muted-foreground"
                                : "font-semibold text-foreground"
                            }`}
                          >
                            {getNotificationMessage(notification)}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTimeAgo(notification.timestamp)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
        </main>
      </div>
    </div>
  );
}
