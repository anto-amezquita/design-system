import { cn } from '../../../lib/cn'
import './Hero.css'

type HeroProps = {
  eyebrow?: string
  title: string
  titleAs?: 'h1' | 'h2'
  lead?: string
  actions?: React.ReactNode
  align?: 'left' | 'centered'
  /**
   * Which set of sizes the title and lead use (decisions/0030). `'compact'`
   * (default) or `'large'`, for a page whose headings use Heading's
   * `scale="large"`. Use the same scale as the rest of the page.
   */
  scale?: 'compact' | 'large'
}

export function Hero({ eyebrow, title, titleAs: Title = 'h1', lead, actions, align = 'left', scale = 'compact' }: HeroProps) {
  return (
    <section className={cn('hero', align === 'centered' && 'hero--centered', scale === 'large' && 'hero--large')}>
      <div className="hero__inner">
        {eyebrow && <p className="hero__eyebrow">{eyebrow}</p>}
        <Title className="hero__title">{title}</Title>
        {lead && <p className="hero__lead">{lead}</p>}
        {actions && <div className="hero__actions">{actions}</div>}
      </div>
    </section>
  )
}
