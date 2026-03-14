import { Loader2 } from "lucide-react";
import { useEffect } from "react";

interface ModerationCheckProps {
  message: string;
  onComplete: () => void;
  // Future props for real backend moderation — not yet used
  audioData?: Blob;
  onFail?: () => void;
}

export function ModerationCheck({ message, onComplete }: ModerationCheckProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 2000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      data-ocid="moderation_check.panel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background"
      style={{ animation: "moderationFadeIn 0.4s ease-out both" }}
    >
      <div
        data-ocid="moderation_check.loading_state"
        className="flex flex-col items-center gap-5 px-8 text-center"
      >
        <Loader2
          className="h-12 w-12 text-primary animate-spin"
          strokeWidth={1.5}
        />
        <p className="text-base text-muted-foreground max-w-xs leading-relaxed">
          {message}
        </p>
      </div>

      <style>{`
        @keyframes moderationFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
