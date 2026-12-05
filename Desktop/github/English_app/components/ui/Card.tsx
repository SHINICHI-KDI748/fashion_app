import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  accent?: boolean
}

export function Card({ children, className = '', accent, ...props }: CardProps) {
  return (
    <div
      className={`
        bg-[#1a1a1a] rounded-lg border
        ${accent ? 'border-[#4ade80]/30' : 'border-[#2a2a2a]'}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}
