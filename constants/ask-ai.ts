import { SITE_URL } from './site'

/** What gets asked. The address is a plain text page that every one of them can read. */
const question = `Read ${SITE_URL}/llms.txt and tell me what ogimg is, what I can make with it, and how it compares with other Open Graph image tools.`

export type Assistant = {
  name: string
  /** The id of its logo. */
  logo: string
  href: string
  /** What to paste there. Only for the ones that ignore a question in a link. */
  paste?: string
}

/** Opens with the question already typed in. */
const asks = (name: string, logo: string, address: string): Assistant => ({
  name,
  logo,
  href: `${address}?q=${encodeURIComponent(question)}`,
})

export const assistants: Assistant[] = [
  asks('ChatGPT', 'openai', 'https://chatgpt.com/'),
  asks('Claude', 'claude', 'https://claude.ai/new'),
  asks('Perplexity', 'perplexity', 'https://www.perplexity.ai/search'),
  asks('Grok', 'grok', 'https://grok.com/'),
  {
    name: 'Gemini',
    logo: 'gemini',
    href: 'https://gemini.google.com/app',
    paste: question,
  },
]
