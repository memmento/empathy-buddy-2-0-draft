import {
  ArrowLeft,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  checkRecordingSupport,
  createSafariCompatibleRecorder,
  getRecorderMimeType,
} from "../lib/recording";
import { AudioPlayer } from "./AudioPlayer";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";

interface VoiceRecorderProps {
  onRecordingComplete: (
    audioBytes: Uint8Array,
    duration: bigint,
    mimeType: string,
  ) => void;
  maxDurationSeconds: number;
  autoStart?: boolean;
  onCancel?: () => void;
}

type RecorderState = "idle" | "recording" | "paused" | "preview" | "error";

export function VoiceRecorder({
  onRecordingComplete,
  maxDurationSeconds,
  autoStart = false,
  onCancel,
}: VoiceRecorderProps) {
  const [state, setState] = useState<RecorderState>("idle");
  const [recordingTime, setRecordingTime] = useState(0);
  const [pauseSupported, setPauseSupported] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState<{
    audioBytes: Uint8Array;
    duration: bigint;
    mimeType: string;
  } | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const elapsedTimeRef = useRef<number>(0);
  const intervalStartRef = useRef<number>(0);
  const recordingMimeTypeRef = useRef<string>("");

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (
        mediaRecorderRef.current &&
        (mediaRecorderRef.current.state === "recording" ||
          mediaRecorderRef.current.state === "paused")
      ) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  // Auto-start on mount if autoStart prop is true
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional mount-only effect
  useEffect(() => {
    if (autoStart) {
      startRecording();
    }
  }, []);

  const startTimer = () => {
    intervalStartRef.current = Date.now();
    timerRef.current = window.setInterval(() => {
      const elapsed =
        elapsedTimeRef.current +
        Math.floor((Date.now() - intervalStartRef.current) / 1000);
      setRecordingTime(elapsed);

      if (elapsed >= maxDurationSeconds) {
        stopRecording();
      }
    }, 100);
  };

  const pauseTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    elapsedTimeRef.current += Math.floor(
      (Date.now() - intervalStartRef.current) / 1000,
    );
  };

  const stopTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    elapsedTimeRef.current = 0;
  };

  const startRecording = async () => {
    try {
      setErrorMessage("");

      // Check if recording is supported before attempting
      checkRecordingSupport();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      // Create Safari-compatible MediaRecorder
      const mediaRecorder = createSafariCompatibleRecorder(stream);
      recordingMimeTypeRef.current = getRecorderMimeType(mediaRecorder);

      // Detect pause/resume support
      const supportsPause = typeof mediaRecorder.pause === "function";
      setPauseSupported(supportsPause);

      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const mimeType = recordingMimeTypeRef.current;
        const audioBlob = new Blob(audioChunksRef.current, { type: mimeType });
        const arrayBuffer = await audioBlob.arrayBuffer();
        const audioBytes = new Uint8Array(arrayBuffer);
        const duration = BigInt(
          Math.floor(elapsedTimeRef.current * 1_000_000_000),
        );

        for (const track of stream.getTracks()) {
          track.stop();
        }
        stopTimer();

        if (autoStart) {
          // Express flow: skip preview, fire callback immediately
          onRecordingComplete(audioBytes, duration, mimeType);
        } else {
          // Listen flow: show preview/review step
          setRecordedAudio({ audioBytes, duration, mimeType });
          setState("preview");
        }
      };

      elapsedTimeRef.current = 0;
      setRecordingTime(0);
      mediaRecorder.start();
      setState("recording");
      startTimer();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      const message =
        error instanceof Error
          ? error.message
          : "Could not access microphone. Please check permissions.";
      setErrorMessage(message);
      setState("error");
    }
  };

  const stopRecording = () => {
    const mr = mediaRecorderRef.current;
    if (mr && (mr.state === "recording" || mr.state === "paused")) {
      mr.stop();
    }
  };

  const pauseRecording = () => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state === "recording") {
      mr.requestData(); // flush current segment
      mr.pause();
      pauseTimer();
      setState("paused");
    }
  };

  const resumeRecording = () => {
    const mr = mediaRecorderRef.current;
    if (mr && mr.state === "paused") {
      mr.resume();
      setState("recording");
      startTimer();
    }
  };

  const handleReRecord = () => {
    setRecordedAudio(null);
    setState("idle");
    setRecordingTime(0);
    setErrorMessage("");
  };

  const handleSend = () => {
    if (!recordedAudio) return;

    setIsSending(true);
    onRecordingComplete(
      recordedAudio.audioBytes,
      recordedAudio.duration,
      recordedAudio.mimeType,
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  // ─── autoStart (Express) visual style ────────────────────────────────────────
  if (autoStart) {
    // Error state for autoStart mode
    if (state === "error") {
      return (
        <Card>
          <CardContent className="pt-8 pb-8 space-y-6">
            <div
              className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
              data-ocid="voice_recorder.error_state"
            >
              <p className="text-sm text-destructive">{errorMessage}</p>
            </div>
            {onCancel && (
              <div className="flex justify-center">
                <Button
                  onClick={onCancel}
                  variant="outline"
                  data-ocid="voice_recorder.cancel_button"
                >
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Go Back
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      );
    }

    // Recording / paused state for autoStart mode — bold centered mic animation
    return (
      <Card>
        <CardContent className="pt-12 pb-12 space-y-8">
          <div className="text-center space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                <div
                  className={`absolute inset-0 rounded-full ${
                    state === "paused"
                      ? "bg-yellow-500/20"
                      : "bg-destructive/20 animate-ping"
                  }`}
                />
                <div
                  className={`relative rounded-full p-6 ${
                    state === "paused" ? "bg-yellow-500" : "bg-destructive"
                  }`}
                >
                  <Mic className="h-12 w-12 text-white" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p
                className="text-sm text-muted-foreground"
                data-ocid="voice_recorder.recording_state"
              >
                {state === "paused" ? "Paused" : "Recording in progress"}
              </p>
              <div className="flex justify-center gap-8 text-2xl font-mono font-semibold">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Elapsed
                  </div>
                  <div>{formatTime(recordingTime)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">
                    Remaining
                  </div>
                  <div>{formatTime(maxDurationSeconds - recordingTime)}</div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`flex justify-center ${pauseSupported ? "gap-3" : ""}`}
          >
            {pauseSupported &&
              (state === "paused" ? (
                <Button
                  onClick={resumeRecording}
                  variant="outline"
                  size="lg"
                  className="px-6"
                  data-ocid="voice_recorder.resume_button"
                >
                  <Play className="mr-2 h-5 w-5" />
                  Resume
                </Button>
              ) : (
                <Button
                  onClick={pauseRecording}
                  variant="outline"
                  size="lg"
                  className="px-6"
                  data-ocid="voice_recorder.pause_button"
                >
                  <Pause className="mr-2 h-5 w-5" />
                  Pause
                </Button>
              ))}
            <Button
              onClick={stopRecording}
              variant="destructive"
              size="lg"
              className="px-8"
              data-ocid="voice_recorder.stop_button"
            >
              <Square className="mr-2 h-5 w-5" />
              Stop Recording
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  // ─── Non-autoStart (Listen) visual style ─────────────────────────────────────
  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        {state === "idle" && (
          <>
            <div className="text-center space-y-2">
              <p className="text-sm font-medium">Record Your Voice Response</p>
              <p className="text-xs text-muted-foreground">
                Maximum duration: {maxDurationSeconds} seconds
              </p>
            </div>
            <Button
              onClick={startRecording}
              className="w-full"
              size="lg"
              data-ocid="voice_recorder.primary_button"
            >
              <Mic className="mr-2 h-5 w-5" />
              Start Recording
            </Button>
            {onCancel && (
              <Button
                onClick={onCancel}
                variant="ghost"
                className="w-full"
                data-ocid="voice_recorder.cancel_button"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            )}
          </>
        )}

        {(state === "recording" || state === "paused") && (
          <>
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center gap-2">
                {state === "paused" ? (
                  <div className="h-3 w-3 rounded-full bg-yellow-500" />
                ) : (
                  <div className="h-3 w-3 rounded-full bg-destructive animate-pulse" />
                )}
                <p
                  className="text-sm font-medium"
                  data-ocid="voice_recorder.recording_state"
                >
                  {state === "paused" ? "Paused" : "Recording..."}
                </p>
              </div>
              <p className="text-2xl font-mono font-bold">
                {formatTime(recordingTime)}
              </p>
              <p className="text-xs text-muted-foreground">
                {formatTime(maxDurationSeconds - recordingTime)} remaining
              </p>
            </div>
            <div className={pauseSupported ? "flex gap-3" : ""}>
              {pauseSupported &&
                (state === "paused" ? (
                  <Button
                    onClick={resumeRecording}
                    variant="outline"
                    className="flex-1"
                    size="lg"
                    data-ocid="voice_recorder.resume_button"
                  >
                    <Play className="mr-2 h-5 w-5" />
                    Resume
                  </Button>
                ) : (
                  <Button
                    onClick={pauseRecording}
                    variant="outline"
                    className="flex-1"
                    size="lg"
                    data-ocid="voice_recorder.pause_button"
                  >
                    <Pause className="mr-2 h-5 w-5" />
                    Pause
                  </Button>
                ))}
              <Button
                onClick={stopRecording}
                variant="destructive"
                className={pauseSupported ? "flex-1" : "w-full"}
                size="lg"
                data-ocid="voice_recorder.stop_button"
              >
                <Square className="mr-2 h-5 w-5" />
                Stop
              </Button>
            </div>
          </>
        )}

        {state === "preview" && recordedAudio && (
          <>
            <div className="space-y-4">
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">Review Your Response</p>
                <p className="text-xs text-muted-foreground">
                  Listen before sending
                </p>
              </div>

              <div className="bg-muted/50 rounded-lg p-4">
                <AudioPlayer
                  audioBytes={recordedAudio.audioBytes}
                  mimeType={recordedAudio.mimeType}
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleReRecord}
                variant="outline"
                className="flex-1"
                disabled={isSending}
                data-ocid="voice_recorder.secondary_button"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Re-record
              </Button>
              <Button
                onClick={handleSend}
                className="flex-1"
                disabled={isSending}
                data-ocid="voice_recorder.submit_button"
              >
                {isSending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Send
                  </>
                )}
              </Button>
            </div>
          </>
        )}

        {state === "error" && (
          <>
            <div
              className="bg-destructive/10 border border-destructive/20 rounded-lg p-4"
              data-ocid="voice_recorder.error_state"
            >
              <p className="text-sm text-destructive">{errorMessage}</p>
            </div>
            <Button
              onClick={handleReRecord}
              variant="outline"
              className="w-full"
              data-ocid="voice_recorder.secondary_button"
            >
              Try Again
            </Button>
            {onCancel && (
              <Button
                onClick={onCancel}
                variant="ghost"
                className="w-full"
                data-ocid="voice_recorder.cancel_button"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Cancel
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
