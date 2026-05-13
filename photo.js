import { getStore } from '@netlify/blobs'

const contentTypeByExtension = {
  gif: 'image/gif',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp'
}

function getFallbackContentType(key) {
  const extension = key.split('.').pop()?.toLowerCase()
  return contentTypeByExtension[extension] || 'application/octet-stream'
}

export default async (req) => {
  try {
    const url = new URL(req.url)
    const encodedKey = url.pathname.replace(/^\/api\/photo\/?/, '')
    const key = decodeURIComponent(encodedKey)

    if (!key || key.includes('/') || key.includes('..')) {
      return new Response('Not found', { status: 404 })
    }

    const store = getStore('photos')
    const result = await store.getWithMetadata(key, { type: 'arrayBuffer' })

    if (!result) {
      return new Response('Not found', { status: 404 })
    }

    const contentType = result.metadata?.contentType || getFallbackContentType(key)

    return new Response(result.data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, max-age=31536000, immutable',
        'Content-Disposition': `inline; filename="${key.replace(/"/g, '')}"`,
        'Content-Type': contentType
      }
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}

export const config = {
  path: '/api/photo/:key'
}
