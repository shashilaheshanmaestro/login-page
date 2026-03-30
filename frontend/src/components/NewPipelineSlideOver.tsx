import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X, Sparkles, ArrowRight, Loader2, AlertTriangle,
  MessageSquare, ChevronLeft, FolderOpen, Check,
} from 'lucide-react'
import { useMutation, useQuery } from '@tanstack/react-query'
import { clarifyQuery, classifyQuery, startPipeline, listCustomers } from '../lib/api'
import { useNavigate } from 'react-router-dom'
import type { ClassifyResult, ClarifyQA } from '../types'
import toast from 'react-hot-toast'

type Step = 'input' | 'clarify' | 'classify'

export default function NewPipelineSlideOver({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const navigate = useNavigate()

  // Step 1 state
  const [step, setStep] = useState<Step>('input')
  const [customerId, setCustomerId] = useState('')
  const [projectDir, setProjectDir] = useState('')
  const [query, setQuery] = useState('')
  const [isExistingProject, setIsExistingProject] = useState(false)

  // Step 2 — clarify chat
  const [clarifyContext, setClarifyContext] = useState<ClarifyQA[]>([])
  const [pendingQuestions, setPendingQuestions] = useState<string[]>([])
  const [currentAnswer, setCurrentAnswer] = useState('')
  const [enrichedQuery, setEnrichedQuery] = useState('')
  const chatEndRef = useRef<HTMLDivElement>(null)

  // Step 3 — classify
  const [classified, setClassified] = useState<ClassifyResult | null>(null)
  const [enabledStages, setEnabledStages] = useState<Record<string, boolean>>({})

  const { data: customersData } = useQuery({
    queryKey: ['customers'],
    queryFn: listCustomers,
  })

  // Scroll chat to bottom on new messages
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [clarifyContext, pendingQuestions])

  // Kick off clarify flow from step 1
  const clarifyMutation = useMutation({
    mutationFn: (context: ClarifyQA[]) => clarifyQuery(query, context),
    onSuccess: (data) => {
      if (data.ready) {
        setEnrichedQuery(data.enrichedQuery)
        classifyMutation.mutate(data.enrichedQuery)
      } else {
        setPendingQuestions(data.questions)
        setStep('clarify')
      }
    },
    onError: (err: Error) => toast.error(err.message),
  })

  // Classify after context is gathered
  const classifyMutation = useMutation({
    mutationFn: (q: string) => classifyQuery(q),
    onSuccess: (data) => {
      setClassified(data)
      const enabled: Record<string, boolean> = {}
      data.stages.forEach((s) => { enabled[s.agentId] = s.enabled })
      setEnabledStages(enabled)
      setStep('classify')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  // Submit an answer in clarify chat
  const submitAnswer = () => {
    const answer = currentAnswer.trim()
    if (!answer || pendingQuestions.length === 0) return

    const newQAs: ClarifyQA[] = pendingQuestions.map((q) => ({ question: q, answer }))
    const newContext = [...clarifyContext, ...newQAs]
    setClarifyContext(newContext)
    setPendingQuestions([])
    setCurrentAnswer('')
    clarifyMutation.mutate(newContext)
  }

  const skipClarify = () => {
    const eq = enrichedQuery || buildEnrichedQuery(query, clarifyContext)
    setEnrichedQuery(eq)
    classifyMutation.mutate(eq)
  }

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
        query: enrichedQuery || query,
        projectDir,
        forcePipeline: classified?.pipeline,
        customStages: selectedStages.length < (classified?.stages.length ?? 0) ? selectedStages : undefined,
        isExistingProject,
      })
    },
    onSuccess: (data) => {
      onClose()
      reset()
      navigate(`/pipeline/${data.correlationId}`)
      toast.success('Pipeline started')
    },
    onError: (err: Error) => toast.error(err.message),
  })

  const reset = () => {
    setStep('input')
    setQuery('')
    setProjectDir('')
    setIsExistingProject(false)
    setClassified(null)
    setClarifyContext([])
    setPendingQuestions([])
    setCurrentAnswer('')
    setEnrichedQuery('')
  }

  const isAnalyzing = clarifyMutation.isPending || classifyMutation.isPending

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-[540px] bg-bg-secondary border-l border-border flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
              <div className="flex items-center gap-2">
                {step !== 'input' && (
                  <button
                    onClick={() => setStep(step === 'classify' ? 'clarify' : 'input')}
                    className="p-1.5 rounded-lg hover:bg-bg-tertiary text-text-muted hover:text-text-primary transition-colors mr-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                )}
                <Sparkles className="w-5 h-5 text-accent-indigo" />
                <h2 className="text-lg font-semibold text-text-primary">New Pipeline</h2>
                <span className="text-xs px-2 py-0.5 rounded-full bg-bg-tertiary text-text-muted font-mono">
                  {step === 'input' ? '1/3 Setup' : step === 'clarify' ? '2/3 Context' : '3/3 Start'}
                </span>
              </div>
              <button
                onClick={() => { onClose(); reset() }}
                className="p-2 rounded-lg hover:bg-bg-tertiary transition-colors text-text-muted hover:text-text-primary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Step 1 — Input */}
            <AnimatePresence mode="wait">
              {step === 'input' && (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex-1 overflow-y-auto p-5 space-y-5"
                >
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
                    <div className="relative">
                      <FolderOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-text-muted" />
                      <input
                        type="text"
                        value={projectDir}
                        onChange={(e) => setProjectDir(e.target.value)}
                        placeholder="/projects/my-app"
                        className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm font-mono focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted"
                      />
                    </div>
                    {/* Existing project toggle */}
                    <button
                      onClick={() => setIsExistingProject((v) => !v)}
                      className="mt-2 flex items-center gap-2 text-xs text-text-secondary hover:text-text-primary transition-colors"
                    >
                      <div className={`w-8 h-4 rounded-full transition-colors relative ${isExistingProject ? 'bg-accent-indigo' : 'bg-bg-tertiary border border-border'}`}>
                        <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-transform ${isExistingProject ? 'translate-x-4' : 'translate-x-0.5'}`} />
                      </div>
                      Existing project — build on top of current code
                    </button>
                  </div>

                  {/* Query */}
                  <div>
                    <label className="block text-xs font-medium text-text-secondary mb-2 uppercase tracking-wider">
                      What do you want to build?
                    </label>
                    <textarea
                      value={query}
                      onChange={(e) => { setQuery(e.target.value); setClassified(null) }}
                      rows={6}
                      placeholder="Build a real-time chat feature with WebSocket support..."
                      className="w-full px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm font-mono focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted resize-none"
                    />
                  </div>

                  <button
                    onClick={() => clarifyMutation.mutate([])}
                    disabled={!query.trim() || !customerId || !projectDir || isAnalyzing}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <MessageSquare className="w-4 h-4" />}
                    Analyze & Refine Query
                  </button>
                </motion.div>
              )}

              {/* Step 2 — Clarify chat */}
              {step === 'clarify' && (
                <motion.div
                  key="clarify"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex-1 flex flex-col overflow-hidden"
                >
                  <div className="flex-1 overflow-y-auto p-5 space-y-4">
                    {/* Original query */}
                    <div className="rounded-lg bg-bg-tertiary border border-border p-3">
                      <p className="text-[10px] uppercase tracking-wider text-text-muted mb-1">Your query</p>
                      <p className="text-sm text-text-primary font-mono">{query}</p>
                    </div>

                    {/* Previous Q&A pairs */}
                    {clarifyContext.map((qa, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex gap-2">
                          <div className="w-6 h-6 rounded-full bg-accent-indigo/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <Sparkles className="w-3 h-3 text-accent-indigo" />
                          </div>
                          <div className="rounded-lg bg-accent-indigo/5 border border-accent-indigo/20 px-3 py-2 text-sm text-text-primary flex-1">
                            {qa.question}
                          </div>
                        </div>
                        <div className="flex gap-2 flex-row-reverse">
                          <div className="w-6 h-6 rounded-full bg-bg-tertiary border border-border flex items-center justify-center flex-shrink-0 mt-0.5 text-[10px] text-text-muted">
                            U
                          </div>
                          <div className="rounded-lg bg-bg-tertiary border border-border px-3 py-2 text-sm text-text-primary flex-1 text-right">
                            {qa.answer}
                          </div>
                        </div>
                      </div>
                    ))}

                    {/* Current pending questions */}
                    {pendingQuestions.length > 0 && (
                      <div className="space-y-2">
                        {pendingQuestions.map((q, i) => (
                          <div key={i} className="flex gap-2">
                            <div className="w-6 h-6 rounded-full bg-accent-indigo/15 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <Sparkles className="w-3 h-3 text-accent-indigo" />
                            </div>
                            <div className="rounded-lg bg-accent-indigo/5 border border-accent-indigo/20 px-3 py-2 text-sm text-text-primary flex-1">
                              {q}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {isAnalyzing && (
                      <div className="flex gap-2 items-center text-text-muted text-xs">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Thinking...
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Answer input */}
                  {pendingQuestions.length > 0 && !isAnalyzing && (
                    <div className="p-4 border-t border-border flex-shrink-0 space-y-3">
                      <textarea
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitAnswer() } }}
                        rows={3}
                        placeholder="Type your answer... (Enter to submit)"
                        className="w-full px-3 py-2.5 rounded-lg bg-bg-tertiary border border-border text-text-primary text-sm focus:outline-none focus:border-accent-indigo transition-colors placeholder:text-text-muted resize-none"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={submitAnswer}
                          disabled={!currentAnswer.trim()}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ArrowRight className="w-4 h-4" />
                          Submit Answer
                        </button>
                        <button
                          onClick={skipClarify}
                          className="px-4 py-2.5 rounded-lg border border-border text-text-secondary text-sm hover:text-text-primary hover:border-text-secondary transition-colors"
                        >
                          Skip
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              )}

              {/* Step 3 — Classify + Start */}
              {step === 'classify' && classified && (
                <motion.div
                  key="classify"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex-1 overflow-y-auto p-5 space-y-4"
                >
                  {/* Enriched query preview */}
                  {enrichedQuery && enrichedQuery !== query && (
                    <div className="rounded-lg bg-bg-tertiary border border-border p-3">
                      <p className="text-[10px] uppercase tracking-wider text-text-muted mb-1.5">Enriched query</p>
                      <p className="text-xs text-text-secondary font-mono whitespace-pre-wrap leading-relaxed">{enrichedQuery}</p>
                    </div>
                  )}

                  {/* Classification result */}
                  <div className="rounded-lg border border-accent-indigo/30 bg-accent-indigo/5 p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-accent-indigo uppercase tracking-wide">
                        {classified.pipeline.replace('-', ' ')}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        classified.confidence > 0.8
                          ? 'bg-accent-green/10 text-accent-green'
                          : classified.confidence > 0.5
                            ? 'bg-accent-amber/10 text-accent-amber'
                            : 'bg-accent-red/10 text-accent-red'
                      }`}>
                        {(classified.confidence * 100).toFixed(0)}% confidence
                      </span>
                    </div>
                    <p className="text-xs text-text-secondary">{classified.reason}</p>
                    <div>
                      <p className="text-[10px] text-text-muted mb-2 uppercase tracking-wider">Click to enable/disable stages</p>
                      <div className="flex flex-wrap gap-2">
                        {classified.stages.map((s, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <button
                              onClick={() => toggleStage(s.agentId)}
                              className={`text-xs px-2.5 py-1.5 rounded-md font-mono transition-all ${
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
                  </div>

                  {/* Existing project badge */}
                  {isExistingProject && (
                    <div className="flex items-center gap-2 text-xs text-accent-indigo bg-accent-indigo/5 border border-accent-indigo/20 rounded-lg px-3 py-2">
                      <Check className="w-3.5 h-3.5" />
                      Building on existing project — codebase context will be injected
                    </div>
                  )}

                  {classified.confidence < 0.5 && (
                    <div className="flex items-center gap-2 text-xs text-accent-amber">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Low confidence — consider refining your query
                    </div>
                  )}

                  <button
                    onClick={() => startMutation.mutate()}
                    disabled={
                      !customerId || !projectDir || startMutation.isPending ||
                      !Object.values(enabledStages).some(Boolean)
                    }
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-accent-indigo text-white text-sm font-medium hover:bg-accent-indigo/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {startMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
                    Start Pipeline
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

function buildEnrichedQuery(query: string, context: ClarifyQA[]): string {
  if (context.length === 0) return query
  const lines = context.map((qa) => `- ${qa.question}: ${qa.answer}`).join('\n')
  return `${query}\n\nAdditional context:\n${lines}`
}
