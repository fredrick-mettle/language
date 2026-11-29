let voices: SpeechSynthesisVoice[] = [];

function refreshVoices() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voices = window.speechSynthesis.getVoices();
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
}

export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

function findVoice(locale: string): SpeechSynthesisVoice | undefined {
  if (!voices.length) refreshVoices();
  const exact = voices.find(
    (voice) => voice.lang.toLowerCase() === locale.toLowerCase()
  );
  if (exact) return exact;
  const base = locale.split("-")[0].toLowerCase();
  return (
    voices.find((voice) => voice.lang.toLowerCase() === base) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(`${base}-`)) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("en"))
  );
}

export function speak(
  text: string,
  locale: string,
  options: { rate?: number; pitch?: number } = {}
): boolean {
  if (!speechSupported() || !text.trim()) return false;
  const synth = window.speechSynthesis;
  synth.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = options.rate ?? 0.92;
  utterance.pitch = options.pitch ?? 1;
  const voice = findVoice(locale);
  if (voice) utterance.voice = voice;
  synth.speak(utterance);
  return true;
}

export function stopSpeaking() {
  if (speechSupported()) window.speechSynthesis.cancel();
}
