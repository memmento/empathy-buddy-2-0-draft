import { useQueryClient } from "@tanstack/react-query";
import { MessageCircle, Mic, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ArchiveCard } from "./components/ArchiveCard";
import { DataPrivacyScreen } from "./components/DataPrivacyScreen";
import { ExpressCard } from "./components/ExpressCard";
import { ExpressFlowScreen } from "./components/ExpressFlowScreen";
import { Layout } from "./components/Layout";
import { ListenFlowCard } from "./components/ListenFlowCard";
import { ListenFlowScreen } from "./components/ListenFlowScreen";
import { NotificationsScreen } from "./components/NotificationsScreen";
import OnboardingScreen from "./components/OnboardingScreen";
import { ProfileScreen } from "./components/ProfileScreen";
import { ResponseViewerScreen } from "./components/ResponseViewerScreen";
import StatisticsScreen from "./components/StatisticsScreen";
import { StoryScreen } from "./components/StoryScreen";
import { WelcomeScreen } from "./components/WelcomeScreen";
import { useNotificationPolling } from "./hooks/useNotificationPolling";
import {
  useGetTotalExpressions,
  useGetTotalResponses,
  useGetTotalUsers,
} from "./hooks/useQueries";

type AppScreen =
  | "main"
  | "viewResponse"
  | "express"
  | "listen"
  | "notifications"
  | "profile"
  | "statistics"
  | "story"
  | "privacy";
type ArchiveView = "myExpressions" | "responsesIGave";

