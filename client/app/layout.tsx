import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Manrope } from 'next/font/google'
import Providers from '@/context/Providers'
import './globals.css'

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Campus Freelance Board — CUST',
  description:
    'CFB connects students with teachers and industry to collaborate on real-world projects.',
  icons: { icon: '/favicon.png' },
}

const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('cfb_theme');
    var theme = stored === 'light' || stored === 'dark'
      ? stored
      : (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', theme);
  } catch (e) {
    document.documentElement.setAttribute('data-theme', 'dark');
  }
})();
`

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: the theme script sets data-theme on the raw
    // DOM before React hydrates. Without this, React can revert it back to
    // the server-rendered default during hydration.
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={manrope.variable} style={{ fontFamily: 'var(--font-manrope), sans-serif' }} suppressHydrationWarning>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
