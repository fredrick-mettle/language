import * as Speech from "expo-speech";

/**
 * Native text-to-speech. On iOS/Android this uses the platform voices; on web
 * expo-speech falls back to the browser SpeechSynthesis API.
 */
export function speak(text: string, locale: string, slow = false): void {
  if (!text.trim()) return;
  try {
    Speech.stop();
    Speech.speak(text, {
      language: locale,
      rate: slow ? 0.66 : 0.92,
      pitch: 1,
    });
  } catch {
    // A missing device voice should never crash a lesson.
  }
}

export function stopSpeaking(): void {
  try {
    Speech.stop();
  } catch {
    // ignore
  }
}
