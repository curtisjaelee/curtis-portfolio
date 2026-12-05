import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import '@fontsource-variable/inter/wght.css'
import '@fontsource-variable/unbounded/wght.css'
import '@fontsource/climate-crisis/400.css'
import '../styles/globals.css'
import { getPosts, getSite } from '@/lib/content'
import { ThemeSync } from '@/components/ThemeSync'
import { Orbit } from '@/components/Orbit'
import { Sky } from '@/components/Sky'
import { LogoMark } from '@/components/Logo'
import { Motion } from '@/components/Motion'

const SITE_URL = 'https://curtisjlee.vercel.app'

export function generateMetadata(): Metadata {
  const site = getSite()
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `${site.name} · ${site.title}`, template: `%s · ${site.name}` },
    description: site.intro.sub,
    openGraph: { title: `${site.name} · ${site.title}`, description: site.intro.headline, url: SITE_URL, type: 'website' },
  }
}

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#07090f' }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const site = getSite()
  const hasPosts = getPosts().length > 0
  return (
    // data-theme="night" tells embedded charts to draw for the dark page
    <html lang="en" data-theme="night">
      <body>
        <Sky />
        <a href="#main" className="skip">Skip to content</a>
        <header className="topbar">
          <div className="wrap nav">
            <Link href="/" className="nav-name"><LogoMark />{site.name}</Link>
            <nav aria-label="Main">
              <Link href="/#story">Story</Link>
              <Link href="/work">Work</Link>
              <Link href="/#experience">Experience</Link>
              {hasPosts && <Link href="/blog">Writing</Link>}
              {site.resumes[0] && <a href={site.resumes[0].href} target="_blank" rel="noopener noreferrer">Résumé</a>}
            </nav>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer className="footer wrap">
          <span>{site.name} · {site.location}</span>
          <span className="footer-links">
            {site.email && <a href={`mailto:${site.email}`}>Email</a>}
            {site.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
            ))}
          </span>
        </footer>
        <Orbit />
        <ThemeSync />
        <Motion />
      </body>
    </html>
  )
}
