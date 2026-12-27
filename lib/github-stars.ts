/** The star count, refreshed once an hour. Nothing if GitHub does not answer. */
export async function githubStars(): Promise<string | undefined> {
  try {
    const response = await fetch('https://api.github.com/repos/ogimg/ogimg', {
      headers: { Accept: 'application/vnd.github+json' },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    })
    if (!response.ok) return
    const { stargazers_count: stars } = await response.json()
    if (!stars) return
    return new Intl.NumberFormat('en', { notation: 'compact' }).format(stars)
  } catch {
    return
  }
}
