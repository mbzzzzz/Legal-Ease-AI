import { NextApiRequest, NextApiResponse } from 'next'
import formidable from 'formidable'
import fs from 'fs'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

// Configure API route
export const config = {
  api: {
    bodyParser: false,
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
    // Parse the form data
    const form = formidable({
      maxFileSize: 10 * 1024 * 1024, // 10MB limit
      filter: ({ mimetype }) => {
        return mimetype === 'application/pdf'
      },
    })

    const [fields, files] = await form.parse(req)
    const file = Array.isArray(files.file) ? files.file[0] : files.file

    if (!file) {
      res.status(400).json({ error: 'No file uploaded' })
      return
    }

    // Generate unique filename
    const fileId = uuidv4()
    const fileName = `${fileId}.pdf`
    
    // In production, you would upload to your storage service here
    // For now, we'll simulate the upload
    const uploadResult = {
      key: fileName,
      url: `/uploads/${fileName}`,
      size: file.size,
      type: file.mimetype,
    }

    res.status(200).json({
      success: true,
      data: uploadResult,
    })

  } catch (error: any) {
    console.error('Upload error:', error)
    res.status(500).json({ 
      error: 'Upload failed',
      message: error.message 
    })
  }
}