function App() {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<string | null>(
    () => localStorage.getItem("userId") || null,
  );
  const [isNewUser, setIsNewUser] = useState<boolean>(false);

  const [currentScreen, setCurrentScreen] = useState<AppScreen>("main");
  const [selectedExpressionId, setSelectedExpressionId] = useState<string>("");
  const [archiveView, setArchiveView] = useState<ArchiveView>("myExpressions");

  const { data: totalUsers } = useGetTotalUsers();
  const { data: totalExpressions } = useGetTotalExpressions();
  const { data: totalResponses } = useGetTotalResponses();

  // Auto-invalidate queries when userId changes (e.g., after II page reload)
  useEffect(() => {
    if (userId) {
      queryClient.invalidateQueries();
    }
  }, [userId, queryClient]);

  // Enable polling only when on main screen (Home/Archive) and user is signed in
  useNotificationPolling({
    userId: userId || "",
    enabled: currentScreen === "main" && !!userId && !isNewUser,
    includeNotificationsList: false,
    intervalMs: 45000, // 45 seconds
  });

  // Listen for notifications open event from AuthHeader
  useEffect(() => {
    const handleOpenNotifications = () => {
      setCurrentScreen("notifications");
    };

    window.addEventListener("open-notifications", handleOpenNotifications);
    return () => {
      window.removeEventListener("open-notifications", handleOpenNotifications);
    };
  }, []);

  // Listen for statistics open event from AuthHeader
  useEffect(() => {
    const handleOpenStatistics = () => {
      setCurrentScreen("statistics");
    };

    window.addEventListener("open-statistics", handleOpenStatistics);
    return () => {
      window.removeEventListener("open-statistics", handleOpenStatistics);
    };
  }, []);

  // Listen for profile open event from AuthHeader
  useEffect(() => {
    const handleOpenProfile = () => {
      setCurrentScreen("profile");
    };

    window.addEventListener("open-profile", handleOpenProfile);
    return () => {
      window.removeEventListener("open-profile", handleOpenProfile);
    };
  }, []);

  // Listen for story open event from AuthHeader
  useEffect(() => {
    const handleOpenStory = () => {
      setCurrentScreen("story");
    };

    window.addEventListener("open-story", handleOpenStory);
    return () => {
      window.removeEventListener("open-story", handleOpenStory);
    };
  }, []);

  // Listen for privacy open event from AuthHeader
  useEffect(() => {
    const handleOpenPrivacy = () => {
      setCurrentScreen("privacy");
    };

    window.addEventListener("open-privacy", handleOpenPrivacy);
    return () => {
      window.removeEventListener("open-privacy", handleOpenPrivacy);
    };
  }, []);

  // Listen for listen flow open event
  useEffect(() => {
    const handleOpenListen = () => {
      setCurrentScreen("listen");
    };

    window.addEventListener("open-listen", handleOpenListen);
    return () => {
      window.removeEventListener("open-listen", handleOpenListen);
    };
  }, []);

  // Listen for express flow open event
  useEffect(() => {
    const handleOpenExpress = () => {
      setCurrentScreen("express");
    };

    window.addEventListener("open-express", handleOpenExpress);
    return () => {
      window.removeEventListener("open-express", handleOpenExpress);
    };
  }, []);

  const handleSignInSuccess = (id: string, newUser: boolean) => {
    setUserId(id);
    setIsNewUser(newUser);
    // Invalidate all React Query caches to force refetch with correct userId
    queryClient.invalidateQueries();
  };

  const handleOnboardingComplete = () => {
    setIsNewUser(false);
  };

  const handleViewResponse = (expressionId: string) => {
    setSelectedExpressionId(expressionId);
    setCurrentScreen("viewResponse");
  };

  const handleCloseResponseViewer = () => {
    setCurrentScreen("main");
    setSelectedExpressionId("");
  };

  const handleOpenExpress = () => {
    setCurrentScreen("express");
  };

  const handleCloseExpress = () => {
    setCurrentScreen("main");
  };

  const handleCloseNotifications = () => {
    setCurrentScreen("main");
  };

  const handleCloseProfile = () => {
    setCurrentScreen("main");
  };

  const handleCloseStatistics = () => {
    setCurrentScreen("main");
  };

  const handleCloseStory = () => {
    setCurrentScreen("main");
  };

  const handleClosePrivacy = () => {
    setCurrentScreen("main");
  };

  const handleCloseListen = () => {
    setCurrentScreen("main");
  };

  const handleNavigateToResponseFromNotification = (expressionId: string) => {
    setSelectedExpressionId(expressionId);
    setCurrentScreen("viewResponse");
  };

  const handleAccountDeleted = () => {
    // Clear localStorage and reset all state
    localStorage.removeItem("userId");
    queryClient.clear();
    setUserId(null);
    setIsNewUser(false);
    setCurrentScreen("main");
  };

  // Show WelcomeScreen if user is not signed in
  if (!userId) {
    return <WelcomeScreen onSignInSuccess={handleSignInSuccess} />;
  }

  // Show OnboardingScreen for new users
  if (isNewUser) {
    return (
      <OnboardingScreen userId={userId} onComplete={handleOnboardingComplete} />
    );
  }

  if (currentScreen === "viewResponse" && selectedExpressionId) {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <ResponseViewerScreen
          expressionId={selectedExpressionId}
          userId={userId}
          onClose={handleCloseResponseViewer}
        />
      </Layout>
    );
  }

  if (currentScreen === "profile") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <ProfileScreen
          userId={userId}
          onClose={handleCloseProfile}
          onAccountDeleted={handleAccountDeleted}
        />
      </Layout>
    );
  }

  if (currentScreen === "statistics") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <StatisticsScreen onClose={handleCloseStatistics} />
      </Layout>
    );
  }

  if (currentScreen === "notifications") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <NotificationsScreen
          userId={userId}
          onClose={handleCloseNotifications}
          onNavigateToResponse={handleNavigateToResponseFromNotification}
        />
      </Layout>
    );
  }

  if (currentScreen === "express") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <ExpressFlowScreen userId={userId} onClose={handleCloseExpress} />
      </Layout>
    );
  }

  if (currentScreen === "story") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <StoryScreen onClose={handleCloseStory} />
      </Layout>
    );
  }

  if (currentScreen === "privacy") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <DataPrivacyScreen onClose={handleClosePrivacy} />
      </Layout>
    );
  }

  if (currentScreen === "listen") {
    return (
      <Layout userId={userId} setUserId={setUserId}>
        <ListenFlowScreen userId={userId} onClose={handleCloseListen} />
      </Layout>
    );
  }

  return (
    <Layout userId={userId} setUserId={setUserId}>
      <div className="container mx-auto px-4 py-8">
        <main className="max-w-4xl mx-auto space-y-6">
          {/* Inline platform stats */}
          <div className="flex items-center justify-center gap-6 py-3 px-4 rounded-xl bg-muted/40 border border-border">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4 text-primary" />
              <span>
                <span className="font-semibold text-foreground">
                  {totalUsers !== undefined ? totalUsers.toLocaleString() : "—"}
                </span>{" "}
                {totalUsers === 1 ? "user" : "users"}
              </span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Mic className="h-4 w-4 text-primary" />
              <span>
                <span className="font-semibold text-foreground">
                  {totalExpressions !== undefined
                    ? totalExpressions.toLocaleString()
                    : "—"}
                </span>{" "}
                {totalExpressions === 1 ? "expression" : "expressions"}
              </span>
            </div>
            <div className="w-px h-4 bg-border" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MessageCircle className="h-4 w-4 text-primary" />
              <span>
                <span className="font-semibold text-foreground">
                  {totalResponses !== undefined
                    ? totalResponses.toLocaleString()
                    : "—"}
                </span>{" "}
                {totalResponses === 1 ? "response" : "responses"}
              </span>
            </div>
          </div>

          <ExpressCard onOpenExpress={handleOpenExpress} disabled={!userId} />

          <ListenFlowCard userId={userId} />

          <ArchiveCard
            userId={userId}
            archiveView={archiveView}
            setArchiveView={setArchiveView}
            onViewResponse={handleViewResponse}
          />
        </main>

        <footer className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} · Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </Layout>
  );
}

export default App;
