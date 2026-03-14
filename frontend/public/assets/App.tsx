import { useState, useEffect } from 'react';
import { useAnonymousUserId } from './hooks/useAnonymousUserId';
import { useClaimJob, useSubmitPresenceResponse, useSubmitVoiceResponse, useGetExpression, useGetUnreadCount } from './hooks/useQueries';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { Loader2, Ear, Check, Heart, Mic, Bell } from 'lucide-react';
import { VoiceRecorder } from './components/VoiceRecorder';
import { ResponseViewerScreen } from './components/ResponseViewerScreen';
import { MyExpressionsPanel } from './components/MyExpressionsPanel';
import { ResponsesIGavePanel } from './components/ResponsesIGavePanel';
import { ExpressFlowScreen } from './components/ExpressFlowScreen';
import { AudioPlayer } from './components/AudioPlayer';
import { InternetIdentitySignInControl } from './components/InternetIdentitySignInControl';
import { NotificationsScreen } from './components/NotificationsScreen';
import type { ExpressionDTO } from './backend';

type AppScreen = 'main' | 'viewResponse' | 'express' | 'notifications';
type ArchiveView = 'myExpressions' | 'responsesIGave';

function App() {
  const userId = useAnonymousUserId();
  const claimJobMutation = useClaimJob();
  const submitPresenceMutation = useSubmitPresenceResponse();
  const submitVoiceMutation = useSubmitVoiceResponse();
  const { data: unreadCount } = useGetUnreadCount(userId);

  const [claimedExpression, setClaimedExpression] = useState<ExpressionDTO | null>(null);
  const [showComeBackLater, setShowComeBackLater] = useState(false);
  const [responseSubmitted, setResponseSubmitted] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('main');
  const [selectedExpressionId, setSelectedExpressionId] = useState<string>('');
  const [archiveView, setArchiveView] = useState<ArchiveView>('myExpressions');
  const [audioPlaybackComplete, setAudioPlaybackComplete] = useState(false);

  // Fetch full expression details with audio when claimed
  const { data: claimedExpressionWithAudio } = useGetExpression(claimedExpression?.id || '');

  const unreadCountNumber = unreadCount ? Number(unreadCount) : 0;

  // Reset audio playback gate when a new expression is claimed
  useEffect(() => {
    if (claimedExpression) {
      setAudioPlaybackComplete(false);
    }
  }, [claimedExpression?.id]);

  const handleListen = () => {
    if (!userId) return;

    setShowComeBackLater(false);
    setClaimedExpression(null);
    setResponseSubmitted(false);
    setAudioPlaybackComplete(false);

    claimJobMutation.mutate(
      { listenerId: userId },
      {
        onSuccess: (result) => {
          if (result.__kind__ === 'success') {
            setClaimedExpression(result.success);
          } else if (result.__kind__ === 'comeBackLater') {
            setShowComeBackLater(true);
          }
        },
      }
    );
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
          setResponseSubmitted(true);
        },
      }
    );
  };

  const handleVoiceResponse = (audioBytes: Uint8Array, duration: bigint, mimeType: string) => {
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
          setResponseSubmitted(true);
        },
      }
    );
  };

  const handleViewResponse = (expressionId: string) => {
    setSelectedExpressionId(expressionId);
    setCurrentScreen('viewResponse');
  };

  const handleCloseResponseViewer = () => {
    setCurrentScreen('main');
    setSelectedExpressionId('');
  };

  const handleOpenExpress = () => {
    setCurrentScreen('express');
  };

  const handleCloseExpress = () => {
    setCurrentScreen('main');
  };

  const handleOpenNotifications = () => {
    setCurrentScreen('notifications');
  };

  const handleCloseNotifications = () => {
    setCurrentScreen('main');
  };

  const handleAudioEnded = () => {
    setAudioPlaybackComplete(true);
  };

  const formatTimestamp = (timestamp: bigint) => {
    const date = new Date(Number(timestamp) / 1_000_000);
    return date.toLocaleString();
  };

  const formatDuration = (duration: bigint) => {
    const seconds = Number(duration) / 1_000_000_000;
    return `${seconds.toFixed(1)}s`;
  };

  const getEmpathyTypeLabel = (empathyType: ExpressionDTO['empathyType']) => {
    switch (empathyType) {
      case 'presence':
        return 'Presence';
      case 'reflection':
        return 'Reflection';
      case 'needsGuessing':
        return 'Needs Guessing';
      default:
        return empathyType;
    }
  };

  if (currentScreen === 'notifications' && userId) {
    return (
      <NotificationsScreen
        userId={userId}
        onClose={handleCloseNotifications}
      />
    );
  }

  if (currentScreen === 'viewResponse' && selectedExpressionId) {
    return (
      <ResponseViewerScreen
        expressionId={selectedExpressionId}
        userId={userId}
        onClose={handleCloseResponseViewer}
      />
    );
  }

  if (currentScreen === 'express') {
    return (
      <ExpressFlowScreen
        userId={userId}
        onClose={handleCloseExpress}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="container mx-auto px-4 py-8">
        <header className="mb-12 text-center relative">
          {userId && (
            <div className="absolute top-0 right-0">
              <Button
                onClick={handleOpenNotifications}
                variant="ghost"
                size="icon"
                className="relative"
              >
                <Bell className="h-5 w-5" />
                {unreadCountNumber > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full h-5 w-5 flex items-center justify-center">
                    {unreadCountNumber}
                  </span>
                )}
              </Button>
            </div>
          )}
          <h1 className="text-4xl font-bold tracking-tight mb-3">Empathy Buddy</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            A voice-only space for anonymous empathy. Express how you feel or listen to someone who needs to be heard.
          </p>
        </header>

        <main className="max-w-4xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Anonymous ID</CardTitle>
              <CardDescription>This ID is stored locally and identifies you across sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted/50 rounded-md p-4">
                <p className="font-mono text-sm break-all">{userId || 'Loading...'}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Express Yourself</CardTitle>
              <CardDescription>
                Share what's on your heart through voice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleOpenExpress}
                disabled={!userId}
                className="w-full"
                size="lg"
              >
                <Mic className="mr-2 h-5 w-5" />
                Express
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Listen to Someone</CardTitle>
              <CardDescription>
                Claim the oldest expression waiting for a listener and provide empathy
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!claimedExpression && !responseSubmitted && (
                <Button
                  onClick={handleListen}
                  disabled={!userId || claimJobMutation.isPending}
                  className="w-full"
                  size="lg"
                >
                  {claimJobMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Finding expression...
                    </>
                  ) : (
                    <>
                      <Ear className="mr-2 h-5 w-5" />
                      Listen
                    </>
                  )}
                </Button>
              )}

              {showComeBackLater && (
                <div className="bg-muted/50 border border-border rounded-lg p-6 text-center">
                  <p className="text-muted-foreground">
                    No expressions are available right now — please come back later.
                  </p>
                </div>
              )}

              {claimedExpression && !responseSubmitted && (
                <div className="space-y-4">
                  <div className="bg-card border border-border rounded-lg p-6 space-y-4">
                    <div className="flex items-start justify-between">
                      <h3 className="text-lg font-semibold">Claimed Expression</h3>
                      <Badge variant="secondary">Assigned to you</Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Empathy Type</p>
                        <p className="font-medium">{getEmpathyTypeLabel(claimedExpression.empathyType)}</p>
                      </div>

                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Duration</p>
                        <p className="font-medium">{formatDuration(claimedExpression.duration)}</p>
                      </div>

                      <div className="md:col-span-2">
                        <p className="text-sm text-muted-foreground mb-1">Created</p>
                        <p className="font-medium">{formatTimestamp(claimedExpression.created)}</p>
                      </div>
                    </div>

                    {claimedExpressionWithAudio?.audioData?.audioBytes && 
                     claimedExpressionWithAudio?.audioData?.mimeType && 
                     claimedExpressionWithAudio.audioData.audioBytes.length > 0 && (
                      <div className="pt-4 border-t border-border">
                        <p className="text-sm text-muted-foreground mb-2">Listen to expression</p>
                        <AudioPlayer
                          audioBytes={claimedExpressionWithAudio.audioData.audioBytes}
                          mimeType={claimedExpressionWithAudio.audioData.mimeType}
                          onEnded={handleAudioEnded}
                        />
                      </div>
                    )}
                  </div>

                  {!audioPlaybackComplete && (
                    <div className="bg-muted/50 border border-border rounded-lg p-4 text-center">
                      <p className="text-sm text-muted-foreground">
                        Listen to the full expression before responding
                      </p>
                    </div>
                  )}

                  {audioPlaybackComplete && (
                    <>
                      {claimedExpression.empathyType === 'presence' ? (
                        <Card>
                          <CardContent className="pt-6 space-y-4">
                            <div className="text-center space-y-2">
                              <Heart className="h-12 w-12 mx-auto text-primary" />
                              <p className="text-sm font-medium">This person needs your presence</p>
                              <p className="text-xs text-muted-foreground">
                                Let them know you're here by sending an acknowledgment
                              </p>
                            </div>
                            <Button
                              onClick={handlePresenceResponse}
                              disabled={submitPresenceMutation.isPending}
                              className="w-full"
                              size="lg"
                            >
                              {submitPresenceMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Heart className="mr-2 h-5 w-5" />
                                  I'm Here
                                </>
                              )}
                            </Button>
                          </CardContent>
                        </Card>
                      ) : (
                        <VoiceRecorder onRecordingComplete={handleVoiceResponse} maxDurationSeconds={120} />
                      )}
                    </>
                  )}

                  {(submitPresenceMutation.isError || submitVoiceMutation.isError) && (
                    <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                      <p className="text-sm text-destructive">
                        Error: {submitPresenceMutation.error?.message || submitVoiceMutation.error?.message || 'Failed to submit response'}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {responseSubmitted && (
                <div className="bg-muted/50 border border-border rounded-lg p-6 text-center space-y-3">
                  <Check className="h-12 w-12 mx-auto text-primary" />
                  <div>
                    <p className="font-medium mb-1">Response sent successfully</p>
                    <p className="text-sm text-muted-foreground">
                      Thank you for being there for someone
                    </p>
                  </div>
                  <Button
                    onClick={handleListen}
                    variant="outline"
                    className="mt-4"
                  >
                    Listen to Another
                  </Button>
                </div>
              )}

              {claimJobMutation.isError && (
                <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4">
                  <p className="text-sm text-destructive">
                    Error: {claimJobMutation.error?.message || 'Failed to claim expression'}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {userId && (
            <Card>
              <CardHeader>
                <CardTitle>Archive</CardTitle>
                <CardDescription>
                  View your expressions and responses you've given
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-2">
                  <Button
                    onClick={() => setArchiveView('myExpressions')}
                    variant={archiveView === 'myExpressions' ? 'default' : 'outline'}
                    className="flex-1"
                  >
                    My Expressions
                  </Button>
                  <Button
                    onClick={() => setArchiveView('responsesIGave')}
                    variant={archiveView === 'responsesIGave' ? 'default' : 'outline'}
                    className="flex-1"
                  >
                    Responses I Gave
                  </Button>
                </div>

                {archiveView === 'myExpressions' ? (
                  <MyExpressionsPanel userId={userId} onViewResponse={handleViewResponse} />
                ) : (
                  <ResponsesIGavePanel userId={userId} />
                )}
              </CardContent>
            </Card>
          )}

          {userId && (
            <div className="flex justify-center pt-2">
              <InternetIdentitySignInControl userId={userId} />
            </div>
          )}
        </main>

        <footer className="mt-16 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} Empathy Buddy · Built with <Heart className="inline h-4 w-4 text-primary" /> using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                typeof window !== 'undefined' ? window.location.hostname : 'empathy-buddy'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
