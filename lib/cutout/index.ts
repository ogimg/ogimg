type Answer = { id: number; blob?: Blob; error?: string }

const reasons: Record<string, string> = {
  clear: 'This picture has no background already.',
  empty: 'Nothing stands out in this picture, so there is nothing to keep.',
  failed:
    'The background could not be removed. Check your connection and try again.',
}

let worker: Worker | undefined
let count = 0

/**
 * Takes the background out of a picture. All of it runs in this browser, off
 * the main thread. The picture is not sent anywhere.
 */
export async function removeBackground(source: HTMLImageElement) {
  worker ??= new Worker(new URL('./worker.ts', import.meta.url), {
    type: 'module',
  })
  const own = worker
  const id = ++count
  const picture = await createImageBitmap(source)
  return new Promise<Blob>((resolve, reject) => {
    function done() {
      own.removeEventListener('message', onMessage)
      own.removeEventListener('error', onError)
    }
    function onMessage({ data }: MessageEvent<Answer>) {
      if (data.id !== id) return
      done()
      if (data.blob) resolve(data.blob)
      else reject(new Error(reasons[data.error ?? ''] ?? reasons.failed))
    }
    function onError() {
      done()
      worker = undefined
      reject(new Error('The background could not be removed. Try again.'))
    }
    own.addEventListener('message', onMessage)
    own.addEventListener('error', onError)
    own.postMessage({ id, picture, home: `${location.origin}/cutout` }, [
      picture,
    ])
  })
}
