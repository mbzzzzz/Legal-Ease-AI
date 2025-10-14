import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

export interface GeminiChatRequest {
  prompt: string
  documentText?: string
  type?: 'general' | 'contract_analysis' | 'contract_chat' | 'clause_extraction' | 'contract_summary'
  clauseTypes?: string[]
}

export interface GeminiChatResponse {
  success: boolean
  response: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  type: string
  timestamp: string
}

export interface GeminiStreamEvent {
  type: 'start' | 'chunk' | 'complete' | 'error'
  content?: string
  message?: string
  progress?: number
  usage?: any
}

export async function chatWithGemini(request: GeminiChatRequest): Promise<GeminiChatResponse> {
  try {
    const response = await axios.post(`${API_BASE_URL}/ai-chat`, request, {
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 60000, // 60 second timeout
    })

    return response.data
  } catch (error: any) {
    console.error('Gemini chat error:', error.response?.data || error.message)
    throw new Error(error.response?.data?.message || 'Failed to get AI response')
  }
}

export async function* streamChatWithGemini(request: GeminiChatRequest): AsyncGenerator<GeminiStreamEvent, void, unknown> {
  try {
    const response = await fetch(`${API_BASE_URL}/ai-chat-stream`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const reader = response.body?.getReader()
    if (!reader) {
      throw new Error('No response body reader available')
    }

    const decoder = new TextDecoder()
    let buffer = ''

    try {
      while (true) {
        const { done, value } = await reader.read()
        
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || '' // Keep incomplete line in buffer

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6) // Remove 'data: ' prefix
            
            if (data === '[DONE]') {
              return
            }

            try {
              const event: GeminiStreamEvent = JSON.parse(data)
              yield event
            } catch (parseError) {
              console.warn('Failed to parse SSE event:', data)
            }
          }
        }
      }
    } finally {
      reader.releaseLock()
    }
  } catch (error: any) {
    console.error('Gemini stream error:', error)
    yield {
      type: 'error',
      message: error.message || 'Failed to stream AI response'
    }
  }
}

// Helper functions for specific use cases
export async function analyzeContract(documentText: string, specificQuestion?: string): Promise<GeminiChatResponse> {
  return chatWithGemini({
    prompt: specificQuestion || 'Please analyze this contract and identify any potential issues or risks.',
    documentText,
    type: 'contract_analysis'
  })
}

export async function chatWithContract(documentText: string, question: string): Promise<GeminiChatResponse> {
  return chatWithGemini({
    prompt: question,
    documentText,
    type: 'contract_chat'
  })
}

export async function getGeneralLegalAdvice(question: string): Promise<GeminiChatResponse> {
  return chatWithGemini({
    prompt: question,
    type: 'general'
  })
}

export async function extractContractClauses(documentText: string, clauseTypes: string[] = ['payment', 'termination', 'liability', 'confidentiality']): Promise<GeminiChatResponse> {
  return chatWithGemini({
    prompt: 'Extract and analyze the specified clause types.',
    documentText,
    type: 'clause_extraction',
    clauseTypes
  })
}

export async function summarizeContract(documentText: string): Promise<GeminiChatResponse> {
  return chatWithGemini({
    prompt: 'Provide a comprehensive summary of this contract.',
    documentText,
    type: 'contract_summary'
  })
}

// Streaming versions
export async function* streamAnalyzeContract(documentText: string, specificQuestion?: string): AsyncGenerator<GeminiStreamEvent, void, unknown> {
  yield* streamChatWithGemini({
    prompt: specificQuestion || 'Please analyze this contract and identify any potential issues or risks.',
    documentText,
    type: 'contract_analysis'
  })
}

export async function* streamChatWithContract(documentText: string, question: string): AsyncGenerator<GeminiStreamEvent, void, unknown> {
  yield* streamChatWithGemini({
    prompt: question,
    documentText,
    type: 'contract_chat'
  })
}
