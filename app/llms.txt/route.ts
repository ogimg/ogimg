import { llmsText, textResponse } from '@/lib/site/markdown'

export const dynamic = 'force-static'

export const GET = () => textResponse(llmsText(), 'plain')
