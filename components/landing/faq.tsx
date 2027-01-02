import { QuestionList } from '@/components/site/question-list'
import { questions } from '@/constants/faq'
import { SOCIAL_LINKS } from '@/constants/site'

export function Faq() {
  return (
    <div className="mx-auto max-w-2xl px-6">
      <QuestionList questions={questions} />
      <p className="mt-10 text-center text-muted-foreground text-sm">
        Something else?{' '}
        <a
          href={SOCIAL_LINKS.githubIssues}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
        >
          Ask on GitHub
        </a>
      </p>
    </div>
  )
}
