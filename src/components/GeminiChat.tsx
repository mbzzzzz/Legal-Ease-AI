import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSend, FiMessageCircle, FiLoader, FiCheck, FiX } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { chatWithGemini, streamChatWithGemini, GeminiStreamEvent } from '../lib/gemini'

type GeminiChatProps = {
  documentText?: string
  onAnalysisComplete?: (response: string) => void
  className?: string
}

export default function GeminiChat({ documentText, onAnalysisComplete, className = '' }: GeminiChatProps) {
  const [question, setQuestion] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [messages, setMessages] = useState<Array<{ id: string; type: 'user' | 'ai'; content: string; timestamp: Date }>>([])
  const [streamingResponse, setStreamingResponse] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, streamingResponse])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim() || isLoading) return

    const userMessage = question.trim()
    setQuestion('')
    setIsLoading(true)
    setIsStreaming(true)
    setStreamingResponse('')

    // Add user message
    const userMsg = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: userMessage,
      timestamp: new Date()
    }
    setMessages(prev => [...prev, userMsg])

    try {
      // Use streaming for better UX
      const streamGenerator = streamChatWithGemini({
        prompt: userMessage,
        documentText,
        type: documentText ? 'contract_chat' : 'general'
      })

      let fullResponse = ''
      
      for await (const event of streamGenerator) {
        if (event.type === 'error') {
          throw new Error(event.message || 'Streaming error')
        } else if (event.type === 'chunk' && event.content) {
          fullResponse += event.content
          setStreamingResponse(fullResponse)
        } else if (event.type === 'complete') {
          // Add AI message to history
          const aiMsg = {
            id: (Date.now() + 1).toString(),
            type: 'ai' as const,
            content: fullResponse,
            timestamp: new Date()
          }
          setMessages(prev => [...prev, aiMsg])
          setStreamingResponse('')
          
          // Call analysis complete callback if provided
          if (onAnalysisComplete) {
            onAnalysisComplete(fullResponse)
          }
          
          toast.success('AI response received!')
        }
      }
    } catch (error: any) {
      console.error('Chat error:', error)
      toast.error(error.message || 'Failed to get AI response')
      
      // Add error message
      const errorMsg = {
        id: (Date.now() + 1).toString(),
        type: 'ai' as const,
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
      setIsStreaming(false)
      setStreamingResponse('')
    }
  }

  const clearChat = () => {
    setMessages([])
    setStreamingResponse('')
    toast.success('Chat cleared')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`glass rounded-2xl p-6 ${className}`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10">
            <FiMessageCircle className="h-4 w-4 text-brand" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">AI Legal Assistant</h2>
            <p className="text-sm text-neutral-600">
              {documentText ? 'Ask questions about your contract' : 'Get general legal guidance'}
            </p>
          </div>
        </div>
        
        {messages.length > 0 && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={clearChat}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/50 transition-colors"
          >
            <FiX className="h-4 w-4 text-neutral-500" />
          </motion.button>
        )}
      </div>

      {/* Messages */}
      <div className="mb-4 max-h-96 overflow-y-auto space-y-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-xl px-4 py-3 ${
                  message.type === 'user'
                    ? 'bg-brand text-white'
                    : 'bg-white/70 text-neutral-900'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                <p className="text-xs mt-1 opacity-70">
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Streaming response */}
        {isStreaming && streamingResponse && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="max-w-[80%] rounded-xl px-4 py-3 bg-white/70 text-neutral-900">
              <p className="text-sm whitespace-pre-wrap">{streamingResponse}</p>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-brand rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-brand rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-brand rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
                <span className="text-xs text-neutral-500">AI is typing...</span>
              </div>
            </div>
          </motion.div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input form */}
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={
            documentText 
              ? "Ask about specific clauses, risks, or terms in your contract..."
              : "Ask a general legal question..."
          }
          className="flex-1 rounded-xl border border-neutral-200 bg-white/70 px-4 py-3 text-sm outline-none focus:border-brand transition-colors"
          disabled={isLoading}
        />
        <motion.button
          type="submit"
          disabled={!question.trim() || isLoading}
          whileHover={{ scale: isLoading ? 1 : 1.05 }}
          whileTap={{ scale: isLoading ? 1 : 0.95 }}
          className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            >
              <FiLoader className="h-4 w-4" />
            </motion.div>
          ) : (
            <FiSend className="h-4 w-4" />
          )}
        </motion.button>
      </form>

      {/* Quick actions */}
      {documentText && (
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            'What are the key terms?',
            'Are there any risks?',
            'What should I watch out for?',
            'Summarize this contract'
          ].map((suggestion) => (
            <motion.button
              key={suggestion}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setQuestion(suggestion)}
              className="rounded-lg bg-white/50 px-3 py-1 text-xs text-neutral-700 hover:bg-brand/10 hover:text-brand transition-colors"
            >
              {suggestion}
            </motion.button>
          ))}
        </div>
      )}
    </motion.div>
  )
}
