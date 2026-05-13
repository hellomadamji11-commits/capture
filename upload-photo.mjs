import { getStore } from '@netlify/blobs'

export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 })
  }

  const { imageData } = await req.json()
  if (!imageData) {
    return new Response('Missing imageData', { status: 400 })
  }

  const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '')
  const buffer = Buffer.from(base64Data, 'base64')

  const store = getStore('photos')
  const key = `photo-${Date.now()}.png`
  await store.set(key, buffer)

  return new Response(JSON.stringify({ key }), {
    headers: { 'Content-Type': 'application/json' }
  })
}

export const config = {
  path: '/api/upload-photo'
}
