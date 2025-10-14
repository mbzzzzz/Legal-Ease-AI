export type AnalyzeIssue = { id: string; title: string; severity: 'high' | 'medium' | 'low'; detail?: string }

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}/${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  })
  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(errorText || `HTTP ${res.status}`)
  }
  return res.json()
}

export async function uploadFile(file: File, token?: string): Promise<{ key: string }> {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    body: form,
  })
  if (!res.ok) {
    const errorText = await res.text()
    throw new Error(errorText || 'Upload failed')
  }
  return res.json()
}

export function analyze(key: string, token?: string) {
  return request<{ issues: AnalyzeIssue[] }>('analyze', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } as any : undefined,
    body: JSON.stringify({ key }),
  })
}

export function annotate(key: string, issues: AnalyzeIssue[], token?: string) {
  return request<{ key: string }>('annotate', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } as any : undefined,
    body: JSON.stringify({ key, issues }),
  })
}

export function chat(question: string, context?: string, token?: string) {
  return request<{ answer: string }>('ai-chat', {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } as any : undefined,
    body: JSON.stringify({ 
      prompt: question, 
      documentText: context,
      type: context ? 'contract_chat' : 'general'
    }),
  })
}

export function downloadUrl(key: string) {
  return `${API_BASE}/download?key=${encodeURIComponent(key)}`
}