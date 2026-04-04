import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Bot, Lock, Pencil, X, Check, ChevronDown } from 'lucide-react'
import toast from 'react-hot-toast'
import { listAgents, updateAgent } from '../lib/api'
import type { AgentConfig } from '../types'

const MODELS = [
  'claude-opus-4-5',
  'claude-sonnet-4-5',
  'claude-haiku-4-5',
  'claude-opus-4-6',
  'claude-sonnet-4-6',
]

const MODEL_COLORS: Record<string, string> = {
  'claude-opus-4-5': 'text-purple-400',
  'claude-opus-4-6': 'text-purple-400',
  'claude-sonnet-4-5': 'text-blue-400',
  'claude-sonnet-4-6': 'text-blue-400',
  'claude-haiku-4-5': 'text-green-400',
}

function Toggle({ checked, onChange, disabled }: { checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
      } ${checked ? 'bg-accent-indigo' : 'bg-bg-tertiary border border-border'}`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-4.5' : 'translate-x-0.5'
        }`}
      />
    </button>
  )
}

function EditRow({
  agent,
  onClose,
}: {
  agent: AgentConfig
  onClose: () => void
}) {
  const qc = useQueryClient()
  const [role, setRole] = useState(agent.role)
  const [model, setModel] = useState(agent.model)
  const [description, setDescription] = useState(agent.description)

  const { mutate, isPending } = useMutation({
    mutationFn: () => updateAgent(agent.agentId, { role, model, description }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['agents'] })
      toast.success(`${agent.agentId} updated`)
      onClose()
    },
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <div className="mt-3 pt-3 border-t border-border space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Role</label>
          <input
            className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-indigo"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </div>
        <div>
          <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Model</label>
          <div className="relative">
            <select
              className="w-full appearance-none bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-indigo pr-8"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              {MODELS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
            <ChevronDown className="absolute right-2 top-2.5 w-4 h-4 text-text-muted pointer-events-none" />
          </div>
        </div>
      </div>
      <div>
        <label className="text-[10px] text-text-muted uppercase tracking-wider mb-1 block">Description</label>
        <input
          className="w-full bg-bg-primary border border-border rounded-lg px-3 py-2 text-sm text-text-primary focus:outline-none focus:border-accent-indigo"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="flex gap-2 justify-end">
        <button
          onClick={onClose}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg border border-border text-text-secondary hover:text-text-primary transition-colors"
        >
          <X className="w-3 h-3" /> Cancel
        </button>
        <button
          onClick={() => mutate()}
          disabled={isPending}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-accent-indigo text-white hover:bg-accent-indigo/80 transition-colors disabled:opacity-50"
        >
          <Check className="w-3 h-3" /> {isPending ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}

function AgentCard({ agent }: { agent: AgentConfig }) {
  const qc = useQueryClient()
  const [editing, setEditing] = useState(false)

  const { mutate: toggle } = useMutation({
    mutationFn: (enabled: boolean) => updateAgent(agent.agentId, { enabled }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['agents'] }),
    onError: (e: Error) => toast.error(e.message),
  })

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-bg-secondary border rounded-xl p-4 transition-colors ${
        agent.enabled ? 'border-border' : 'border-border/40 opacity-60'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Icon */}
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
          agent.required
            ? 'bg-accent-indigo/15 text-accent-indigo'
            : 'bg-bg-tertiary text-text-secondary'
        }`}>
          <Bot className="w-4 h-4" />
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-text-primary font-mono">{agent.agentId}</span>
            {agent.required && (
              <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-accent-indigo/10 text-accent-indigo border border-accent-indigo/20">
                <Lock className="w-2.5 h-2.5" /> required
              </span>
            )}
            <div className="flex gap-1 ml-auto flex-wrap">
              {agent.tierAccess.map((t) => (
                <span key={t} className={`text-[10px] px-1.5 py-0.5 rounded border ${
                  t === 'vip'
                    ? 'border-yellow-500/30 text-yellow-400 bg-yellow-400/5'
                    : 'border-blue-500/30 text-blue-400 bg-blue-400/5'
                }`}>
                  {t.toUpperCase()}
                </span>
              ))}
            </div>
          </div>
          <p className="text-xs text-text-secondary mt-0.5">{agent.role}</p>
          <p className="text-xs text-text-muted mt-0.5 truncate">{agent.description}</p>
          <span className={`text-[11px] font-mono mt-1 inline-block ${MODEL_COLORS[agent.model] ?? 'text-text-muted'}`}>
            {agent.model}
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <button
            onClick={() => setEditing((v) => !v)}
            className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
            title="Edit"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <Toggle
            checked={agent.enabled}
            onChange={(v) => toggle(v)}
            disabled={agent.required}
          />
        </div>
      </div>

      {editing && <EditRow agent={agent} onClose={() => setEditing(false)} />}
    </motion.div>
  )
}

export default function Agents() {
  const { data: agents, isLoading } = useQuery({
    queryKey: ['agents'],
    queryFn: listAgents,
  })

  const required = agents?.filter((a) => a.required) ?? []
  const optional = agents?.filter((a) => !a.required) ?? []

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary">Agents</h1>
        <p className="text-sm text-text-muted mt-1">
          Manage which AI agents are active and configure their model and role.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-bg-secondary border border-border animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Required */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Lock className="w-3.5 h-3.5 text-accent-indigo" />
              <h2 className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                Required — always active
              </h2>
            </div>
            <div className="space-y-3">
              {required.map((a) => <AgentCard key={a.agentId} agent={a} />)}
            </div>
          </section>

          {/* Optional */}
          <section>
            <div className="flex items-center gap-2 mb-3">
              <Bot className="w-3.5 h-3.5 text-text-muted" />
              <h2 className="text-xs font-medium text-text-secondary uppercase tracking-wider">
                Optional — toggle per installation
              </h2>
            </div>
            <div className="space-y-3">
              {optional.map((a) => <AgentCard key={a.agentId} agent={a} />)}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
