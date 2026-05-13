import { getStore } from '@netlify/blobs'

export default async () => {
  const store = getStore('photos')
  const { blobs } = await store.list()

  const photos = blobs.map(blob => ({
    key: blob.key,
    url: `/api/get-photo?key=${encodeURIComponent(blob.key)}`
  }))

  return new Response(JSON.stringify({ photos }), {
    headers: { 'Content-Type': 'application/json' }
  })
}

export const config = {
  path: '/api/list-photos'
}
