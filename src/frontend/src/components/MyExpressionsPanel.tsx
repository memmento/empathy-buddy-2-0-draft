import { Loader2, MessageCircle } from "lucide-react";
import type { ExpressionDTO } from "../backend";
import { useGetExpressionsByAuthor } from "../hooks/useQueries";
import { AudioPlayer } from "./AudioPlayer";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";

const languageCodeToName: Record<string, string> = {
  af: "Afrikaans",
  ar: "Arabic",
  bg: "Bulgarian",
  bn: "Bengali",
  ca: "Catalan",
  cs: "Czech",
  da: "Danish",
  de: "German",
  el: "Greek",
  en: "English",
  es: "Spanish",
  et: "Estonian",
  fa: "Persian",
  fi: "Finnish",
  fr: "French",
  gu: "Gujarati",
  he: "Hebrew",
  hi: "Hindi",
  hr: "Croatian",
  hu: "Hungarian",
  id: "Indonesian",
  it: "Italian",
  ja: "Japanese",
  kn: "Kannada",
  ko: "Korean",
  lt: "Lithuanian",
  lv: "Latvian",
  mk: "Macedonian",
  ml: "Malayalam",
  mr: "Marathi",
  ms: "Malay",
  nl: "Dutch",
  no: "Norwegian",
  pa: "Punjabi",
  pl: "Polish",
  pt: "Portuguese",
  ro: "Romanian",
  ru: "Russian",
  sk: "Slovak",
  sl: "Slovenian",
  sq: "Albanian",
  sr: "Serbian",
  sv: "Swedish",
  sw: "Swahili",
  ta: "Tamil",
  te: "Telugu",
  th: "Thai",
  tr: "Turkish",
  uk: "Ukrainian",
  ur: "Urdu",
  vi: "Vietnamese",
  zh: "Chinese",
};

interface MyExpressionsPanelProps {
  userId: string;
  onViewResponse: (expressionId: string) => void;
}

export function MyExpressionsPanel({
  userId,
  onViewResponse,
}: MyExpressionsPanelProps) {
  const {
    data: expressions,
    isLoading,
    error,
  } = useGetExpressionsByAuthor(userId);

  const getStatusLabel = (status: ExpressionDTO["status"]) => {
    switch (status.__kind__) {
      case "waitingForListener":
        return "waiting for a listener";
      case "claimedByListener":
        return "assigned";
      case "responded":
        return "responded";
      default:
        return status.__kind__;
    }
  };

  const getStatusVariant = (
    status: ExpressionDTO["status"],
  ): "default" | "secondary" | "outline" => {
    switch (status.__kind__) {
      case "waitingForListener":
        return "secondary";
      case "claimedByListener":
        return "default";
      case "responded":
        return "outline";
      default:
        return "outline";
    }
  };

  const getLanguageName = (code: string | undefined): string => {
    if (!code || code === "") return "English";
    return languageCodeToName[code] ?? "English";
  };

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
          Error loading expressions: {error.message}
        </p>
      </div>
    );
  }

  if (!expressions || expressions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>You haven't expressed anything yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {expressions.map((expression) => (
        <div
          key={expression.id}
          className="border border-border rounded-lg p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={getStatusVariant(expression.status)}>
                  {getStatusLabel(expression.status)}
                </Badge>
                <Badge variant="outline" className="text-xs font-normal">
                  {getLanguageName(expression.expressionLanguage)}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                {formatTimestamp(expression.created)} ·{" "}
                {formatDuration(expression.duration)}
              </p>
            </div>

            {expression.response && (
              <Button
                onClick={() => onViewResponse(expression.id)}
                size="sm"
                variant="outline"
              >
                <MessageCircle className="mr-2 h-4 w-4" />
                View Response
              </Button>
            )}
          </div>

          {expression.audioData?.audioBytes &&
            expression.audioData?.mimeType &&
            expression.audioData.audioBytes.length > 0 && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground mb-2">
                  Your expression
                </p>
                <AudioPlayer
                  audioBytes={expression.audioData.audioBytes}
                  mimeType={expression.audioData.mimeType}
                />
              </div>
            )}
        </div>
      ))}
    </div>
  );
}
