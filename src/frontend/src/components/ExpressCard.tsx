import { Mic } from "lucide-react";
import { useGetLastExpressionTimestamp } from "../hooks/useQueries";
import { formatTimeAgo } from "../lib/timeAgo";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";

interface ExpressCardProps {
  onOpenExpress: () => void;
  disabled: boolean;
}

export function ExpressCard({ onOpenExpress, disabled }: ExpressCardProps) {
  const { data: lastTimestamp, isLoading } = useGetLastExpressionTimestamp();

  const lastExpressionText = (() => {
    if (isLoading) return null;
    if (lastTimestamp === null || lastTimestamp === undefined)
      return "No expressions sent yet";
    return `Last expression sent ${formatTimeAgo(lastTimestamp)}`;
  })();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Express Yourself</CardTitle>
        <CardDescription>
          Share what's on your heart through voice
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button
          onClick={onOpenExpress}
          disabled={disabled}
          className="w-full"
          size="lg"
        >
          <Mic className="mr-2 h-5 w-5" />
          Express
        </Button>
        {lastExpressionText && (
          <p className="text-xs text-center text-muted-foreground">
            {lastExpressionText}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
