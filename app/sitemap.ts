import type { MetadataRoute } from 'next'
import { absolute, pagePaths } from '@/constants/pages'
import { SITE_URL } from '@/constants/site'

export default function sitemap(): MetadataRoute.Sitemap {
  return pagePaths.map((path) => ({
    url: path === '/' ? SITE_URL : absolute(path),
    lastModified: new Date(),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : path === '/editor' ? 0.8 : 0.4,
  }))
}
