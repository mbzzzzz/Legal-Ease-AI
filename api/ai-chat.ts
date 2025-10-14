import { NextApiRequest, NextApiResponse } from 'next'
import axios from 'axios'

// Configure API route
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb',
    },
  },
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const { prompt, documentText, type = 'general' } = req.body

    if (!prompt || typeof prompt !== 'string') {
      res.status(400).json({ error: 'Prompt is required and must be a string' })
      return
    }

    // Get Gemini API key from environment
    const geminiApiKey = process.env.GEMINI_API_KEY
    if (!geminiApiKey) {
      res.status(500).json({ error: 'Gemini API key not configured' })
      return
    }

    // Construct the full prompt with context
    let fullPrompt = prompt
    
    if (documentText) {
      fullPrompt = `Document Content:\n${documentText}\n\nQuestion: ${prompt}`
    }

    // Call Gemini API
    const requestBody = {
      contents: [{
        parts: [{
          text: fullPrompt
        }]
      }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
      safetySettings: [
        {
          category: "HARM_CATEGORY_HARASSMENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_HATE_SPEECH",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        },
        {
          category: "HARM_CATEGORY_DANGEROUS_CONTENT",
          threshold: "BLOCK_MEDIUM_AND_ABOVE"
        }
      ]
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`,
      requestBody,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000, // 30 second timeout
      }
    )

    if (response.data?.candidates?.[0]?.content?.parts?.[0]?.text) {
      res.status(200).json({
        success: true,
        response: response.data.candidates[0].content.parts[0].text,
        usage: response.data.usageMetadata ? {
          promptTokens: response.data.usageMetadata.promptTokenCount || 0,
          completionTokens: response.data.usageMetadata.candidatesTokenCount || 0,
          totalTokens: response.data.usageMetadata.totalTokenCount || 0,
        } : undefined,
        type: type,
        timestamp: new Date().toISOString()
      })
    } else {
      throw new Error('Invalid response format from Gemini API')
    }

  } catch (error: any) {
    console.error('AI Chat error:', error)

    // Handle specific error types
    if (error.response?.status === 429) {
      res.status(429).json({ 
        error: 'Rate limit exceeded',
        message: 'Please wait a moment before making another request',
        retryAfter: 60
      })
    } else if (error.response?.status === 400) {
      res.status(400).json({ 
        error: 'Invalid request',
        message: 'Please check your input'
      })
    } else if (error.response?.status === 403) {
      res.status(500).json({ 
        error: 'API key invalid or quota exceeded',
        message: 'AI service is temporarily unavailable'
      })
    } else if (error.code === 'ECONNABORTED') {
      res.status(408).json({ 
        error: 'Request timeout',
        message: 'The request took too long to process. Please try again.'
      })
    } else {
      res.status(500).json({ 
        error: 'Internal server error',
        message: error.message || 'An unexpected error occurred'
      })
    }
  }
}
