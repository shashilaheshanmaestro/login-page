import { useEffect, useRef } from 'react'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import type { PipelineEvent } from '../types'

export default function AgentTerminal({
  events,
  isActive,
}: {
  events: PipelineEvent[]
  isActive: boolean
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const termRef = useRef<Terminal | null>(null)
  const fitRef = useRef<FitAddon | null>(null)
  const lastWrittenRef = useRef(0)

  useEffect(() => {
    if (!containerRef.current) return

    const term = new Terminal({
      theme: {
        background: '#0a0a0f',
        foreground: '#e4e4ef',
        cursor: '#6366f1',
        cursorAccent: '#0a0a0f',
        selectionBackground: '#6366f140',
        black: '#1a1a24',
        red: '#ef4444',
        green: '#22c55e',
        yellow: '#f59e0b',
        blue: '#3b82f6',
        magenta: '#a855f7',
        cyan: '#06b6d4',
        white: '#e4e4ef',
        brightBlack: '#5a5a70',
        brightRed: '#f87171',
        brightGreen: '#4ade80',
        brightYellow: '#fbbf24',
        brightBlue: '#60a5fa',
        brightMagenta: '#c084fc',
        brightCyan: '#22d3ee',
        brightWhite: '#ffffff',
      },
      fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      fontSize: 13,
      lineHeight: 1.5,
      cursorBlink: false,
      scrollback: 10000,
      convertEol: true,
    })

    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(containerRef.current)
    fit.fit()

    termRef.current = term
    fitRef.current = fit

    const resizeObserver = new ResizeObserver(() => {
      try {
        fit.fit()
      } catch {
        // ignore
      }
    })
    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
      term.dispose()
    }
  }, [])

  // Write new events
  useEffect(() => {
    const term = termRef.current
    if (!term) return

    const newEvents = events.slice(lastWrittenRef.current)
    for (const evt of newEvents) {
      if (evt.eventType === 'output' && evt.line != null) {
        const prefix =
          evt.source === 'stderr' ? '\x1b[31m' : ''
        const suffix = evt.source === 'stderr' ? '\x1b[0m' : ''
        term.writeln(prefix + evt.line + suffix)
      } else if (evt.eventType === 'stage_start') {
        term.writeln(
          `\x1b[36m━━━ Stage: ${evt.stageName} (${evt.agentId}) ━━━\x1b[0m`
        )
      } else if (evt.eventType === 'stage_done') {
        const dur = evt.durationMs ? ` in ${(evt.durationMs / 1000).toFixed(1)}s` : ''
        term.writeln(
          `\x1b[32m━━━ Stage complete${dur} ━━━\x1b[0m\r\n`
        )
      }
    }
    lastWrittenRef.current = events.length
  }, [events])

  // Fit on tab activation
  useEffect(() => {
    if (isActive) {
      setTimeout(() => fitRef.current?.fit(), 50)
    }
  }, [isActive])

  return (
    <div
      ref={containerRef}
      className="w-full h-full"
      style={{ padding: '8px' }}
    />
  )
}
