import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'File Hash Verifier',
  description: 'Client-side file integrity checker with MD5, SHA-1, and SHA-256',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen">{children}</body>
    </html>
  )
}