'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface HeaderProps {
  title?: string
  backHref?: string
  backLabel?: string
  right?: React.ReactNode
}

export function Header({ title, backHref, backLabel = 'Back', right }: HeaderProps) {
  const pathname = usePathname()
  const isHome = pathname === '/'

  return (
    <header className="border-b border-[#2a2a2a] bg-[#0f0f0f] sticky top-0 z-10">
      <div className="max-w-2xl mx-auto px-4 h-12 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {backHref && (
            <Link
              href={backHref}
              className="text-[#666] hover:text-[#e5e5e5] text-sm transition-colors shrink-0"
            >
              ← {backLabel}
            </Link>
          )}
          {title && (
            <span className="text-sm font-medium text-[#e5e5e5] truncate">
              {title}
            </span>
          )}
          {!title && !backHref && (
            <Link href="/" className="text-sm font-medium text-[#e5e5e5]">
              English Practice
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {right}
          {!isHome && !backHref && (
            <Link href="/" className="text-xs text-[#666] hover:text-[#e5e5e5] transition-colors">
              Home
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
