import type { ReactNode } from "react";
import { AuthHeader } from "./AuthHeader";

interface LayoutProps {
  children: ReactNode;
  userId: string;
  setUserId: (userId: string | null) => void;
}

export function Layout({ children, userId, setUserId }: LayoutProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Fixed top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Title on the left */}
            <div className="flex flex-col min-w-0">
              <h1 className="text-lg md:text-xl font-bold tracking-tight leading-tight truncate">
                Empathy Buddy
              </h1>
              <p className="text-xs text-muted-foreground leading-tight hidden sm:block">
                A voice-only space for anonymous empathy
              </p>
            </div>

            {/* AuthHeader icons on the right */}
            <div className="flex-shrink-0">
              <AuthHeader userId={userId} setUserId={setUserId} />
            </div>
          </div>
        </div>
      </header>

      {/* Content area with top padding to clear the fixed header */}
      <div className="pt-16">{children}</div>
    </div>
  );
}
