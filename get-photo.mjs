import { getStore } from '@netlify/blobs'

export default async (req) => {
  const url = new URL(req.url)
  const key = url.searchParams.get('key')

  if (!key) {
    return new Response('Missing key parameter', { status: 400 })
  }

  const store = getStore('photos')
  const blob = await store.get(key, { type: 'blob' })

  if (!blob) {
    return new Response('Photo not found', { status: 404 })
  }

  return new Response(blob, {
    headers: { 'Content-Type': 'image/png' }
  })
}

export const config = {
  path: '/api/get-photo'
}
