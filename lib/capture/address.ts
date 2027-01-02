const commonEndings =
  /\.(com|dev|io|app|ai|co|org|net|xyz|so|sh|me|design|studio|page|site|tech|cloud|club|gg|in|uk|de|fr|eu|us|ca|au|jp|tv|fm|art|blog|shop|store|link|run|new|to|is|it|nl|se|es|pl|br|edu|gov|info|build|tools|world|space|fyi|wiki|art|live)$/i

const localHost =
  /^(localhost|127\.0\.0\.1|\[::1\]|[^:/]+\.(localhost|test))(:|\/|$)/i

/** Reads what a person typed as a web address, or returns null. */
export function parseSite(input: string): URL | null {
  const text = input.trim()
  if (!text || text.length > 2000 || /\s/.test(text)) return null
  const scheme = localHost.test(text) ? 'http' : 'https'
  const full = /^[a-z][a-z\d+.-]*:\/\//i.test(text)
    ? text
    : `${scheme}://${text}`
  let url: URL
  try {
    url = new URL(full)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.username || url.password) return null
  const local = localHost.test(url.host)
  const numeric = /^\d+(\.\d+){3}$/.test(url.hostname)
  if (!local && !numeric && !/\.[a-z\d-]{2,}$/i.test(url.hostname)) return null
  return url
}

/** Tells a pasted link from pasted words, so "Notes v2.0" stays text. */
export function isLink(text: string) {
  const url = parseSite(text)
  if (!url) return false
  return (
    /^https?:\/\//i.test(text.trim()) ||
    localHost.test(url.host) ||
    commonEndings.test(url.hostname)
  )
}

/** "https://www.example.com/pricing" reads as "example.com". */
export const siteName = (url: string | URL) =>
  new URL(url).host.replace(/^www\./, '')
