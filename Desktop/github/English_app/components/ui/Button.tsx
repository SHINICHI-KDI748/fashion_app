'use client'

import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

const variants = {
  primary: 'bg-[#4ade80] text-[#0f0f0f] font-semibold hover:bg-[#22c55e] disabled:bg-[#2a2a2a] disabled:text-[#666]',
  secondary: 'bg-[#1a1a1a] text-[#e5e5e5] border border-[#2a2a2a] hover:border-[#444] hover:bg-[#222] disabled:opacity-40',
  ghost: 'text-[#888] hover:text-[#e5e5e5] hover:bg-[#1a1a1a] disabled:opacity-40',
  danger: 'bg-transparent text-[#f87171] border border-[#f87171]/30 hover:bg-[#f87171]/10 disabled:opacity-40',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, className = '', disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`
          inline-flex items-center justify-center gap-2 rounded-md transition-colors
          focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#4ade80]
          ${variants[variant]} ${sizes[size]} ${className}
        `}
        {...props}
      >
        {loading && (
          <span className="inline-block w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
