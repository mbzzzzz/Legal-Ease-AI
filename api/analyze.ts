import { NextApiRequest, NextApiResponse } from 'next'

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
    const { key } = req.body

    if (!key) {
      res.status(400).json({ error: 'File key is required' })
      return
    }

    // Simulate document analysis
    // In production, you would:
    // 1. Fetch the file from your storage service
    // 2. Parse the PDF content
    // 3. Send to AI service for analysis
    // 4. Return structured results

    const mockIssues = [
      {
        id: '1',
        title: 'Unclear Termination Clause',
        severity: 'high',
        detail: 'The termination clause lacks specific notice periods and conditions.',
      },
      {
        id: '2',
        title: 'Missing Force Majeure Provision',
        severity: 'medium',
        detail: 'No force majeure clause found to protect against unforeseen circumstances.',
      },
      {
        id: '3',
        title: 'Unlimited Liability Exposure',
        severity: 'high',
        detail: 'The contract does not cap liability, which could expose you to unlimited damages.',
      },
      {
        id: '4',
        title: 'Payment Terms Unclear',
        severity: 'medium',
        detail: 'Payment schedule and late payment penalties are not clearly defined.',
      },
      {
        id: '5',
        title: 'Intellectual Property Rights',
        severity: 'low',
        detail: 'IP ownership and usage rights could be more clearly defined.',
      },
    ]

    res.status(200).json({
      success: true,
      issues: mockIssues,
      summary: {
        totalIssues: mockIssues.length,
        highRisk: mockIssues.filter(issue => issue.severity === 'high').length,
        mediumRisk: mockIssues.filter(issue => issue.severity === 'medium').length,
        lowRisk: mockIssues.filter(issue => issue.severity === 'low').length,
      },
    })

  } catch (error: any) {
    console.error('Analysis error:', error)
    res.status(500).json({ 
      error: 'Analysis failed',
      message: error.message 
    })
  }
}
