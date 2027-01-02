import { Github } from 'lucide-react'
import { StarCount } from '@/components/site/star-count'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { githubStars } from '@/lib/github-stars'

/**
 * Leads to the repository, with its stars counted beside the words. Where
 * something else is the main thing to do, it is `quiet`: a line of text.
 */
export async function StarButton({ quiet = false }: { quiet?: boolean }) {
  const stars = await githubStars()
  return (
    <Button
      variant={quiet ? 'ghost' : 'primary'}
      size={quiet ? 'md' : 'lg'}
      asChild
    >
      <a
        href={SOCIAL_LINKS.github}
        target="_blank"
        rel="noreferrer"
        className="group/star"
      >
        <Github /> Star on GitHub
        {stars && <StarCount stars={stars} />}
      </a>
    </Button>
  )
}
