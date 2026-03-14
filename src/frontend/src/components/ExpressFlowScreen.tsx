import { ArrowLeft, Languages, Loader2, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { EmpathyType } from "../backend";
import {
  useGetUserPreferences,
  useSubmitExpression,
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
import { Checkbox } from "./ui/checkbox";

type FlowStep =
  | "selectLanguage"
  | "guidance"
  | "consent"
  | "intro"
  | "recording"
  | "review"
  | "selectEmpathy"
  | "moderation"
  | "done"
  | "whatsNext";

interface ExpressFlowScreenProps {
  userId: string;
  onClose: () => void;
}

const NVC_CARDS = [
  {
    title: "Observe Without Judging",
    body: "Describe what happened factually, without adding evaluation or interpretation. For example: 'When I heard those words...' instead of 'They were so rude...'",
  },
  {
    title: "Name Your Feelings",
    body: "What are you feeling right now? Try to use specific feeling words like hurt, scared, frustrated, or sad. Avoid words that imply blame like 'I feel ignored' — that describes what someone else did, not what you feel.",
  },
  {
    title: "Connect to Your Needs",
    body: "What need is alive in you right now? Common needs include connection, understanding, safety, respect, and autonomy. For example: 'I need to feel heard' or 'I need some space to process this.'",
  },
];

// Language names mapping
const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  zh: "Chinese",
  es: "Spanish",
  hi: "Hindi",
  ar: "Arabic",
  bn: "Bengali",
  pt: "Portuguese",
  ru: "Russian",
  ja: "Japanese",
  pa: "Punjabi",
  de: "German",
  jv: "Javanese",
  ko: "Korean",
  fr: "French",
  te: "Telugu",
  mr: "Marathi",
  tr: "Turkish",
  ta: "Tamil",
  vi: "Vietnamese",
  ur: "Urdu",
  it: "Italian",
  th: "Thai",
  gu: "Gujarati",
  pl: "Polish",
  uk: "Ukrainian",
  ml: "Malayalam",
  kn: "Kannada",
  or: "Odia",
  my: "Burmese",
  fa: "Persian",
  nl: "Dutch",
  sw: "Swahili",
  ro: "Romanian",
  hu: "Hungarian",
  cs: "Czech",
  el: "Greek",
  sv: "Swedish",
  he: "Hebrew",
  da: "Danish",
  fi: "Finnish",
  no: "Norwegian",
  sk: "Slovak",
  bg: "Bulgarian",
  hr: "Croatian",
  lt: "Lithuanian",
  sl: "Slovenian",
  lv: "Latvian",
  et: "Estonian",
  is: "Icelandic",
  ga: "Irish",
  mt: "Maltese",
  sq: "Albanian",
  mk: "Macedonian",
  sr: "Serbian",
  bs: "Bosnian",
  ka: "Georgian",
  hy: "Armenian",
  az: "Azerbaijani",
  kk: "Kazakh",
  uz: "Uzbek",
  mn: "Mongolian",
  ne: "Nepali",
  si: "Sinhala",
  km: "Khmer",
  lo: "Lao",
  am: "Amharic",
  ti: "Tigrinya",
  so: "Somali",
  zu: "Zulu",
  xh: "Xhosa",
  af: "Afrikaans",
  yo: "Yoruba",
  ig: "Igbo",
  ha: "Hausa",
  mg: "Malagasy",
  ms: "Malay",
  tl: "Tagalog",
  id: "Indonesian",
};

export function ExpressFlowScreen({ userId, onClose }: ExpressFlowScreenProps) {
  const [currentStep, setCurrentStep] = useState<FlowStep>("selectLanguage");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");
  const [recordedAudio, setRecordedAudio] = useState<{
    audioBytes: Uint8Array;
    duration: bigint;
    mimeType: string;
  } | null>(null);
  const [selectedEmpathyTypes, setSelectedEmpathyTypes] = useState<string[]>(
    [],
  );

  const submitExpressionMutation = useSubmitExpression();
  const { data: userPreferences, isLoading: preferencesLoading } =
    useGetUserPreferences(userId);

  // Convert bigint to number for maxDuration, default to 120 seconds if not loaded
  const maxDurationSeconds = userPreferences
    ? Number(userPreferences.expressionDuration)
    : 120;

  // Determine if we need to show language selector
  const userLanguages = userPreferences?.languages || ["en"];
  const needsLanguageSelection = userLanguages.length > 1;

  // Auto-select language if only one is available
  if (
    !preferencesLoading &&
    !needsLanguageSelection &&
    !selectedLanguage &&
    currentStep === "selectLanguage"
  ) {
    setSelectedLanguage(userLanguages[0]);
    setCurrentStep("guidance");
  }

  const handleLanguageSelect = (language: string) => {
    setSelectedLanguage(language);
    setCurrentStep("guidance");
  };

  const handleRecordingComplete = (
    audioBytes: Uint8Array,
    duration: bigint,
    mimeType: string,
  ) => {
    setRecordedAudio({ audioBytes, duration, mimeType });
    setCurrentStep("review");
  };

  const handleReRecord = () => {
    setRecordedAudio(null);
    setCurrentStep("intro");
  };

  const handleContinue = () => {
    setCurrentStep("selectEmpathy");
  };

  const handleToggleEmpathyType = (type: string) => {
    setSelectedEmpathyTypes((prev) => {
      if (prev.includes(type)) {
        return prev.filter((t) => t !== type);
      }
      return [...prev, type];
    });
  };

  const handleShareExpression = () => {
    if (
      !recordedAudio ||
      selectedEmpathyTypes.length === 0 ||
      !userId ||
      !selectedLanguage
    )
      return;

    // Use the first selected type as the primary empathyType for backward compatibility
    const primaryEmpathyType = selectedEmpathyTypes[0] as EmpathyType;

    submitExpressionMutation.mutate(
      {
        author: userId,
        audioBytes: recordedAudio.audioBytes,
        duration: recordedAudio.duration,
        empathyType: primaryEmpathyType,
        audioMimeType: recordedAudio.mimeType,
        empathyTypes: selectedEmpathyTypes,
        expressionLanguage: selectedLanguage,
      },
      {
        onSuccess: () => {
          setCurrentStep("moderation");
        },
      },
    );
  };

  const getStepNumber = () => {
    if (needsLanguageSelection) {
      switch (currentStep) {
        case "selectLanguage":
          return "1";
        case "guidance":
          return "2";
        case "consent":
          return "3";
        case "intro":
        case "recording":
          return "4";
        case "review":
          return "5";
        case "selectEmpathy":
          return "6";
        case "moderation":
        case "done":
        case "whatsNext":
          return "7";
        default:
          return "1";
      }
    }
    switch (currentStep) {
      case "guidance":
        return "1";
      case "consent":
        return "2";
      case "intro":
      case "recording":
        return "3";
      case "review":
        return "4";
      case "selectEmpathy":
        return "5";
      case "moderation":
      case "done":
      case "whatsNext":
        return "6";
      default:
        return "1";
    }
  };

  const getTotalSteps = () => (needsLanguageSelection ? 7 : 6);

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
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="outline">
                Step {getStepNumber()} of {getTotalSteps()}
              </Badge>
            </div>
            <h1 className="text-3xl font-bold">Express Yourself</h1>
          </div>

          {currentStep === "selectLanguage" && needsLanguageSelection && (
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Languages className="h-6 w-6 text-primary" />
                    <h2 className="text-xl font-semibold">
                      Select Your Language
                    </h2>
                  </div>
                  <p className="text-muted-foreground">
                    Which language will you be expressing in?
                  </p>
                </div>

                {preferencesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {userLanguages.map((langCode) => (
                      <button
                        type="button"
                        key={langCode}
                        onClick={() => handleLanguageSelect(langCode)}
                        className="w-full text-left p-4 rounded-lg border-2 border-border hover:border-primary/50 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            {LANGUAGE_NAMES[langCode] || langCode}
                          </span>
                          <ArrowLeft className="h-5 w-5 rotate-180 text-muted-foreground" />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {currentStep === "guidance" && (
            <div data-ocid="express_flow.guidance_step">
              <GuidanceCards
                cards={NVC_CARDS}
                onComplete={() => setCurrentStep("consent")}
              />
            </div>
          )}

          {currentStep === "consent" && (
            <div data-ocid="express_flow.consent_step">
              <ConsentGate
                reminderText="This is a space built on mutual respect and care. By continuing, you agree to: use this platform only for sharing and receiving empathy; not use harmful, abusive, or threatening language; not share personal identifying information about yourself or others; respect that every voice here is someone being vulnerable. All expressions and responses may be reviewed by AI moderation."
                onComplete={() => setCurrentStep("intro")}
              />
            </div>
          )}

          {(currentStep === "intro" || currentStep === "recording") && (
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">
                    Record Your Expression
                  </h2>
                  <p className="text-muted-foreground">
                    Take a moment to express what's on your heart. You have up
                    to {maxDurationSeconds === 60 ? "1 minute" : "2 minutes"} to
                    share.
                  </p>
                  {selectedLanguage && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        <Languages className="h-3 w-3 mr-1" />
                        {LANGUAGE_NAMES[selectedLanguage] || selectedLanguage}
                      </Badge>
                    </div>
                  )}
                </div>

                {preferencesLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : (
                  <VoiceRecorder
                    onRecordingComplete={handleRecordingComplete}
                    maxDurationSeconds={maxDurationSeconds}
                    autoStart={true}
                    onCancel={onClose}
                  />
                )}
              </CardContent>
            </Card>
          )}

          {currentStep === "review" && recordedAudio && (
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">
                    Review Your Recording
                  </h2>
                  <p className="text-muted-foreground">
                    Listen to your expression before continuing. You can
                    re-record if needed.
                  </p>
                  {selectedLanguage && (
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">
                        <Languages className="h-3 w-3 mr-1" />
                        {LANGUAGE_NAMES[selectedLanguage] || selectedLanguage}
                      </Badge>
                    </div>
                  )}
                </div>

                <div className="bg-muted/50 rounded-lg p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Your Expression</span>
                    <span className="text-sm text-muted-foreground">
                      {(Number(recordedAudio.duration) / 1_000_000_000).toFixed(
                        1,
                      )}
                      s
                    </span>
                  </div>

                  <AudioPlayer
                    audioBytes={recordedAudio.audioBytes}
                    mimeType={recordedAudio.mimeType}
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={handleReRecord}
                    variant="outline"
                    className="flex-1"
                  >
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Re-record
                  </Button>
                  <Button onClick={handleContinue} className="flex-1">
                    Continue
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {currentStep === "selectEmpathy" && (
            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">
                    What Kind of Empathy Do You Need?
                  </h2>
                  <p className="text-muted-foreground">
                    Select one or more types of responses that would help you
                    most right now.
                  </p>
                </div>

                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleToggleEmpathyType("presence")}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                      selectedEmpathyTypes.includes("presence")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedEmpathyTypes.includes("presence")}
                        onCheckedChange={() =>
                          handleToggleEmpathyType("presence")
                        }
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">Presence</h3>
                        <p className="text-sm text-muted-foreground">
                          I just need someone to acknowledge that they heard me
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleEmpathyType("reflection")}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                      selectedEmpathyTypes.includes("reflection")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedEmpathyTypes.includes("reflection")}
                        onCheckedChange={() =>
                          handleToggleEmpathyType("reflection")
                        }
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">Reflection</h3>
                        <p className="text-sm text-muted-foreground">
                          I want someone to reflect back what they heard
                        </p>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleEmpathyType("needsGuessing")}
                    className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                      selectedEmpathyTypes.includes("needsGuessing")
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox
                        checked={selectedEmpathyTypes.includes("needsGuessing")}
                        onCheckedChange={() =>
                          handleToggleEmpathyType("needsGuessing")
                        }
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <h3 className="font-semibold mb-1">Needs Guessing</h3>
                        <p className="text-sm text-muted-foreground">
                          I want someone to guess what needs might be behind my
                          feelings
                        </p>
                      </div>
                    </div>
                  </button>
                </div>

                <Button
                  onClick={handleShareExpression}
                  disabled={
                    submitExpressionMutation.isPending ||
                    selectedEmpathyTypes.length === 0
                  }
                  className="w-full"
                  size="lg"
                >
                  {submitExpressionMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Sharing...
                    </>
                  ) : (
                    "Share Expression"
                  )}
                </Button>

                {selectedEmpathyTypes.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center">
                    Please select at least one empathy type to continue
                  </p>
                )}

                {submitExpressionMutation.isError && (
                  <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                    <p className="text-sm text-destructive">
                      Error:{" "}
                      {submitExpressionMutation.error?.message ||
                        "Failed to submit expression"}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {currentStep === "moderation" && (
            <ModerationCheck
              message="Reviewing your expression..."
              onComplete={() => setCurrentStep("done")}
            />
          )}

          {currentStep === "done" && (
            <DoneScreen
              message="Your voice has been shared. Someone, somewhere in the world, will hear you."
              onContinue={() => setCurrentStep("whatsNext")}
            />
          )}

          {currentStep === "whatsNext" && (
            <WhatsNextScreen
              onGoHome={onClose}
              onExpress={() => {
                setCurrentStep(
                  needsLanguageSelection ? "selectLanguage" : "guidance",
                );
                setRecordedAudio(null);
                setSelectedEmpathyTypes([]);
                setSelectedLanguage("");
              }}
              onListen={() => {
                onClose();
                window.dispatchEvent(new Event("open-listen"));
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
