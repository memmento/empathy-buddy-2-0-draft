import { BarChart3, Bell, BookOpen, Shield, User } from "lucide-react";
import { useGetUnreadCount } from "../hooks/useQueries";
import { InternetIdentitySignInControl } from "./InternetIdentitySignInControl";
import { Button } from "./ui/button";

interface AuthHeaderProps {
  userId: string;
  setUserId: (userId: string | null) => void;
}

export function AuthHeader({ userId, setUserId }: AuthHeaderProps) {
  const { data: unreadCount } = useGetUnreadCount(userId);
  const unreadCountNumber = unreadCount ? Number(unreadCount) : 0;

  const handleNotificationsClick = () => {
    window.dispatchEvent(new CustomEvent("open-notifications"));
  };

  const handleStatisticsClick = () => {
    window.dispatchEvent(new CustomEvent("open-statistics"));
  };

  const handleProfileClick = () => {
    window.dispatchEvent(new CustomEvent("open-profile"));
  };

  const handleStoryClick = () => {
    window.dispatchEvent(new CustomEvent("open-story"));
  };

  const handlePrivacyClick = () => {
    window.dispatchEvent(new CustomEvent("open-privacy"));
  };

  return (
    <div className="flex items-center gap-2">
      <InternetIdentitySignInControl userId={userId} setUserId={setUserId} />
      <Button
        onClick={handleNotificationsClick}
        variant="ghost"
        size="icon"
        className="relative"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unreadCountNumber > 0 && (
          <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCountNumber}
          </span>
        )}
      </Button>
      <Button
        onClick={handleStatisticsClick}
        variant="ghost"
        size="icon"
        aria-label="Statistics"
      >
        <BarChart3 className="h-5 w-5" />
      </Button>
      <Button
        onClick={handleStoryClick}
        variant="ghost"
        size="icon"
        aria-label="Our Story"
      >
        <BookOpen className="h-5 w-5" />
      </Button>
      <Button
        onClick={handlePrivacyClick}
        variant="ghost"
        size="icon"
        aria-label="Data & Privacy"
        data-ocid="auth_header.privacy_button"
      >
        <Shield className="h-5 w-5" />
      </Button>
      <Button
        onClick={handleProfileClick}
        variant="ghost"
        size="icon"
        aria-label="Profile"
      >
        <User className="h-5 w-5" />
      </Button>
    </div>
  );
}
