let audio: HTMLAudioElement | undefined
let muted = false

export function soundEnabled() {
  try {
    muted = localStorage.getItem('ogimg:muted') === 'yes'
  } catch {
    // Private browsing can disable storage.
  }
  return !muted
}

export function setSound(enabled: boolean) {
  muted = !enabled
  try {
    localStorage.setItem('ogimg:muted', muted ? 'yes' : 'no')
  } catch {
    // Keep the in-memory preference for this visit.
  }
}

export function playSound(action: 'theme' | 'select' | 'export') {
  if (muted) return
  audio ??= new Audio('/sounds/theme-toggle.mp3')
  audio.volume = action === 'select' ? 0.12 : 0.32
  audio.preservesPitch = false
  audio.playbackRate = { theme: 1, select: 1.8, export: 1.24 }[action]
  audio.currentTime = 0
  void audio.play().catch(() => {})
}
