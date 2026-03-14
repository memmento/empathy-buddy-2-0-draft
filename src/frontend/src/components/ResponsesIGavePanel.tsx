import { Loader2 } from "lucide-react";
import { useGetArchivedResponses } from "../hooks/useQueries";
import { AudioPlayer } from "./AudioPlayer";
import { Badge } from "./ui/badge";

interface ResponsesIGavePanelProps {
  userId: string;
}

export function ResponsesIGavePanel({ userId }: ResponsesIGavePanelProps) {
  const { data: responses, isLoading, error } = useGetArchivedResponses(userId);

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleDateString();
  };

  const formatDuration = (duration: bigint) => {
    const seconds = Number(duration) / 1_000_000_000;
    return `${seconds.toFixed(1)}s`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
        <p className="text-sm text-destructive">
          Error loading responses: {error.message}
        </p>
      </div>
    );
  }

  if (!responses || responses.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>You haven't given any responses yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {responses.map((response) => (
        <div
          key={`${response.expressionId}-${response.timestamp}`}
          className="border border-border rounded-lg p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <Badge
                  variant={
                    response.responseType === "presence"
                      ? "secondary"
                      : "default"
                  }
                >
                  {response.responseType === "presence" ? "Presence" : "Voice"}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatTimestamp(response.timestamp)}
                {response.responseType === "voice" &&
                  ` · ${formatDuration(response.duration)}`}
              </p>
            </div>
          </div>

          {response.responseType === "voice" &&
            response.audioData?.audioBytes &&
            response.audioData?.mimeType &&
            response.audioData.audioBytes.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">
                  Your voice response
                </p>
                <AudioPlayer
                  audioBytes={response.audioData.audioBytes}
                  mimeType={response.audioData.mimeType}
                />
              </div>
            )}
        </div>
      ))}
    </div>
  );
}
