# Floating Stats Badge

This directory contains the audio file for stat update notifications.

## Audio Files
- `stat-update.mp3` - Sound played when user stats are updated

## Usage
The sound is preloaded when the user is authenticated and played when any stat (hearts, gems, XP, or pulsepoints) changes in Firebase.

## Fallback
If native audio is not available (web environment), the component will continue to work without sound.