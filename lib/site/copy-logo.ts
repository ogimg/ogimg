/**
 * Copies a logo file as code. It takes the color of the text around it, so it
 * can be pasted into a component as well as into a drawing.
 */
export function copyLogo(file: 'symbol' | 'wordmark') {
  const code = fetch(`/brand/${file}-black.svg`)
    .then((response) => {
      if (!response.ok) throw new Error(`No file for the ${file}`)
      return response.text()
    })
    .then(
      (text) =>
        new Blob([text.trim().replace(/fill="#\w+"/, 'fill="currentColor"')], {
          type: 'text/plain',
        }),
    )
  // The clipboard gets the promise: Safari only allows a copy inside the click.
  return navigator.clipboard.write([new ClipboardItem({ 'text/plain': code })])
}
