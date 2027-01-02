import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)

// Lets Node run the TypeScript sources as they are written, without a bundler:
// it adds the ".ts" that imports leave out, and "@/" starts at the project.
registerHooks({
  resolve(specifier, context, next) {
    const base = specifier.startsWith('@/')
      ? new URL(specifier.slice(2), root).href
      : specifier.startsWith('.') && context.parentURL
        ? new URL(specifier, context.parentURL).href
        : ''
    for (const end of ['.ts', '/index.ts'])
      if (base && existsSync(fileURLToPath(base + end)))
        return next(base + end, context)
    return next(specifier, context)
  },
})
