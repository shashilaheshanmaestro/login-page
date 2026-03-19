import { useEffect, useRef, useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  Wrench,
  Cpu,
  CheckCircle2,
  XCircle,
  Loader2,
  FileCode,
  Terminal,
  Hash,
} from 'lucide-react'
import type { PipelineEvent } from '../types'

export default function AgentTerminal({
  events,
  stageIndex,
}: {
  events: PipelineEvent[]
  stageIndex: number
}) {
  const bottomRef = useRef<HTMLDivElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const userScrolledRef = useRef(false)

  // Auto-scroll to bottom unless user scrolled up
  useEffect(() => {
    if (!userScrolledRef.current) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [events])

  // Detect user scroll
  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onScroll = () => {
      const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80
      userScrolledRef.current = !atBottom
    }
    el.addEventListener('scroll', onScroll)
    return () => el.removeEventListener('scroll', onScroll)
  }, [])

  // Group consecutive text events into markdown blocks
  const blocks = useMemo(() => groupEvents(events), [events])

  return (
    <div
      ref={containerRef}
      className="w-full h-full overflow-y-auto p-5 space-y-3"
      style={{ scrollBehavior: 'smooth' }}
    >
      {blocks.map((block, i) => (
        <EventBlock key={`${stageIndex}-${i}`} block={block} />
      ))}

      {/* Scroll anchor */}
      <div ref={bottomRef} />
    </div>
  )
}

// ── Event grouping ──

type Block =
  | { type: 'markdown'; content: string; seq: number }
  | { type: 'tool'; name: string; detail: string; seq: number }
  | { type: 'system'; text: string; seq: number }
  | { type: 'stage_start'; name: string; agent: string; seq: number }
  | { type: 'stage_done'; duration?: number; error?: boolean; seq: number }

function groupEvents(events: PipelineEvent[]): Block[] {
  const blocks: Block[] = []
  let mdBuffer = ''
  let mdSeq = 0

  const flushMd = () => {
    if (mdBuffer.trim()) {
      blocks.push({ type: 'markdown', content: mdBuffer.trim(), seq: mdSeq })
    }
    mdBuffer = ''
  }

  for (let idx = 0; idx < events.length; idx++) {
    const evt = events[idx]
    const isLast = idx === events.length - 1

    if (evt.eventType === 'stage_start') {
      flushMd()
      blocks.push({
        type: 'stage_start',
        name: evt.stageName ?? '',
        agent: evt.agentId ?? '',
        seq: evt.sequenceNumber,
      })
    } else if (evt.eventType === 'stage_done') {
      flushMd()
      blocks.push({
        type: 'stage_done',
        duration: evt.durationMs,
        error: evt.message?.includes('error'),
        seq: evt.sequenceNumber,
      })
    } else if (evt.eventType === 'output') {
      if (evt.source === 'tool') {
        flushMd()
        const line = evt.line ?? ''
        const name = line.replace(/^🔧\s*/, '').split(':')[0].trim()
        const detail = line.includes(':')
          ? line.substring(line.indexOf(':') + 1).trim()
          : ''
        blocks.push({ type: 'tool', name, detail, seq: evt.sequenceNumber })
      } else if (evt.source === 'system') {
        const text = evt.line ?? ''
        // "Agent thinking" — only show if it's the very last event (still thinking)
        if (text.includes('Agent thinking')) {
          if (isLast) {
            flushMd()
            blocks.push({ type: 'system', text, seq: evt.sequenceNumber })
          }
          // Otherwise skip — it's just noise between tool calls
          continue
        }
        // "Step done" with reason "tool-calls" — skip, tool block already shows this
        if (text.includes('Step done') && text.includes('tool-calls')) {
          continue
        }
        flushMd()
        blocks.push({
          type: 'system',
          text,
          seq: evt.sequenceNumber,
        })
      } else {
        // stdout text → accumulate into markdown
        if (!mdBuffer) mdSeq = evt.sequenceNumber
        mdBuffer += (evt.line ?? '') + '\n'
      }
    }
  }
  flushMd()
  return blocks
}

// ── Block renderers ──

function EventBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'stage_start':
      return (
        <div className="flex items-center gap-3 py-3 px-4 rounded-lg bg-accent-indigo/8 border border-accent-indigo/20">
          <div className="w-8 h-8 rounded-lg bg-accent-indigo/15 flex items-center justify-center">
            <Cpu className="w-4 h-4 text-accent-indigo" />
          </div>
          <div>
            <p className="text-sm font-semibold text-accent-indigo">
              {block.name}
            </p>
            <p className="text-[11px] text-text-muted font-mono">
              agent: {block.agent}
            </p>
          </div>
        </div>
      )

    case 'stage_done':
      return (
        <div
          className={`flex items-center gap-3 py-3 px-4 rounded-lg border ${
            block.error
              ? 'bg-accent-red/8 border-accent-red/20'
              : 'bg-accent-green/8 border-accent-green/20'
          }`}
        >
          {block.error ? (
            <XCircle className="w-5 h-5 text-accent-red" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-accent-green" />
          )}
          <p
            className={`text-sm font-medium ${block.error ? 'text-accent-red' : 'text-accent-green'}`}
          >
            Stage {block.error ? 'failed' : 'completed'}
            {block.duration != null &&
              ` in ${(block.duration / 1000).toFixed(1)}s`}
          </p>
        </div>
      )

    case 'tool':
      return <ToolBlock name={block.name} detail={block.detail} />

    case 'system':
      return <SystemBlock text={block.text} />

    case 'markdown':
      return <MarkdownBlock content={block.content} />
  }
}

function ToolBlock({ name, detail }: { name: string; detail: string }) {
  const iconMap: Record<string, typeof Wrench> = {
    read: FileCode,
    write: FileCode,
    edit: FileCode,
    bash: Terminal,
    glob: FileCode,
    grep: FileCode,
    todowrite: Hash,
  }
  const Icon = iconMap[name] ?? Wrench

  return (
    <div className="flex items-center gap-2.5 py-2 px-3 rounded-md bg-accent-amber/6 border border-accent-amber/15 text-xs">
      <Icon className="w-3.5 h-3.5 text-accent-amber flex-shrink-0" />
      <span className="font-mono font-medium text-accent-amber">{name}</span>
      {detail && (
        <span className="text-text-muted truncate">{detail}</span>
      )}
      <CheckCircle2 className="w-3 h-3 text-accent-amber/40 ml-auto flex-shrink-0" />
    </div>
  )
}

function SystemBlock({ text }: { text: string }) {
  if (text.includes('Agent thinking')) {
    return (
      <div className="flex items-center gap-2 py-1.5 text-xs text-text-muted">
        <Loader2 className="w-3 h-3 animate-spin" />
        <span>Thinking...</span>
      </div>
    )
  }
  if (text.includes('Step done')) {
    const tokensMatch = text.match(/tokens:\s*(\d+)/)
    const reasonMatch = text.match(/\((\w[\w-]*)\)/)
    return (
      <div className="flex items-center gap-2 py-1 text-[11px] text-text-muted font-mono">
        <span className="w-1 h-1 rounded-full bg-text-muted" />
        {reasonMatch && <span>{reasonMatch[1]}</span>}
        {tokensMatch && (
          <span className="text-text-muted/60">
            {Number(tokensMatch[1]).toLocaleString()} tokens
          </span>
        )}
      </div>
    )
  }
  return (
    <div className="text-xs text-text-muted py-1 font-mono">{text}</div>
  )
}

function MarkdownBlock({ content }: { content: string }) {
  return (
    <div className="prose prose-invert prose-sm max-w-none [&_p]:text-text-primary [&_p]:leading-relaxed [&_li]:text-text-primary [&_strong]:text-text-primary [&_h1]:text-text-primary [&_h2]:text-text-primary [&_h3]:text-text-primary [&_h1]:text-lg [&_h2]:text-base [&_h3]:text-sm [&_h1]:mt-4 [&_h2]:mt-3 [&_h3]:mt-2 [&_p]:my-1.5 [&_ul]:my-1.5 [&_ol]:my-1.5 [&_li]:my-0.5 [&_table]:text-xs [&_th]:px-3 [&_th]:py-1.5 [&_td]:px-3 [&_td]:py-1.5 [&_th]:bg-bg-tertiary [&_th]:text-text-secondary [&_th]:font-medium [&_td]:border-border [&_hr]:border-border [&_hr]:my-3 [&_a]:text-accent-indigo [&_blockquote]:border-accent-indigo/30 [&_blockquote]:text-text-secondary">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '')
            const code = String(children).replace(/\n$/, '')

            if (match) {
              return (
                <SyntaxHighlighter
                  style={oneDark}
                  language={match[1]}
                  PreTag="div"
                  customStyle={{
                    margin: '8px 0',
                    borderRadius: '8px',
                    fontSize: '12px',
                    border: '1px solid #2a2a3a',
                  }}
                >
                  {code}
                </SyntaxHighlighter>
              )
            }

            // Inline code
            return (
              <code
                className="px-1.5 py-0.5 rounded bg-bg-tertiary text-accent-indigo text-xs font-mono"
                {...props}
              >
                {children}
              </code>
            )
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-2 rounded-lg border border-border">
                <table className="w-full">{children}</table>
              </div>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
