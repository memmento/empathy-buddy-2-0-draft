import { ArrowLeft, Heart, Loader2 } from "lucide-react";
import { useEffect } from "react";
import {
  useGetExpression,
  useGetResponseDetails,
  useMarkResponseViewed,
} from "../hooks/useQueries";
import { AudioPlayer } from "./AudioPlayer";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";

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

interface ResponseViewerScreenProps {
  expressionId: string;
  userId: string;
  onClose: () => void;
}

export function ResponseViewerScreen({
  expressionId,
  userId,
  onClose,
}: ResponseViewerScreenProps) {
  const {
    data: expression,
    isLoading: expressionLoading,
    error: expressionError,
  } = useGetExpression(expressionId);
  const {
    data: response,
    isLoading: responseLoading,
    error: responseError,
  } = useGetResponseDetails(expressionId);
  const markViewedMutation = useMarkResponseViewed();

  const markViewedMutate = markViewedMutation.mutate;
  useEffect(() => {
    if (response && response.author === userId) {
      markViewedMutate({
        expressionId,
        authorId: userId,
      });
    }
  }, [response, expressionId, userId, markViewedMutate]);

  const getLanguageName = (code: string | undefined): string => {
    if (!code || code === "") return "English";
    return languageCodeToName[code] ?? "English";
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleString();
  };

  const isLoading = expressionLoading || responseLoading;
  const error = expressionError || responseError;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Button onClick={onClose} variant="ghost" size="sm" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          {isLoading && (
            <Card>
              <CardContent className="pt-6 flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </CardContent>
            </Card>
          )}

          {error && (
            <Card>
              <CardContent className="pt-6">
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <p className="text-sm text-destructive">
                    Error loading data: {error.message}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {!isLoading && !error && expression && (
            <div className="space-y-6">
              {/* Your Expression Section */}
              <Card>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3 flex-wrap">
                    <CardTitle>Your Expression</CardTitle>
                    <Badge variant="outline" className="text-xs font-normal">
                      {getLanguageName(expression.expressionLanguage)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Recorded
                    </p>
                    <p className="font-medium">
                      {formatTimestamp(expression.created)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground mb-1">
                      Empathy Type
                    </p>
                    <Badge variant="secondary">
                      {expression.empathyType === "presence" && "Presence"}
                      {expression.empathyType === "reflection" && "Reflection"}
                      {expression.empathyType === "needsGuessing" &&
                        "Needs Guessing"}
                    </Badge>
                  </div>

                  {expression.audioData?.audioBytes &&
                    expression.audioData.mimeType && (
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          Duration:{" "}
                          {(
                            Number(expression.duration) / 1_000_000_000
                          ).toFixed(1)}
                          s
                        </p>
                        <div className="bg-muted/50 rounded-lg p-4">
                          <AudioPlayer
                            audioBytes={expression.audioData.audioBytes}
                            mimeType={expression.audioData.mimeType}
                          />
                        </div>
                      </div>
                    )}
                </CardContent>
              </Card>

              {/* Response Section */}
              {response && (
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <CardTitle>Response from listener</CardTitle>
                      <Badge
                        variant={
                          response.responseType === "presence"
                            ? "secondary"
                            : "default"
                        }
                      >
                        {response.responseType === "presence"
                          ? "Presence"
                          : "Voice"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">
                        Received
                      </p>
                      <p className="font-medium">
                        {formatTimestamp(response.timestamp)}
                      </p>
                    </div>

                    {response.responseType === "presence" ? (
                      <div className="bg-muted/50 rounded-lg p-6 text-center space-y-3">
                        <Heart className="h-12 w-12 mx-auto text-primary" />
                        <div>
                          <p className="font-medium mb-1">
                            Someone is here for you
                          </p>
                          <p className="text-sm text-muted-foreground">
                            A listener acknowledged your expression with their
                            presence
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">
                            Voice Response
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Duration:{" "}
                            {(
                              Number(response.duration) / 1_000_000_000
                            ).toFixed(1)}
                            s
                          </p>
                        </div>

                        {response.audioBytes && response.mimeType && (
                          <div className="bg-muted/50 rounded-lg p-4">
                            <AudioPlayer
                              audioBytes={response.audioBytes}
                              mimeType={response.mimeType}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
