import { Ear } from "lucide-react";
import { useGetWaitingExpressionsCount } from "../hooks/useQueries";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface ListenFlowCardProps {
  userId: string;
}

export function ListenFlowCard({ userId: _userId }: ListenFlowCardProps) {
  const { data: waitingCount } = useGetWaitingExpressionsCount();

  const waitingCountText = (() => {
    if (waitingCount === undefined) return null;
    if (waitingCount === 0) return "No expressions waiting right now";
    if (waitingCount === 1) return "1 expression waiting to be heard";
    return `${waitingCount} expressions waiting to be heard`;
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Listen to Someone</CardTitle>
        <CardDescription>
          Claim the oldest expression waiting for a listener and provide empathy
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button
          onClick={() => window.dispatchEvent(new CustomEvent("open-listen"))}
          className="w-full"
          size="lg"
          data-ocid="listen_flow.primary_button"
        >
          <Ear className="mr-2 h-5 w-5" />
          Listen
        </Button>
        {waitingCountText && (
          <p className="text-xs text-center text-muted-foreground">
            {waitingCountText}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
