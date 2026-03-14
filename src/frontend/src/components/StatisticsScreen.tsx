import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X } from "lucide-react";
import React from "react";
import {
  useGetTotalExpressions,
  useGetTotalResponses,
  useGetTotalUsers,
  useGetWaitingExpressionsCount,
} from "../hooks/useQueries";

interface StatisticsScreenProps {
  onClose: () => void;
}

export default function StatisticsScreen({ onClose }: StatisticsScreenProps) {
  const {
    data: waitingCount,
    isLoading: waitingLoading,
    error: waitingError,
  } = useGetWaitingExpressionsCount();
  const {
    data: totalUsers,
    isLoading: usersLoading,
    error: usersError,
  } = useGetTotalUsers();
  const {
    data: totalExpressions,
    isLoading: expressionsLoading,
    error: expressionsError,
  } = useGetTotalExpressions();
  const {
    data: totalResponses,
    isLoading: responsesLoading,
    error: responsesError,
  } = useGetTotalResponses();

  const isLoading =
    waitingLoading || usersLoading || expressionsLoading || responsesLoading;
  const hasError =
    waitingError || usersError || expressionsError || responsesError;

  return (
    <div className="fixed inset-0 z-50 bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold text-foreground">
            Platform Statistics
          </h1>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="h-6 w-6" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="mb-4 inline-block h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
              <p className="text-muted-foreground">Loading statistics...</p>
            </div>
          </div>
        )}

        {hasError && (
          <div className="rounded-lg border border-destructive bg-destructive/10 p-6 text-center">
            <p className="text-destructive">
              Failed to load statistics. Please try again later.
            </p>
          </div>
        )}

        {!isLoading && !hasError && (
          <div className="space-y-6">
            {/* Waiting Expressions - Large and Prominent */}
            <Card className="border-2 border-primary bg-gradient-to-br from-primary/5 to-primary/10">
              <CardHeader className="pb-3">
                <CardTitle className="text-center text-lg font-medium text-muted-foreground">
                  Expressions Waiting to Be Heard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-7xl font-bold text-primary">
                    {waitingCount !== undefined ? waitingCount.toString() : "0"}
                  </p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    The heart of our platform
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Other Statistics Grid */}
            <div className="grid gap-6 md:grid-cols-3">
              {/* Total Users */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-center text-base font-medium text-muted-foreground">
                    Total Users
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-4xl font-bold text-foreground">
                    {totalUsers !== undefined ? totalUsers.toString() : "0"}
                  </p>
                </CardContent>
              </Card>

              {/* Total Expressions Sent */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-center text-base font-medium text-muted-foreground">
                    Total Expressions Sent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-4xl font-bold text-foreground">
                    {totalExpressions !== undefined
                      ? totalExpressions.toString()
                      : "0"}
                  </p>
                </CardContent>
              </Card>

              {/* Total Responses Given */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-center text-base font-medium text-muted-foreground">
                    Total Responses Given
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-center text-4xl font-bold text-foreground">
                    {totalResponses !== undefined
                      ? totalResponses.toString()
                      : "0"}
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
