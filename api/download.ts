import { NextApiRequest, NextApiResponse } from 'next'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.status(200).end()
    return
  }

  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  try {
    const { key } = req.query

    if (!key || typeof key !== 'string') {
      res.status(400).json({ error: 'File key is required' })
      return
    }

    // In production, you would:
    // 1. Fetch the file from your storage service
    // 2. Stream the file content to the response
    // 3. Set appropriate headers for download

    // For now, return a mock download URL
    const downloadUrl = `https://your-storage-service.com/files/${key}`

    res.status(200).json({
      success: true,
      downloadUrl: downloadUrl,
      message: 'Download URL generated successfully',
    })

  } catch (error: any) {
    console.error('Download error:', error)
    res.status(500).json({ 
      error: 'Download failed',
      message: error.message 
    })
  }
}
