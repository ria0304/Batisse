import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  asChild?: boolean
}

export function Button({ className = '', variant = 'primary', size = 'md', asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? ({ children, ...rest }: any) => <span {...rest}>{children}</span> : 'button'
  const base = 'inline-flex items-center justify-center rounded-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2 disabled:opacity-50 disabled:pointer-events-none'
  const variants: Record<string, string> = {
    primary: 'bg-accent text-white hover:bg-accent/90',
    secondary: 'bg-card text-ink border border-line hover:bg-accent-soft',
    ghost: 'text-ink hover:bg-accent-soft',
    danger: 'bg-danger text-white hover:bg-danger/90',
  }
  const sizes: Record<string, string> = {
    sm: 'px-2.5 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-2.5 text-base',
  }
  return (
    <Comp className={[base, variants[variant], sizes[size], className].filter(Boolean).join(' ')} {...props} />
  )
}
