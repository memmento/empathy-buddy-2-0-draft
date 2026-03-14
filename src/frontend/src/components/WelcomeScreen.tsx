import { Clock, Loader2, MessageCircle, Mic, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetTotalExpressions,
  useGetTotalResponses,
  useGetTotalUsers,
  useGetWaitingExpressionsCount,
} from "../hooks/useQueries";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Skeleton } from "./ui/skeleton";

interface WelcomeScreenProps {
  onSignInSuccess: (userId: string, isNewUser: boolean) => void;
}

const ANONYMOUS_PRINCIPAL = "2vxsx-fae";

interface StatItemProps {
  icon: React.ReactNode;
  label: string;
  value: number | undefined;
  isLoading: boolean;
}

function StatItem({ icon, label, value, isLoading }: StatItemProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 p-3">
      <div className="text-primary/70">{icon}</div>
      {isLoading ? (
        <Skeleton className="h-7 w-12 rounded" />
      ) : (
        <span className="text-2xl font-bold text-foreground tabular-nums">
          {value?.toLocaleString() ?? "—"}
        </span>
      )}
      <span className="text-xs text-muted-foreground text-center leading-tight">
        {label}
      </span>
    </div>
  );
}

export function WelcomeScreen({ onSignInSuccess }: WelcomeScreenProps) {
  const { login, identity, loginStatus } = useInternetIdentity();
  const { actor } = useActor();
  const [isCreatingUser, setIsCreatingUser] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoggingIn = loginStatus === "logging-in";
  const isAuthenticated = !!identity;

  const { data: totalUsers, isLoading: loadingUsers } = useGetTotalUsers();
  const { data: totalExpressions, isLoading: loadingExpressions } =
    useGetTotalExpressions();
  const { data: totalResponses, isLoading: loadingResponses } =
    useGetTotalResponses();
  const { data: waitingCount, isLoading: loadingWaiting } =
    useGetWaitingExpressionsCount();

  // After successful II authentication, call getOrCreateUserV2
  // BUT only when the actor is using the authenticated identity (not anonymous)
  useEffect(() => {
    if (
      isAuthenticated &&
      actor &&
      !isCreatingUser &&
      identity &&
      !identity.getPrincipal().isAnonymous()
    ) {
      // Verify that the actor is using the authenticated identity
      const currentPrincipal = identity.getPrincipal().toString();

      // Only proceed if the principal is NOT the anonymous principal
      if (currentPrincipal === ANONYMOUS_PRINCIPAL) {
        // Actor is still using anonymous identity, wait for it to update
        return;
      }

      setIsCreatingUser(true);
      setError(null);

      actor
        .getOrCreateUserV2()
        .then(({ userId, isNewUser }) => {
          // Store userId in localStorage
          localStorage.setItem("userId", userId);
          // Call success callback to update App.tsx state, passing isNewUser flag
          onSignInSuccess(userId, isNewUser);
        })
        .catch((err) => {
          console.error("Failed to get or create user:", err);
          setError(err.message || "Failed to create user account");
          setIsCreatingUser(false);
        });
    }
  }, [isAuthenticated, actor, isCreatingUser, onSignInSuccess, identity]);

  const handleSignIn = () => {
    setError(null);
    login();
  };

  const isLoading = isLoggingIn || isCreatingUser;

  const statsLoading =
    loadingUsers || loadingExpressions || loadingResponses || loadingWaiting;
  const hasAnyData =
    totalUsers !== undefined ||
    totalExpressions !== undefined ||
    totalResponses !== undefined ||
    waitingCount !== undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-5xl font-bold tracking-tight text-foreground">
            Empathy Buddy
          </h1>
          <p className="text-lg text-muted-foreground">
            Anonymous voice empathy exchanges
          </p>
        </div>

        <div className="space-y-4">
          <Button
            onClick={handleSignIn}
            disabled={isLoading}
            size="lg"
            className="w-full max-w-xs mx-auto text-base h-12"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                {isLoggingIn ? "Signing in..." : "Creating account..."}
              </>
            ) : (
              "Sign in with Internet Identity"
            )}
          </Button>

          {error && (
            <Alert variant="destructive" className="max-w-xs mx-auto">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        {/* Live Platform Statistics */}
        {(statsLoading || hasAnyData) && (
          <div className="rounded-2xl border border-border/50 bg-white/60 dark:bg-gray-800/40 backdrop-blur-sm shadow-sm overflow-hidden">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-widest pt-4 pb-1 px-4">
              Live Platform Stats
            </p>
            <div className="grid grid-cols-2 divide-x divide-y divide-border/40">
              <StatItem
                icon={<Users className="h-4 w-4" />}
                label="Total Users"
                value={totalUsers}
                isLoading={loadingUsers}
              />
              <StatItem
                icon={<Mic className="h-4 w-4" />}
                label="Expressions Sent"
                value={totalExpressions}
                isLoading={loadingExpressions}
              />
              <StatItem
                icon={<MessageCircle className="h-4 w-4" />}
                label="Responses Given"
                value={totalResponses}
                isLoading={loadingResponses}
              />
              <StatItem
                icon={<Clock className="h-4 w-4" />}
                label="Waiting to Be Heard"
                value={waitingCount}
                isLoading={loadingWaiting}
              />
            </div>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          Sign in to express yourself or listen to others
        </p>
      </div>
    </div>
  );
}
