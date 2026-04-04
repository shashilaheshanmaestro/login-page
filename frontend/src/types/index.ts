export interface Customer {
  id: string
  customerId: string
  name: string
  tier: 'vip' | 'pro'
  createdAt: string
  updatedAt: string
}

export interface Pipeline {
  id: string
  correlationId: string
  customerId: string
  tier: string
  pipelineTemplate: string
  projectDir: string
  status: PipelineStatus
  currentStageIndex: number
  totalStages: number
  pausedAt?: string
  resumedAt?: string
  completedAt?: string
  errorAt?: string
  errorMessage?: string
  gitBranch: string
  linearProjectId?: string
  githubPrUrl?: string
  isExistingProject?: boolean
  contextNotes?: string[]
  createdAt: string
  updatedAt: string
}

export type PipelineStatus = 'queued' | 'running' | 'paused' | 'done' | 'error'

export interface UsageInfo {
  totalCost: number
  totalTokens: number
  inputTokens: number
  outputTokens: number
}

export interface StageInfo {
  index: number
  name: string
  agent: string
  status: 'pending' | 'running' | 'completed' | 'error' | 'paused'
  durationMs?: number
  cost?: number
  totalTokens?: number
  inputTokens?: number
  outputTokens?: number
}

export interface PipelineEvent {
  correlationId: string
  sequenceNumber: number
  eventType: EventType
  stageIndex: number
  stageName?: string
  agentId: string
  source?: 'stdout' | 'stderr'
  line?: string
  timestamp: string
  totalStages?: number
  durationMs?: number
  outputFile?: string
  pausedAfterStage?: number
  message?: string
  githubPrUrl?: string
  totalDurationMs?: number
}

export type EventType =
  | 'pipeline_start'
  | 'stage_start'
  | 'output'
  | 'stage_done'
  | 'pipeline_paused'
  | 'pipeline_resumed'
  | 'pipeline_done'
  | 'pipeline_error'
  | 'system'

export interface ClassifyResult {
  pipeline: string
  confidence: number
  reason: string
  stages: { name: string; agentId: string; enabled: boolean }[]
}

export interface ClarifyQA {
  question: string
  answer: string
}

export interface ClarifyResponse {
  ready: boolean
  questions: string[]
  enrichedQuery: string
}

export interface AgentDef {
  id: string
  role: string
  model: string
  description: string
}

export interface AgentConfig {
  id: string
  agentId: string
  role: string
  model: string
  description: string
  required: boolean
  enabled: boolean
  order: number
  tierAccess: string[]
  createdAt: string
  updatedAt: string
}

export interface PipelineStats {
  active: number
  paused: number
  completedToday: number
  totalDone: number
  errors: number
}

export interface StartPipelineResponse {
  correlationId: string
  pipeline: string
  stages: string[]
  confidence: number
  streamUrl: string
}

export interface McpServer {
  name: string
  type?: string
  command?: string
}

export interface OpenCodeInfo {
  model: string
  mcpServers: McpServer[]
  configPath: string
  error?: string
}
