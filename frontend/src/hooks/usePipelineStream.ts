import { useEffect, useRef, useCallback } from 'react'
import type { PipelineEvent } from '../types'
import { usePipelineStore } from '../store/pipeline'

export function usePipelineStream(correlationId: string | null) {
  const wsRef = useRef<WebSocket | null>(null)
  const reconnectTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const processEvent = usePipelineStore((s) => s.processEvent)
  const lastSeqRef = useRef(0)

  const connect = useCallback(() => {
    if (!correlationId) return

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const host = window.location.host
    const lastSeq = lastSeqRef.current
    const url = `${protocol}//${host}/pipeline/stream?correlationId=${correlationId}${lastSeq ? `&lastSeq=${lastSeq}` : ''}`

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onmessage = (e) => {
      try {
        const event: PipelineEvent = JSON.parse(e.data)
        lastSeqRef.current = event.sequenceNumber
        processEvent(correlationId, event)
      } catch {
        // ignore malformed messages
      }
    }

    ws.onclose = () => {
      // Reconnect after 2s
      reconnectTimer.current = setTimeout(() => {
        connect()
      }, 2000)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [correlationId, processEvent])

  useEffect(() => {
    connect()
    return () => {
      clearTimeout(reconnectTimer.current)
      wsRef.current?.close()
    }
  }, [connect])

  const disconnect = useCallback(() => {
    clearTimeout(reconnectTimer.current)
    wsRef.current?.close()
    wsRef.current = null
  }, [])

  return { disconnect }
}
