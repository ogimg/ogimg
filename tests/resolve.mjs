import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

// Lets Node run the TypeScript sources as they are written, without a bundler:
// it adds the ".ts" that imports leave out.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL) {
      const file = new URL(`${specifier}.ts`, context.parentURL)
      if (existsSync(fileURLToPath(file))) return next(file.href, context)
    }
    return next(specifier, context)
  },
})
