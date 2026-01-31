// Simple beep sound generation for stat updates
// You can replace this with a proper MP3 file in public/sounds/stat-update.mp3

export const createStatUpdateSound = (): string => {
  // Create a simple beep using Web Audio API as fallback
  // This is a data URL for a short beep sound
  return 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmAbBjiA0vLNeCwGI3i99NyKOQgSZrjs4qxRFAhM'}