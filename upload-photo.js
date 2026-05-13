import { getStore } from '@netlify/blobs'

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  try {
    const { imageData } = await req.json()

    if (!imageData || !imageData.startsWith('data:image/')) {
      return new Response(JSON.stringify({ error: 'Invalid image data' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const match = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/)
    if (!match) {
      return new Response(JSON.stringify({ error: 'Invalid image encoding' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const [, contentType, base64Data] = match
    const imageBuffer = Buffer.from(base64Data, 'base64')
    const extension = contentType.split('/')[1]?.replace('jpeg', 'jpg') || 'png'
    const store = getStore('photos')
    const key = `photo-${Date.now()}.${extension}`
    await store.set(key, imageBuffer, {
      metadata: { contentType }
    })

    return new Response(JSON.stringify({ success: true, key, url: `/api/photo/${encodeURIComponent(key)}` }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export const config = {
  path: '/api/upload-photo'
}
