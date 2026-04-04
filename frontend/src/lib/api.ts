import type {
  Pipeline,
  Customer,
  ClassifyResult,
  ClarifyQA,
  ClarifyResponse,
  AgentDef,
  AgentConfig,
  PipelineStats,
  StartPipelineResponse,
  StageInfo,
  UsageInfo,
  OpenCodeInfo,
} from '../types'

const BASE = ''

async function fetchJSON<T>(url: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(BASE + url, {
    headers: { 'Content-Type': 'application/json', ...opts?.headers },
    ...opts,
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(body.error || res.statusText)
  }
  return res.json()
}

// Pipeline
export async function startPipeline(data: {
  customerId: string
  query: string
  projectDir: string
  forcePipeline?: string | null
  customStages?: string[]
  isExistingProject?: boolean
}): Promise<StartPipelineResponse> {
  return fetchJSON('/pipeline/start', { method: 'POST', body: JSON.stringify(data) })
}

export async function pausePipeline(correlationId: string) {
  return fetchJSON('/pipeline/pause', {
    method: 'POST',
    body: JSON.stringify({ correlationId }),
  })
}

export async function resumePipeline(correlationId: string) {
  return fetchJSON('/pipeline/resume', {
    method: 'POST',
    body: JSON.stringify({ correlationId }),
  })
}

export async function addContextNote(correlationId: string, note: string) {
  return fetchJSON('/pipeline/context', {
    method: 'POST',
    body: JSON.stringify({ correlationId, note }),
  })
}

export async function getPipelineStatus(correlationId: string): Promise<{
  correlationId: string
  pipeline: string
  status: string
  currentStageIndex: number
  totalStages: number
  stages: StageInfo[]
  gitBranch: string
  isExistingProject: boolean
  createdAt: string
  usage: UsageInfo
}> {
  return fetchJSON(`/pipeline/status?correlationId=${correlationId}`)
}

export async function listPipelines(params: {
  customerId?: string
  status?: string
  limit?: number
  offset?: number
}): Promise<{ pipelines: Pipeline[]; total: number }> {
  const qs = new URLSearchParams()
  if (params.customerId) qs.set('customerId', params.customerId)
  if (params.status) qs.set('status', params.status)
  if (params.limit) qs.set('limit', params.limit.toString())
  if (params.offset) qs.set('offset', params.offset.toString())
  return fetchJSON(`/pipeline/list?${qs}`)
}

export async function getPipelineStats(customerId?: string): Promise<PipelineStats> {
  const qs = customerId ? `?customerId=${customerId}` : ''
  return fetchJSON(`/pipeline/stats${qs}`)
}

// Clarify & Classify
export async function clarifyQuery(query: string, context: ClarifyQA[]): Promise<ClarifyResponse> {
  return fetchJSON('/pipeline/clarify', { method: 'POST', body: JSON.stringify({ query, context }) })
}

export async function classifyQuery(query: string): Promise<ClassifyResult> {
  return fetchJSON('/classify', { method: 'POST', body: JSON.stringify({ query }) })
}

// Agents
export async function getAvailableAgents(customerId: string): Promise<{
  customerId: string
  tier: string
  agents: AgentDef[]
}> {
  return fetchJSON(`/agents/available?customerId=${customerId}`)
}

export async function listAgents(): Promise<AgentConfig[]> {
  return fetchJSON('/agents')
}

export async function updateAgent(
  agentId: string,
  data: { enabled?: boolean; model?: string; role?: string; description?: string },
): Promise<AgentConfig> {
  return fetchJSON(`/agents/${agentId}`, { method: 'PUT', body: JSON.stringify(data) })
}

// OpenCode info (model, MCPs)
export async function getOpenCodeInfo(): Promise<OpenCodeInfo> {
  return fetchJSON('/opencode/info')
}

// Customers
export async function listCustomers(): Promise<{ customers: Customer[] }> {
  return fetchJSON('/customers')
}

export async function createCustomer(data: {
  customerId: string
  name: string
  tier: string
}): Promise<Customer> {
  return fetchJSON('/customers', { method: 'POST', body: JSON.stringify(data) })
}
