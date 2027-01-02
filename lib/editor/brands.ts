import { search } from './search'

/**
 * Logos of languages, tools and apps. Every file comes from theSVG, see
 * lib/logos/source.ts. The ones people use most are listed here, to browse.
 * Each logo belongs to its owner.
 */
export type Brand = {
  /** The name of its file in theSVG. */
  id: string
  name: string
  /** Other words people look for it with. */
  also?: string
}

export const brandGroups: { title: string; brands: Brand[] }[] = [
  {
    title: 'Languages',
    brands: [
      { id: 'typescript', name: 'TypeScript', also: 'ts' },
      { id: 'javascript', name: 'JavaScript', also: 'js' },
      { id: 'python', name: 'Python' },
      { id: 'go', name: 'Go', also: 'golang' },
      { id: 'rust', name: 'Rust' },
      { id: 'java', name: 'Java' },
      { id: 'kotlin', name: 'Kotlin' },
      { id: 'swift', name: 'Swift' },
      { id: 'c', name: 'C' },
      { id: 'cplusplus', name: 'C++', also: 'cpp c plus plus' },
      { id: 'csharp', name: 'C#', also: 'c sharp' },
      { id: 'php', name: 'PHP' },
      { id: 'ruby', name: 'Ruby' },
      { id: 'dart', name: 'Dart' },
      { id: 'scala', name: 'Scala' },
      { id: 'haskell', name: 'Haskell' },
      { id: 'zig', name: 'Zig' },
      { id: 'lua', name: 'Lua' },
      { id: 'julia', name: 'Julia' },
      { id: 'r-lang', name: 'R' },
      { id: 'gleam', name: 'Gleam' },
      { id: 'solidity', name: 'Solidity' },
      { id: 'gnu-bash', name: 'Bash' },
      { id: 'html5', name: 'HTML' },
      { id: 'css-new', name: 'CSS' },
      { id: 'sass', name: 'Sass' },
      { id: 'markdown', name: 'Markdown' },
      { id: 'json', name: 'JSON' },
    ],
  },
  {
    title: 'Frameworks',
    brands: [
      { id: 'react', name: 'React' },
      { id: 'nextdotjs', name: 'Next.js', also: 'nextjs vercel' },
      { id: 'vuedotjs', name: 'Vue', also: 'vuejs' },
      { id: 'nuxt', name: 'Nuxt' },
      { id: 'svelte', name: 'Svelte' },
      { id: 'angular', name: 'Angular' },
      { id: 'astro', name: 'Astro' },
      { id: 'remix', name: 'Remix' },
      { id: 'solidjs', name: 'Solid' },
      { id: 'qwik', name: 'Qwik' },
      { id: 'preact', name: 'Preact' },
      { id: 'tailwindcss', name: 'Tailwind CSS', also: 'tailwindcss' },
      { id: 'shadcn-ui', name: 'shadcn/ui' },
      { id: 'radix-ui', name: 'Radix UI' },
      { id: 'threedotjs', name: 'Three.js', also: 'threejs' },
      { id: 'motion', name: 'Motion' },
      { id: 'tanstack', name: 'TanStack' },
      { id: 'redux', name: 'Redux' },
      { id: 'nodedotjs', name: 'Node.js', also: 'nodejs node' },
      { id: 'bun', name: 'Bun' },
      { id: 'deno', name: 'Deno' },
      { id: 'express', name: 'Express' },
      { id: 'fastify', name: 'Fastify' },
      { id: 'nestjs', name: 'NestJS' },
      { id: 'hono', name: 'Hono' },
      { id: 'django', name: 'Django' },
      { id: 'flask', name: 'Flask' },
      { id: 'fastapi', name: 'FastAPI' },
      { id: 'laravel', name: 'Laravel' },
      { id: 'spring', name: 'Spring' },
      { id: 'dotnet', name: '.NET', also: 'net microsoft' },
      { id: 'expo', name: 'Expo' },
      { id: 'flutter', name: 'Flutter' },
      { id: 'electron', name: 'Electron' },
      { id: 'tauri', name: 'Tauri' },
    ],
  },
  {
    title: 'Data',
    brands: [
      { id: 'postgresql', name: 'PostgreSQL', also: 'postgres sql' },
      { id: 'mysql', name: 'MySQL' },
      { id: 'mongodb', name: 'MongoDB', also: 'mongo' },
      { id: 'redis', name: 'Redis' },
      { id: 'sqlite', name: 'SQLite' },
      { id: 'supabase', name: 'Supabase' },
      { id: 'firebase', name: 'Firebase' },
      { id: 'convex', name: 'Convex' },
      { id: 'neon', name: 'Neon' },
      { id: 'planetscale', name: 'PlanetScale' },
      { id: 'turso', name: 'Turso' },
      { id: 'upstash', name: 'Upstash' },
      { id: 'prisma', name: 'Prisma' },
      { id: 'drizzle', name: 'Drizzle' },
      { id: 'graphql', name: 'GraphQL' },
      { id: 'trpc', name: 'tRPC' },
      { id: 'apache-kafka', name: 'Kafka' },
    ],
  },
  {
    title: 'Cloud',
    brands: [
      { id: 'vercel', name: 'Vercel' },
      { id: 'netlify', name: 'Netlify' },
      { id: 'cloudflare', name: 'Cloudflare' },
      { id: 'amazon-web-services', name: 'AWS', also: 'amazon web services' },
      { id: 'google-cloud', name: 'Google Cloud', also: 'gcp' },
      { id: 'microsoft-azure', name: 'Azure', also: 'microsoft' },
      { id: 'railway', name: 'Railway' },
      { id: 'render', name: 'Render' },
      { id: 'fly', name: 'Fly', also: 'fly.io' },
      { id: 'digitalocean', name: 'DigitalOcean' },
      { id: 'docker-legacy', name: 'Docker' },
      { id: 'kubernetes', name: 'Kubernetes', also: 'k8s' },
      { id: 'terraform', name: 'Terraform' },
      { id: 'nginx', name: 'Nginx' },
      { id: 'linux', name: 'Linux' },
      { id: 'ubuntu', name: 'Ubuntu' },
      { id: 'sentry', name: 'Sentry' },
      { id: 'datadog', name: 'Datadog' },
      { id: 'grafana', name: 'Grafana' },
      { id: 'posthog', name: 'PostHog' },
      { id: 'stripe', name: 'Stripe' },
      { id: 'clerk', name: 'Clerk' },
      { id: 'resend', name: 'Resend' },
    ],
  },
  {
    title: 'AI',
    brands: [
      { id: 'openai', name: 'OpenAI', also: 'chatgpt gpt' },
      { id: 'claude', name: 'Claude', also: 'anthropic' },
      { id: 'anthropic', name: 'Anthropic' },
      { id: 'gemini', name: 'Gemini' },
      { id: 'mistral-ai', name: 'Mistral' },
      { id: 'hugging-face', name: 'Hugging Face' },
      { id: 'ollama', name: 'Ollama' },
      { id: 'langchain-corporate', name: 'LangChain' },
      { id: 'deepseek', name: 'DeepSeek' },
      { id: 'perplexity', name: 'Perplexity' },
      { id: 'tensorflow', name: 'TensorFlow' },
      {
        id: 'model-context-protocol',
        name: 'MCP',
        also: 'mcp model context protocol',
      },
    ],
  },
  {
    title: 'Tools',
    brands: [
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub' },
      { id: 'gitlab', name: 'GitLab' },
      { id: 'npm', name: 'npm' },
      { id: 'pnpm', name: 'pnpm' },
      { id: 'yarn', name: 'Yarn' },
      { id: 'vite', name: 'Vite' },
      { id: 'vitest', name: 'Vitest' },
      { id: 'turborepo', name: 'Turborepo' },
      { id: 'jest', name: 'Jest' },
      { id: 'playwright', name: 'Playwright' },
      { id: 'cypress', name: 'Cypress' },
      { id: 'eslint', name: 'ESLint' },
      { id: 'prettier', name: 'Prettier' },
      { id: 'biome', name: 'Biome' },
      { id: 'storybook', name: 'Storybook' },
      { id: 'postman', name: 'Postman' },
      {
        id: 'visual-studio-code',
        name: 'VS Code',
        also: 'vscode visual studio code editor',
      },
      { id: 'cursor', name: 'Cursor' },
      { id: 'zed', name: 'Zed' },
      { id: 'neovim', name: 'Neovim' },
      { id: 'jetbrains', name: 'JetBrains' },
      { id: 'warp', name: 'Warp' },
      { id: 'ghostty', name: 'Ghostty' },
    ],
  },
  {
    title: 'Design & apps',
    brands: [
      { id: 'figma', name: 'Figma' },
      { id: 'framer', name: 'Framer' },
      { id: 'sketch', name: 'Sketch' },
      { id: 'penpot', name: 'Penpot' },
      { id: 'webflow', name: 'Webflow' },
      { id: 'blender', name: 'Blender' },
      { id: 'notion', name: 'Notion' },
      { id: 'linear', name: 'Linear' },
      { id: 'slack', name: 'Slack' },
      { id: 'discord', name: 'Discord' },
      { id: 'raycast', name: 'Raycast' },
      { id: 'obsidian', name: 'Obsidian' },
      { id: 'x', name: 'X', also: 'twitter' },
      { id: 'youtube', name: 'YouTube' },
      { id: 'linkedin', name: 'LinkedIn' },
      { id: 'bluesky', name: 'Bluesky' },
      { id: 'product-hunt', name: 'Product Hunt' },
      { id: 'dribbble', name: 'Dribbble' },
      { id: 'reddit', name: 'Reddit' },
      { id: 'devdotto', name: 'DEV', also: 'devto' },
      { id: 'apple', name: 'Apple', also: 'ios mac' },
      { id: 'android', name: 'Android' },
      { id: 'windows', name: 'Windows' },
    ],
  },
]

export const brands = brandGroups.flatMap((group) => group.brands)
const byId = new Map(brands.map((brand) => [brand.id, brand]))

/** Its file, made for a light or for a dark background. */
export const brandAsset = ({ id }: Brand, onDark = false) =>
  `/thesvg/${onDark ? 'dark' : 'light'}/${id}.svg`

/** The brand a picture shows, if it shows one. */
export function brandOf(asset: string): Brand | undefined {
  const id = asset.match(/^\/thesvg\/(?:light|dark)\/(.+)\.svg$/)?.[1]
  return id ? (byId.get(id) ?? { id, name: id }) : undefined
}

/** One that is known to be here, for components and templates. */
export function getBrand(id: string) {
  const brand = byId.get(id)
  if (!brand) throw new Error(`There is no logo called ${id}.`)
  return brand
}

/** Brands whose name, or another word for them, holds every word typed. */
export const searchBrands = (query: string) =>
  search(brands, query, ({ id, name, also = '' }) => ({
    name,
    also: `${id} ${also}`,
  }))
