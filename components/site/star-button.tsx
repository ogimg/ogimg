import { Github, Star } from 'lucide-react'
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
      <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
        <Github /> Star on GitHub
        {stars && (
          <span className="ml-1 flex items-center gap-1 border-current/20 border-l pl-3 tabular-nums">
            <Star className="size-3.5! fill-current" /> {stars}
          </span>
        )}
      </a>
    </Button>
  )
}
