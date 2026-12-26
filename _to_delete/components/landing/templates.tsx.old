import { ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import styles from '@/app/home.module.css'
import { DesignCanvas } from '@/components/editor/design-canvas'
import { templates } from '@/lib/editor/templates'

export function TemplateGallery() {
  return (
    <div className={styles.gallery}>
      {templates.map(({ id, name, design }) => (
        <Link
          key={id}
          href={`/editor?template=${id}`}
          aria-label={`Edit ${name} template`}
        >
          <DesignCanvas design={design} scale={0.65} />
          <span>
            {name} <ArrowUpRight size={16} />
          </span>
        </Link>
      ))}
    </div>
  )
}
