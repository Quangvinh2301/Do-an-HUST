export function speakWord(text: string, accent: 'en-US' | 'en-GB' = 'en-US') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
  const clean = text.trim()
  if (!clean) return
  try {
    window.speechSynthesis.cancel()
    const utter = new SpeechSynthesisUtterance(clean)
    utter.lang = accent
    utter.rate = 0.92
    const voices = window.speechSynthesis.getVoices()
    const exact = voices.find((v) => v.lang.toLowerCase() === accent.toLowerCase())
    const fallback = voices.find((v) => v.lang.toLowerCase().startsWith('en'))
    if (exact) utter.voice = exact
    else if (fallback) utter.voice = fallback
    window.speechSynthesis.speak(utter)
  } catch {
    // Browser may block speech synthesis when audio is unavailable
  }
}
