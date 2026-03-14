import { useQueryClient } from "@tanstack/react-query";
import { Loader2, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import { useActor } from "../hooks/useActor";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useLinkUser } from "../hooks/useQueries";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import { Button } from "./ui/button";

interface InternetIdentitySignInControlProps {
  userId: string;
  setUserId: (userId: string | null) => void;
}

export function InternetIdentitySignInControl({
  userId,
  setUserId,
}: InternetIdentitySignInControlProps) {
  const { login, clear, identity, loginStatus } = useInternetIdentity();
  const { actor } = useActor();
  const linkUserMutation = useLinkUser();
  const queryClient = useQueryClient();
  const [isLinked, setIsLinked] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [_canonicalUserId, setCanonicalUserId] = useState<string | null>(null);
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === "logging-in";

  // After successful login, lookup existing account or link current anonymous ID
  useEffect(() => {
    if (
      isAuthenticated &&
      !isLinked &&
      !linkUserMutation.isPending &&
      userId &&
      actor
    ) {
      // First, check if this Principal already has a linked account
      actor
        .lookupUserByPrincipal()
        .then((existingUserId) => {
          if (existingUserId) {
            // Principal already has an account - use that userId
            setCanonicalUserId(existingUserId);
            // Update localStorage with the canonical userId
            localStorage.setItem("userId", existingUserId);
            setIsLinked(true);
            setLinkError(null);

            // Trigger data refresh for all screens
            queryClient.invalidateQueries({
              queryKey: ["expressions"],
            });
            queryClient.invalidateQueries({
              queryKey: ["responses"],
            });
            queryClient.invalidateQueries({
              queryKey: ["notifications"],
            });
          } else {
            // No existing account - link current anonymous ID to this Principal
            linkUserMutation.mutate(
              { anonymousUserId: userId },
              {
                onSuccess: () => {
                  setCanonicalUserId(userId);
                  setIsLinked(true);
                  setLinkError(null);

                  // Trigger data refresh
                  queryClient.invalidateQueries({
                    queryKey: ["expressions"],
                  });
                  queryClient.invalidateQueries({
                    queryKey: ["responses"],
                  });
                  queryClient.invalidateQueries({
                    queryKey: ["notifications"],
                  });
                },
                onError: (error) => {
                  console.error("Failed to link user:", error);
                  setLinkError(error.message || "Failed to link account");
                },
              },
            );
          }
        })
        .catch((error) => {
          console.error("Failed to lookup user by principal:", error);
          setLinkError(error.message || "Failed to lookup account");
        });
    }
  }, [isAuthenticated, isLinked, linkUserMutation, userId, actor, queryClient]);

  const handleSignIn = async () => {
    setLinkError(null);
    try {
      await login();
    } catch (error: any) {
      console.error("Login error:", error);
      setLinkError(error.message || "Login failed");
    }
  };

  const handleSignOutClick = () => {
    setShowSignOutDialog(true);
  };

  const handleConfirmSignOut = async () => {
    try {
      // Clear localStorage userId
      localStorage.removeItem("userId");

      // Clear Internet Identity session
      await clear();

      // Clear all cached data
      queryClient.clear();

      // Reset userId state to return to WelcomeScreen
      setUserId(null);

      setShowSignOutDialog(false);
    } catch (error: any) {
      console.error("Sign out error:", error);
      setLinkError(error.message || "Sign out failed");
      setShowSignOutDialog(false);
    }
  };

  // Show "Signed in" when authenticated and successfully linked
  const showSignedIn = isAuthenticated && isLinked;
  const showLoading = isLoggingIn || (isAuthenticated && !isLinked);

  return (
    <>
      <div className="flex items-center gap-2">
        {showSignedIn ? (
          <>
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
              </span>
              <span>Signed in</span>
            </div>
            <Button
              onClick={handleSignOutClick}
              variant="ghost"
              size="sm"
              className="h-8 px-2"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </>
        ) : showLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{isLoggingIn ? "Signing in..." : "Linking account..."}</span>
          </div>
        ) : (
          <Button onClick={handleSignIn} variant="default" size="sm">
            Sign In
          </Button>
        )}
        {linkError && (
          <span className="text-xs text-destructive">{linkError}</span>
        )}
      </div>

      <AlertDialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Sign out?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to sign out? You'll need to sign in again to
              access your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmSignOut}>
              Sign out
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
