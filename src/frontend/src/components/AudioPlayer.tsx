import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";

interface AudioPlayerProps {
  audioBytes: Uint8Array;
  mimeType: string;
  className?: string;
  onEnded?: () => void;
}

export function AudioPlayer({
  audioBytes,
  mimeType,
  className = "",
  onEnded,
}: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [error, setError] = useState<string>("");

  // Create blob URL from audio bytes
  useEffect(() => {
    try {
      // Create a new Uint8Array to ensure proper type compatibility
      const safeBytes = new Uint8Array(audioBytes);
      const blob = new Blob([safeBytes], { type: mimeType });
      const url = URL.createObjectURL(blob);
      setBlobUrl(url);
      setError("");

      // Cleanup: revoke blob URL when component unmounts or props change
      return () => {
        URL.revokeObjectURL(url);
      };
    } catch (err) {
      console.error("Error creating audio blob:", err);
      setError("Unable to load audio");
    }
  }, [audioBytes, mimeType]);

  // Setup audio element when blob URL is ready
  useEffect(() => {
    if (!blobUrl) return;

    const audio = new Audio(blobUrl);
    audioRef.current = audio;

    const handleLoadedMetadata = () => {
      setDuration(audio.duration);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (onEnded) {
        onEnded();
      }
    };

    const handleError = () => {
      setError("Error playing audio");
      setIsPlaying(false);
    };

    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
      audio.pause();
    };
  }, [blobUrl, onEnded]);

  const togglePlayPause = () => {
    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch((err) => {
        console.error("Error playing audio:", err);
        setError("Unable to play audio");
      });
      setIsPlaying(true);
    }
  };

  const formatTime = (time: number) => {
    if (Number.isNaN(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const progressValue = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (error) {
    return (
      <div
        className={`bg-destructive/10 border border-destructive/20 rounded-lg p-4 ${className}`}
      >
        <p className="text-sm text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Button
        onClick={togglePlayPause}
        disabled={!blobUrl}
        size="icon"
        variant="outline"
      >
        {isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4" />
        )}
      </Button>
      <div className="flex-1 space-y-1">
        <Progress value={progressValue} className="h-2" />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}
