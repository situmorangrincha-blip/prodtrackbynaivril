import './globals.css'
import Shell from '@/components/Shell'
import { INIT_SCRIPT, FONT_URL } from '@/lib/theme'
import { SITE_TITLE, OWNER_NAME } from '@/lib/config'

export const metadata = { title: `${SITE_TITLE} · ${OWNER_NAME}`, description: 'To-do dan tulisan pribadi.', robots: { index: false, follow: false } }
export const viewport = { width: 'device-width', initialScale: 1 }

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href={FONT_URL} rel="stylesheet" />
      </head>
      <body><Shell>{children}</Shell></body>
    </html>
  )
}
