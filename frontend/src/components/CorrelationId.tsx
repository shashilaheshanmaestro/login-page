import { Copy, Check } from 'lucide-react'
import { useState } from 'react'

export default function CorrelationId({
  id,
  truncate = false,
}: {
  id: string
  truncate?: boolean
}) {
  const [copied, setCopied] = useState(false)

  const display = truncate ? id.slice(0, 20) + '...' : id

  const copy = () => {
    navigator.clipboard.writeText(id)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-bg-tertiary hover:bg-border/40 transition-colors group cursor-pointer"
      title="Copy correlation ID"
    >
      <span className="font-mono text-xs text-text-secondary group-hover:text-text-primary transition-colors">
        {display}
      </span>
      {copied ? (
        <Check className="w-3 h-3 text-accent-green" />
      ) : (
        <Copy className="w-3 h-3 text-text-muted group-hover:text-text-secondary transition-colors" />
      )}
    </button>
  )
}
