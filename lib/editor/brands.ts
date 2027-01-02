/**
 * Logos of languages, tools and apps. The files are in `public/logos`, one for
 * light backgrounds and, where it needs one, another for dark. They come from
 * svgl, devicon and logos, see THIRD_PARTY_NOTICES.md. Each belongs to its
 * owner.
 */
export type Brand = {
  id: string
  name: string
  /** Has a second file for dark backgrounds. */
  dark?: true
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
      { id: 'rust', name: 'Rust', dark: true },
      { id: 'java', name: 'Java' },
      { id: 'kotlin', name: 'Kotlin' },
      { id: 'swift', name: 'Swift' },
      { id: 'c', name: 'C' },
      { id: 'cpp', name: 'C++', also: 'c plus plus' },
      { id: 'csharp', name: 'C#', also: 'c sharp' },
      { id: 'php', name: 'PHP' },
      { id: 'ruby', name: 'Ruby' },
      { id: 'dart', name: 'Dart' },
      { id: 'scala', name: 'Scala' },
      { id: 'haskell', name: 'Haskell' },
      { id: 'zig', name: 'Zig' },
      { id: 'lua', name: 'Lua' },
      { id: 'julia', name: 'Julia' },
      { id: 'r', name: 'R' },
      { id: 'gleam', name: 'Gleam' },
      { id: 'solidity', name: 'Solidity', dark: true },
      { id: 'bash', name: 'Bash', dark: true },
      { id: 'html', name: 'HTML' },
      { id: 'css', name: 'CSS' },
      { id: 'sass', name: 'Sass' },
      { id: 'markdown', name: 'Markdown', dark: true },
      { id: 'json', name: 'JSON' },
    ],
  },
  {
    title: 'Frameworks',
    brands: [
      { id: 'react', name: 'React', dark: true },
      { id: 'nextjs', name: 'Next.js', dark: true, also: 'vercel' },
      { id: 'vue', name: 'Vue', also: 'vuejs' },
      { id: 'nuxt', name: 'Nuxt' },
      { id: 'svelte', name: 'Svelte' },
      { id: 'angular', name: 'Angular' },
      { id: 'astro', name: 'Astro', dark: true },
      { id: 'remix', name: 'Remix', dark: true },
      { id: 'solid', name: 'Solid' },
      { id: 'qwik', name: 'Qwik' },
      { id: 'preact', name: 'Preact' },
      { id: 'tailwind-css', name: 'Tailwind CSS', also: 'tailwindcss' },
      { id: 'shadcn', name: 'shadcn/ui', dark: true },
      { id: 'radix-ui', name: 'Radix UI', dark: true },
      { id: 'threejs', name: 'Three.js', dark: true },
      { id: 'motion', name: 'Motion', dark: true },
      { id: 'tanstack', name: 'TanStack', dark: true },
      { id: 'redux', name: 'Redux' },
      { id: 'nodejs', name: 'Node.js', also: 'node' },
      { id: 'bun', name: 'Bun' },
      { id: 'deno', name: 'Deno', dark: true },
      { id: 'express', name: 'Express', dark: true },
      { id: 'fastify', name: 'Fastify', dark: true },
      { id: 'nestjs', name: 'NestJS' },
      { id: 'hono', name: 'Hono' },
      { id: 'django', name: 'Django' },
      { id: 'flask', name: 'Flask', dark: true },
      { id: 'fastapi', name: 'FastAPI' },
      { id: 'laravel', name: 'Laravel' },
      { id: 'spring', name: 'Spring' },
      { id: 'dotnet', name: '.NET', also: 'net microsoft' },
      { id: 'expo', name: 'Expo', dark: true },
      { id: 'flutter', name: 'Flutter' },
      { id: 'electron', name: 'Electron' },
      { id: 'tauri', name: 'Tauri' },
    ],
  },
  {
    title: 'Data',
    brands: [
      { id: 'postgresql', name: 'PostgreSQL', also: 'postgres sql' },
      { id: 'mysql', name: 'MySQL', dark: true },
      { id: 'mongodb', name: 'MongoDB', dark: true, also: 'mongo' },
      { id: 'redis', name: 'Redis' },
      { id: 'sqlite', name: 'SQLite' },
      { id: 'supabase', name: 'Supabase' },
      { id: 'firebase', name: 'Firebase' },
      { id: 'convex', name: 'Convex' },
      { id: 'neon', name: 'Neon' },
      { id: 'planetscale', name: 'PlanetScale', dark: true },
      { id: 'turso', name: 'Turso', dark: true },
      { id: 'upstash', name: 'Upstash' },
      { id: 'prisma', name: 'Prisma', dark: true },
      { id: 'drizzle', name: 'Drizzle', dark: true },
      { id: 'graphql', name: 'GraphQL' },
      { id: 'trpc', name: 'tRPC' },
      { id: 'kafka', name: 'Kafka', dark: true },
    ],
  },
  {
    title: 'Cloud',
    brands: [
      { id: 'vercel', name: 'Vercel', dark: true },
      { id: 'netlify', name: 'Netlify', dark: true },
      { id: 'cloudflare', name: 'Cloudflare' },
      { id: 'aws', name: 'AWS', dark: true, also: 'amazon web services' },
      { id: 'google-cloud', name: 'Google Cloud', also: 'gcp' },
      { id: 'azure', name: 'Azure', also: 'microsoft' },
      { id: 'railway', name: 'Railway', dark: true },
      { id: 'render', name: 'Render', dark: true },
      { id: 'fly', name: 'Fly', also: 'fly.io' },
      { id: 'digitalocean', name: 'DigitalOcean' },
      { id: 'docker', name: 'Docker' },
      { id: 'kubernetes', name: 'Kubernetes', also: 'k8s' },
      { id: 'terraform', name: 'Terraform' },
      { id: 'nginx', name: 'Nginx' },
      { id: 'linux', name: 'Linux' },
      { id: 'ubuntu', name: 'Ubuntu' },
      { id: 'sentry', name: 'Sentry', dark: true },
      { id: 'datadog', name: 'Datadog' },
      { id: 'grafana', name: 'Grafana' },
      { id: 'posthog', name: 'PostHog' },
      { id: 'stripe', name: 'Stripe' },
      { id: 'clerk', name: 'Clerk', dark: true },
      { id: 'resend', name: 'Resend', dark: true },
    ],
  },
  {
    title: 'AI',
    brands: [
      { id: 'openai', name: 'OpenAI', dark: true, also: 'chatgpt gpt' },
      { id: 'claude', name: 'Claude', also: 'anthropic' },
      { id: 'anthropic', name: 'Anthropic', dark: true },
      { id: 'gemini', name: 'Gemini' },
      { id: 'mistral', name: 'Mistral' },
      { id: 'hugging-face', name: 'Hugging Face' },
      { id: 'ollama', name: 'Ollama', dark: true },
      { id: 'langchain', name: 'LangChain' },
      { id: 'deepseek', name: 'DeepSeek' },
      { id: 'perplexity', name: 'Perplexity' },
      { id: 'tensorflow', name: 'TensorFlow', dark: true },
      { id: 'mcp', name: 'MCP', dark: true, also: 'model context protocol' },
    ],
  },
  {
    title: 'Tools',
    brands: [
      { id: 'git', name: 'Git' },
      { id: 'github', name: 'GitHub', dark: true },
      { id: 'gitlab', name: 'GitLab' },
      { id: 'npm', name: 'npm' },
      { id: 'pnpm', name: 'pnpm', dark: true },
      { id: 'yarn', name: 'Yarn' },
      { id: 'vite', name: 'Vite' },
      { id: 'vitest', name: 'Vitest' },
      { id: 'turborepo', name: 'Turborepo', dark: true },
      { id: 'jest', name: 'Jest' },
      { id: 'playwright', name: 'Playwright' },
      { id: 'cypress', name: 'Cypress', dark: true },
      { id: 'eslint', name: 'ESLint', dark: true },
      { id: 'prettier', name: 'Prettier', dark: true },
      { id: 'biome', name: 'Biome' },
      { id: 'storybook', name: 'Storybook' },
      { id: 'postman', name: 'Postman' },
      { id: 'vscode', name: 'VS Code', also: 'visual studio code editor' },
      { id: 'cursor', name: 'Cursor', dark: true },
      { id: 'zed', name: 'Zed', dark: true },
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
      { id: 'framer', name: 'Framer', dark: true },
      { id: 'sketch', name: 'Sketch', dark: true },
      { id: 'penpot', name: 'Penpot', dark: true },
      { id: 'webflow', name: 'Webflow' },
      { id: 'blender', name: 'Blender' },
      { id: 'notion', name: 'Notion' },
      { id: 'linear', name: 'Linear' },
      { id: 'slack', name: 'Slack' },
      { id: 'discord', name: 'Discord' },
      { id: 'raycast', name: 'Raycast' },
      { id: 'obsidian', name: 'Obsidian' },
      { id: 'x', name: 'X', dark: true, also: 'twitter' },
      { id: 'youtube', name: 'YouTube' },
      { id: 'linkedin', name: 'LinkedIn' },
      { id: 'bluesky', name: 'Bluesky' },
      { id: 'product-hunt', name: 'Product Hunt' },
      { id: 'dribbble', name: 'Dribbble' },
      { id: 'reddit', name: 'Reddit' },
      { id: 'dev', name: 'DEV', dark: true, also: 'devto' },
      { id: 'apple', name: 'Apple', dark: true, also: 'ios mac' },
      { id: 'android', name: 'Android' },
      { id: 'windows', name: 'Windows' },
    ],
  },
]

export const brands = brandGroups.flatMap((group) => group.brands)
const byId = new Map(brands.map((brand) => [brand.id, brand]))

const folder = '/logos/'

export const brandAsset = ({ id, dark }: Brand, onDark = false) =>
  `${folder}${id}${onDark && dark ? '-dark' : ''}.svg`

/** The brand a picture shows, if it is one from this list. */
export function brandOf(asset: string) {
  if (!asset.startsWith(folder)) return undefined
  const file = asset.slice(folder.length, -'.svg'.length)
  return byId.get(file) ?? byId.get(file.replace(/-dark$/, ''))
}

/** One that is known to be here, for components and templates. */
export function getBrand(id: string) {
  const brand = byId.get(id)
  if (!brand) throw new Error(`There is no logo called ${id}.`)
  return brand
}

/** Brands whose name, or another word for them, holds every word typed. */
export function searchBrands(query: string) {
  const typed = query.toLowerCase().split(/\s+/).filter(Boolean)
  return brands.filter(({ id, name, also = '' }) => {
    const text = `${id} ${name} ${also}`.toLowerCase()
    return typed.every((word) => text.includes(word))
  })
}
