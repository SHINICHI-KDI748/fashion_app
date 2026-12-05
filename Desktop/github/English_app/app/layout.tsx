import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'English Practice',
  description: 'SLA-based daily English listening and speaking practice',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0f0f0f] text-[#e5e5e5]">
        {children}
      </body>
    </html>
  )
}
