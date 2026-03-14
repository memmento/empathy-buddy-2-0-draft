# QA Sign-out & Header Regression Checklist

## Authentication Flow
- [ ] Internet Identity sign-in button appears in header (top-right)
- [ ] Clicking sign-in opens Internet Identity modal
- [ ] After successful sign-in, "Signed in" status appears with green dot
- [ ] Sign-out button appears when authenticated
- [ ] Clicking sign-out logs user out and reloads page
- [ ] Anonymous user ID persists after sign-out (not cleared)
- [ ] After notifications/response viewer changes, sign-in still works without freezing

## Header Layout
- [ ] Header contains app title centered
- [ ] Sign-in control positioned in top-right corner
- [ ] Notifications bell appears next to sign-in control when user is authenticated
- [ ] Unread notification badge displays correct count
- [ ] Header remains visible and properly positioned on all screens

## Voice Recording (Express Flow)
- [ ] Express button opens full-screen Express flow
- [ ] Voice recorder starts/stops correctly
- [ ] Timer displays elapsed and remaining time
- [ ] Auto-stops at 2 minutes
- [ ] Preview playback works before submission
- [ ] Empathy type selection works
- [ ] Submit button sends expression successfully
- [ ] Back button returns to main screen

## Listen/Claim Flow
- [ ] Listen button claims oldest waiting expression
- [ ] "Come back later" message shows when queue is empty
- [ ] Expression details display correctly (duration, timestamp, empathy type)
- [ ] Audio playback works for claimed expression
- [ ] Response options are disabled until audio playback completes
- [ ] Presence response button works after playback
- [ ] Voice response recorder works after playback
- [ ] Success message shows after response submission

## Notifications
- [ ] Notifications bell shows unread count badge
- [ ] Clicking bell opens notifications screen
- [ ] Notifications list displays in newest-first order
- [ ] Unread notifications show bold text and colored dot
- [ ] Read notifications appear muted
- [ ] Clicking notification marks it as read
- [ ] Clicking notification navigates to Response Viewer with correct expression
- [ ] Back button returns to main screen

## Archive Views
- [ ] "My Expressions" tab shows user's expressions
- [ ] Expression status labels are in English (Waiting, Claimed, Responded)
- [ ] "View Response" button appears for responded expressions
- [ ] Clicking "View Response" opens Response Viewer
- [ ] "Responses I Gave" tab shows user's response history
- [ ] Response metadata displays correctly (type, timestamp, duration)
- [ ] Audio playback works for voice responses in archive

## Response Viewer
- [ ] Opens when clicking notification or "View Response" in archive
- [ ] Displays "Your Expression" section with expression audio/details
- [ ] Displays "Response from listener" section with response audio/presence
- [ ] Presence responses show heart icon and message
- [ ] Voice responses show audio player
- [ ] Loading states display correctly
- [ ] Error states display correctly
- [ ] Back button returns to previous screen (notifications or main)
- [ ] Response is marked as viewed when opened by author

## Audio Playback
- [ ] Play/pause controls work
- [ ] Progress bar updates during playback
- [ ] Time display shows current/total time
- [ ] Playback completes and triggers onEnded callback (Listen flow)
- [ ] Audio reconstructs correctly from backend bytes and MIME type
- [ ] Safari-compatible formats work (audio/mp4)

## Sign-out Behavior
- [ ] Sign-out button appears when authenticated
- [ ] Clicking sign-out triggers confirmation (if implemented)
- [ ] Page reloads after sign-out
- [ ] User returns to unauthenticated state
- [ ] Anonymous user ID is NOT cleared (persists in localStorage)
- [ ] All cached data is cleared on sign-out
- [ ] User can sign in again after sign-out
