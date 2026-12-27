export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors
  }
}

function pickDesiVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'hi-in') ||
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
    voices.find((v) => v.name.toLowerCase().includes('india')) ||
    null
  );
}

export function speakJoke(
  text: string,
  callbacks?: { onStart?: () => void; onEnd?: () => void; onError?: () => void },
): boolean {
  if (!isSpeechSupported()) {
    callbacks?.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const cleaned = text.replace(/^["""]+|["""]+$/g, '').trim();
    const utter = new SpeechSynthesisUtterance(cleaned);
    const voice = pickDesiVoice();
    if (voice) {
      utter.voice = voice;
      utter.lang = voice.lang;
    } else {
      utter.lang = 'en-IN';
    }
    // Slightly warm, conversational comedic pacing
    utter.rate = 0.96;
    utter.pitch = 1.04;

    utter.onstart = () => callbacks?.onStart?.();
    utter.onend = () => callbacks?.onEnd?.();
    utter.onerror = () => callbacks?.onError?.();

    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    callbacks?.onError?.();
    return false;
  }
}
