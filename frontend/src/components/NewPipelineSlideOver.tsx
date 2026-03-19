import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, ArrowRight, Loader2, AlertTriangle } from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { classifyQuery, startPipeline, listCustomers } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import type { ClassifyResult } from '../types'
import toast from 'react-hot-toast'

export default function NewPipelineSlideOver({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()
  const [customerId, setCustomerId] = useState('')
  const [projectDir, setProjectDir] = useState('')
  const [query, setQuery] = useState('')
  const [classified, setClassified] = useState<ClassifyResult | null>(null)
  const [enabledStages, setEnabledStages] = useState<Record<string, boolean>>({})

  const { data: customersData } = useQuery({
    queryKey: ['customers'],
    queryFn: listCustomers,
  })

  const classifyMutation = useMutation({
    mutationFn: () => classifyQuery(query),
    onSuccess: (data) => {
      setClassified(data)
      // Initialize enabled stages from classification
      const enabled: Record<string, boolean> = {}
      data.stages.forEach((s) => { enabled[s.agentId] = s.enabled })
      setEnabledStages(enabled)
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const toggleStage = (agentId: string) => {
    setEnabledStages((prev) => ({ ...prev, [agentId]: !prev[agentId] }))
  }

  const startMutation = useMutation({
    mutationFn: () => {
      const selectedStages = classified?.stages
        .filter((s) => enabledStages[s.agentId])
        .map((s) => s.agentId) ?? []
      return startPipeline({
        customerId,
        query,
        projectDir,
        forcePipeline: classified?.pipeline,
        customStages: selectedStages.length < (classified?.stages.length ?? 0) ? selectedStages : undefined,
      })
    },
    onSuccess: (data) => {
      onClose()
      navigate(`/pipeline/${data.correlationId}`)
      toast.success('Pipeline started')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const reset = () => {
    setClassified(null)
    setQuery('')
    setProjectDir('')
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-[520px] bg-bg-secondary border-l border-border overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-border">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent-indigo" />
                <h2 className="text-lg font-semibold text-text-primary">
                  New Pipeline
                </h2>
              </div>
              <button
                onClick={() => {
                  onClose()
                  reset()
                }}
                className="p-2 rounded-lg hover:bg-bg-tertiary transition-colors text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Form */}
            <div className="p-5 space-y-5">
              {/* Customer */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                  Customer
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm focus:outline-none focus:border-accent-indigo transition-colors"
                >
                  <option value="">Select customer...</option>
                  {customersData?.customers?.map((c) => (
                    <option key={c.customerId} value={c.customerId}>
                      {c.name} ({c.tier.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Project Dir */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                  Project Directory
                </label>
                <input
                  type="text"
                  value={projectDir}
                  onChange={(e) => setProjectDir(e.target.value)}
                  placeholder="/projects/my-app"
                  className="w-full px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm font-mono focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted"
                />
              </div>

              {/* Query */}
              <div>
                <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                  What do you want to do?
                </label>
                <textarea
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setClassified(null)
                  }}
                  rows={5}
                  placeholder="Fix the nil pointer crash in payment service..."
                  className="w-full px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm font-mono focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted resize-none"
                />
              </div>

              {/* Classify button */}
              {!classified && (
                <button
                  onClick={() => classifyMutation.mutate()}
                  disabled={
                    !query.trim() || classifyMutation.isPending
                  }
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm font-medium hover:border-accent-indigo hover:text-accent-indigo transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {classifyMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Classify Query
                </button>
              )}

              {/* Classification Result */}
              {classified && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div className="rounded-lg border border-accent-indigo/30 bg-accent-indigo/5 p-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-accent-indigo uppercase">
                        {classified.pipeline.replace('-', ' ')}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          classified.confidence > 0.8
                            ? 'bg-accent-green/10 text-accent-green'
                            : classified.confidence > 0.5
                              ? 'bg-accent-amber/10 text-accent-amber'
                              : 'bg-accent-red/10 text-accent-red'
                        }`}
                      >
                        {(classified.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>

                    <p className="text-xs text-text-secondary mb-3">
                      {classified.reason}
                    </p>

                    {/* Stages — click to toggle */}
                    <p className="text-[10px] text-text-muted mb-2 uppercase tracking-wider">
                      Click stages to enable/disable
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {classified.stages.map((s, i) => (
                        <div key={i} className="flex items-center gap-1.5">
                          <button
                            onClick={() => toggleStage(s.agentId)}
                            className={`text-xs px-2.5 py-1.5 rounded-md font-mono transition-all cursor-pointer ${
                              enabledStages[s.agentId]
                                ? 'bg-accent-indigo/15 text-accent-indigo border border-accent-indigo/30'
                                : 'bg-bg-tertiary/50 text-text-muted line-through border border-transparent opacity-50'
                            }`}
                          >
                            {s.agentId}
                          </button>
                          {i < classified.stages.length - 1 && enabledStages[s.agentId] && (
                            <ArrowRight className="w-3 h-3 text-text-muted" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {classified.confidence < 0.5 && (
                    <div className="flex items-center gap-2 text-xs text-accent-amber">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Low confidence — consider refining your query
                    </div>
                  )}

                  {/* Start button */}
                  <button
                    onClick={() => startMutation.mutate()}
                    disabled={
                      !customerId ||
                      !projectDir ||
                      startMutation.isPending ||
                      !Object.values(enabledStages).some(Boolean)
                    }
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {startMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ArrowRight className="w-4 h-4" />
                    )}
                    Start Pipeline
                  </button>
                </motion.div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
