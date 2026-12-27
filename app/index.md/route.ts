import { indexMarkdown, textResponse } from '@/lib/site/markdown'

export const dynamic = 'force-static'

export const GET = () => textResponse(indexMarkdown(), 'markdown')
