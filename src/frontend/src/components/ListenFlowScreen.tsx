import { ArrowLeft, Ear, Heart, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type { ExpressionDTO } from "../backend";
import {
  useClaimJob,
  useGetExpression,
  useGetUserPreferences,
  useSubmitPresenceResponse,
  useSubmitVoiceResponse,
} from "../hooks/useQueries";
import { AudioPlayer } from "./AudioPlayer";
import { ConsentGate } from "./ConsentGate";
import { DoneScreen } from "./DoneScreen";
import { GuidanceCards } from "./GuidanceCards";
import { ModerationCheck } from "./ModerationCheck";
import { VoiceRecorder } from "./VoiceRecorder";
import { WhatsNextScreen } from "./WhatsNextScreen";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface ListenFlowScreenProps {
  userId: string;
  onClose: () => void;
}

type FlowStep =
  | "guidance"
  | "listening"
  | "consent"
  | "responding"
  | "moderation"
  | "done"
  | "whatsNext";

// Language code to full name lookup map
const languageCodeToName: Record<string, string> = {
  en: "English",
  hu: "Hungarian",
  es: "Spanish",
  fr: "French",
  de: "German",
  nl: "Dutch",
  pt: "Portuguese",
  ar: "Arabic",
  zh: "Chinese",
  hi: "Hindi",
  ja: "Japanese",
  ko: "Korean",
  ru: "Russian",
  it: "Italian",
  pl: "Polish",
  tr: "Turkish",
  sv: "Swedish",
  da: "Danish",
  fi: "Finnish",
  no: "Norwegian",
  cs: "Czech",
  ro: "Romanian",
  el: "Greek",
  he: "Hebrew",
  th: "Thai",
  vi: "Vietnamese",
  id: "Indonesian",
  ms: "Malay",
  uk: "Ukrainian",
  hr: "Croatian",
  sr: "Serbian",
  sk: "Slovak",
  bg: "Bulgarian",
  lt: "Lithuanian",
  lv: "Latvian",
  et: "Estonian",
  sl: "Slovenian",
  sw: "Swahili",
  am: "Amharic",
  bn: "Bengali",
  ur: "Urdu",
  fa: "Persian",
  ta: "Tamil",
  te: "Telugu",
  mr: "Marathi",
  gu: "Gujarati",
  kn: "Kannada",
  ml: "Malayalam",
};

const CONSENT_REMINDER_TEXT =
  "This is a space built on mutual respect and care. By continuing, you agree to: use this platform only for sharing and receiving empathy; not use harmful, abusive, or threatening language; not share personal identifying information about yourself or others; respect that every voice here is someone being vulnerable. All expressions and responses may be reviewed by AI moderation.";

const LISTENING_GUIDANCE_CARDS = [
  {
    title: "What is Empathic Listening?",
    body: "Listening without fixing, advising, or judging. Just being present with what someone is sharing.",
  },
  {
    title: "What You're About to Hear",
    body: "Someone has shared their feelings and needs. They chose to be vulnerable — your listening is a gift. You won't know who they are or where they are.",
  },
  {
    title: "How to Respond",
    body: "After listening, you'll choose how to respond. There's no wrong way — presence alone is powerful.",
  },
];

const STEP_LABELS: Record<FlowStep, number> = {
  guidance: 1,
  listening: 2,
  consent: 3,
  responding: 4,
  moderation: 5,
  done: 5,
  whatsNext: 5,
};

const getEmpathyTypeLabel = (empathyType: string) => {
  switch (empathyType) {
    case "presence":
      return "Presence";
    case "reflection":
      return "Reflection";
    case "needsGuessing":
      return "Needs Guessing";
    default:
      return empathyType;
  }
};

// Get available empathy types from expression (prioritize empathyTypes array, fallback to single empathyType)
const getAvailableEmpathyTypes = (expression: ExpressionDTO): string[] => {
  if (expression.empathyTypes && expression.empathyTypes.length > 0) {
    return expression.empathyTypes;
  }
  // Fallback to single empathyType for backward compatibility
  return [expression.empathyType];
};

// Get language display name with backward compatibility
const getLanguageDisplay = (expression: ExpressionDTO): string => {
  // Check if expressionLanguage exists in the DTO
  const expressionLanguage = (expression as any).expressionLanguage;

  // If no expressionLanguage field or it's empty, default to "English"
  if (!expressionLanguage || expressionLanguage === "") {
    return "English";
  }

  // Look up the full language name from the code
  const languageName = languageCodeToName[expressionLanguage];

  // If not found in lookup map, fall back to "English"
  return languageName || "English";
};

const formatTimestamp = (timestamp: bigint) => {
  const date = new Date(Number(timestamp) / 1_000_000);
  return date.toLocaleString();
};

const formatDuration = (duration: bigint) => {
  const seconds = Number(duration) / 1_000_000_000;
  return `${seconds.toFixed(1)}s`;
};

export function ListenFlowScreen({ userId, onClose }: ListenFlowScreenProps) {
  const claimJobMutation = useClaimJob();
  const submitPresenceMutation = useSubmitPresenceResponse();
  const submitVoiceMutation = useSubmitVoiceResponse();

  const [currentStep, setCurrentStep] = useState<FlowStep>("guidance");
  const [claimedExpression, setClaimedExpression] =
    useState<ExpressionDTO | null>(null);
  const [audioPlaybackComplete, setAudioPlaybackComplete] = useState(false);
  const [selectedEmpathyType, setSelectedEmpathyType] = useState<string | null>(
    null,
  );

  // Fetch user preferences to get the expression duration limit
  const { data: userPreferences } = useGetUserPreferences(userId);

  // Convert bigint to number for maxDuration, default to 120 seconds if not loaded
  const maxDurationSeconds = userPreferences
    ? Number(userPreferences.expressionDuration)
    : 120;

  // Fetch full expression details with audio when claimed
  const { data: claimedExpressionWithAudio } = useGetExpression(
    claimedExpression?.id || "",
  );

  // Reset audio playback gate and selected type when a new expression is claimed
  useEffect(() => {
    if (claimedExpression) {
      setAudioPlaybackComplete(false);
      setSelectedEmpathyType(null);
    }
  }, [claimedExpression]);

  const handleGuidanceComplete = () => {
    if (!userId) return;

    setClaimedExpression(null);
    setAudioPlaybackComplete(false);
    setSelectedEmpathyType(null);

    claimJobMutation.mutate(
      { listenerId: userId },
      {
        onSuccess: (result) => {
          if (result.__kind__ === "success") {
            setClaimedExpression(result.success);
            setCurrentStep("listening");
          } else if (result.__kind__ === "comeBackLater") {
            // No expressions available — go back to home
            onClose();
          }
        },
        onError: () => {
          onClose();
        },
      },
    );

    // Optimistically move to listening; we show a loading skeleton until claimedExpression arrives
    setCurrentStep("listening");
  };

  const handlePresenceResponse = () => {
    if (!userId || !claimedExpression) return;

    submitPresenceMutation.mutate(
      {
        expressionId: claimedExpression.id,
        responderId: userId,
      },
      {
        onSuccess: () => {
          setCurrentStep("moderation");
        },
      },
    );
  };

  const handleVoiceResponse = (
    audioBytes: Uint8Array,
    duration: bigint,
    mimeType: string,
  ) => {
    if (!userId || !claimedExpression) return;

    submitVoiceMutation.mutate(
      {
        expressionId: claimedExpression.id,
        responderId: userId,
        audioBytes,
        duration,
        audioMimeType: mimeType,
      },
      {
        onSuccess: () => {
          setCurrentStep("moderation");
        },
      },
    );
  };

  const handleAudioEnded = () => {
    setAudioPlaybackComplete(true);
  };

  const availableTypes = claimedExpression
    ? getAvailableEmpathyTypes(claimedExpression)
    : [];
  const hasMultipleTypes = availableTypes.length > 1;

  const stepNumber = STEP_LABELS[currentStep];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="mb-4"
              data-ocid="listen_flow.close_button"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">Step {stepNumber} of 5</Badge>
            </div>
            <h1 className="text-3xl font-bold">Listen to Someone</h1>
          </div>

          {/* ── GUIDANCE ── */}
          {currentStep === "guidance" && (
            <div data-ocid="listen_flow.guidance_step">
              <GuidanceCards
                cards={LISTENING_GUIDANCE_CARDS}
                onComplete={handleGuidanceComplete}
              />
            </div>
          )}

          {/* ── LISTENING ── */}
          {currentStep === "listening" && (
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Loading state while job is being claimed */}
                {claimJobMutation.isPending && !claimedExpression && (
                  <div
                    className="flex flex-col items-center justify-center gap-3 py-8"
                    data-ocid="listen_flow.loading_state"
                  >
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                      Finding expression...
                    </p>
                  </div>
                )}

                {claimedExpression && (
                  <div className="bg-muted/50 border border-border rounded-lg p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">Expression Details</h3>
                      <div className="flex gap-2 flex-wrap justify-end">
                        {availableTypes.map((type) => (
                          <Badge key={type} variant="secondary">
                            {getEmpathyTypeLabel(type)}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {hasMultipleTypes && (
                      <div className="bg-primary/10 border border-primary/20 rounded-lg p-3">
                        <p className="text-sm font-medium">
                          This person is open to:{" "}
                          {availableTypes.map(getEmpathyTypeLabel).join(", ")}
                        </p>
                      </div>
                    )}

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Language:</span>
                        <Badge variant="outline" className="font-medium">
                          {getLanguageDisplay(claimedExpression)}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Duration:</span>
                        <span className="font-medium">
                          {formatDuration(claimedExpression.duration)}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Created:</span>
                        <span className="font-medium">
                          {formatTimestamp(claimedExpression.created)}
                        </span>
                      </div>
                    </div>

                    {claimedExpressionWithAudio?.audioData && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">
                          Listen to the expression:
                        </p>
                        <div className="bg-background rounded-lg p-4">
                          <AudioPlayer
                            audioBytes={
                              claimedExpressionWithAudio.audioData.audioBytes
                            }
                            mimeType={
                              claimedExpressionWithAudio.audioData.mimeType
                            }
                            onEnded={handleAudioEnded}
                          />
                        </div>
                        {!audioPlaybackComplete && (
                          <p className="text-xs text-muted-foreground italic">
                            Please listen to the full expression before
                            responding
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Ready to Respond button — appears after audio finishes */}
                {claimedExpression && audioPlaybackComplete && (
                  <Button
                    onClick={() => setCurrentStep("consent")}
                    className="w-full"
                    size="lg"
                    data-ocid="listen_flow.ready_to_respond_button"
                  >
                    Ready to Respond
                  </Button>
                )}

                {/* Waiting for audio playback message */}
                {claimedExpression && !audioPlaybackComplete && (
                  <div className="bg-muted/50 border border-border rounded-lg p-4">
                    <p className="text-sm text-muted-foreground text-center">
                      Response options will be available after listening to the
                      full expression
                    </p>
                  </div>
                )}

                {claimJobMutation.isError && (
                  <div
                    className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
                    data-ocid="listen_flow.error_state"
                  >
                    <p className="text-sm text-destructive">
                      Error claiming expression:{" "}
                      {claimJobMutation.error?.message}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ── CONSENT ── */}
          {currentStep === "consent" && (
            <div data-ocid="listen_flow.consent_step">
              <ConsentGate
                reminderText={CONSENT_REMINDER_TEXT}
                onComplete={() => setCurrentStep("responding")}
              />
            </div>
          )}

          {/* ── RESPONDING ── */}
          {currentStep === "responding" && claimedExpression && (
            <Card>
              <CardContent className="pt-6 space-y-4">
                {/* Empathy type selection (only show if multiple types and no type selected yet) */}
                {!selectedEmpathyType && hasMultipleTypes && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">
                      Choose how you'd like to respond:
                    </p>
                    <div className="grid gap-2">
                      {availableTypes.map((type) => (
                        <Button
                          key={type}
                          onClick={() => setSelectedEmpathyType(type)}
                          variant="outline"
                          className="w-full justify-start"
                          size="lg"
                        >
                          {getEmpathyTypeLabel(type)}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Response UI (show when type is selected or only one type available) */}
                {(selectedEmpathyType || !hasMultipleTypes) && (
                  <div className="space-y-3">
                    <p className="text-sm font-medium">
                      {hasMultipleTypes && selectedEmpathyType && (
                        <span className="text-muted-foreground">
                          Responding with{" "}
                          {getEmpathyTypeLabel(selectedEmpathyType)}
                        </span>
                      )}
                      {!hasMultipleTypes && "Choose your response:"}
                    </p>

                    {(selectedEmpathyType === "presence" ||
                      (!hasMultipleTypes &&
                        availableTypes.includes("presence"))) && (
                      <Button
                        onClick={handlePresenceResponse}
                        disabled={submitPresenceMutation.isPending}
                        variant="outline"
                        className="w-full"
                        size="lg"
                        data-ocid="listen_flow.primary_button"
                      >
                        {submitPresenceMutation.isPending ? (
                          <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            Sending presence...
                          </>
                        ) : (
                          <>
                            <Heart className="mr-2 h-5 w-5" />
                            Send Presence
                          </>
                        )}
                      </Button>
                    )}

                    {(selectedEmpathyType === "reflection" ||
                      selectedEmpathyType === "needsGuessing" ||
                      (!hasMultipleTypes &&
                        (availableTypes.includes("reflection") ||
                          availableTypes.includes("needsGuessing")))) && (
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">
                          Record a voice response:
                        </p>
                        <VoiceRecorder
                          onRecordingComplete={handleVoiceResponse}
                          maxDurationSeconds={maxDurationSeconds}
                        />
                      </div>
                    )}

                    {hasMultipleTypes && selectedEmpathyType && (
                      <Button
                        onClick={() => setSelectedEmpathyType(null)}
                        variant="ghost"
                        size="sm"
                        className="w-full"
                      >
                        Choose a different response type
                      </Button>
                    )}
                  </div>
                )}

                {(submitPresenceMutation.isError ||
                  submitVoiceMutation.isError) && (
                  <div
                    className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
                    data-ocid="listen_flow.error_state"
                  >
                    <p className="text-sm text-destructive">
                      Error submitting response:{" "}
                      {submitPresenceMutation.error?.message ||
                        submitVoiceMutation.error?.message}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* ── MODERATION ── */}
          {currentStep === "moderation" && (
            <ModerationCheck
              message="Reviewing your response..."
              onComplete={() => setCurrentStep("done")}
            />
          )}

          {/* ── DONE ── */}
          {currentStep === "done" && (
            <DoneScreen
              message="Thank you for being there. Your presence makes a difference."
              onContinue={() => setCurrentStep("whatsNext")}
            />
          )}

          {/* ── WHATS NEXT ── */}
          {currentStep === "whatsNext" && (
            <WhatsNextScreen
              onGoHome={onClose}
              onExpress={() => {
                onClose();
                window.dispatchEvent(new Event("open-express"));
              }}
              onListen={() => {
                setCurrentStep("guidance");
                setClaimedExpression(null);
                setAudioPlaybackComplete(false);
                setSelectedEmpathyType(null);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
