import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'TestForge AI - AI-Powered Test Case Generator',
  description: 'Transform requirements, user stories, and APIs into comprehensive test cases instantly with AI',
  keywords: ['test case generator', 'AI testing', 'QA automation', 'test management'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
