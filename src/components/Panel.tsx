import type { ReactNode } from 'react'

type PanelProps = {
  title: string
  action?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
}

export function Panel({ title, action, children, className = '', bodyClassName = 'p-3' }: PanelProps) {
  return (
    <section className={`rounded border border-[#1c2230] bg-[#0c0f14] ${className}`}>
      <header className="flex items-center justify-between gap-2 border-b border-[#1c2230] px-3 py-1.5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8b93a7]">{title}</h2>
        {action}
      </header>
      <div className={bodyClassName}>{children}</div>
    </section>
  )
}
