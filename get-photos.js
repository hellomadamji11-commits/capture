import { getStore } from '@netlify/blobs'

export default async () => {
  try {
    const store = getStore('photos')
    const { blobs } = await store.list()

    const photos = await Promise.all(
      blobs.map(async (blob) => {
        const metadataResult = await store.getMetadata(blob.key)
        const contentType = metadataResult?.metadata?.contentType

        if (contentType?.startsWith('image/')) {
          return { key: blob.key, url: `/api/photo/${encodeURIComponent(blob.key)}` }
        }

        const data = await store.get(blob.key, { type: 'text' })
        return { key: blob.key, data, url: data?.startsWith('data:image/') ? data : `/api/photo/${encodeURIComponent(blob.key)}` }
      })
    )

    // Newest first
    photos.sort((a, b) => b.key.localeCompare(a.key))

    return new Response(JSON.stringify({ photos }), {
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
  path: '/api/get-photos'
}
