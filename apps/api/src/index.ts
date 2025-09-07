import Fastify from 'fastify'
import cors from '@fastify/cors'
import { z } from 'zod'
import { prisma } from '@app/db'

const server = Fastify({ logger: true })
server.register(cors, { origin: true })

server.get('/health', async () => ({ ok: true }))

// Minimal provider settings echo
server.post('/providers/test', async (req, reply) => {
  const body = z.object({ baseUrl: z.string().url(), apiKey: z.string(), model: z.string() }).parse(req.body)
  return { reachable: true, model: body.model }
})

// Placeholder library search (Dev Lite)
server.get('/libraries/:id/search', async (req, reply) => {
  const params = z.object({ id: z.string().min(1) }).parse(req.params)
  const query = z
    .object({
      q: z.string().min(1, 'query q is required'),
      limit: z.coerce.number().int().min(1).max(50).default(10),
      offset: z.coerce.number().int().min(0).default(0),
      documentId: z.string().optional(),
    })
    .parse(req.query)

  const where = {
    text: { contains: query.q },
    documentId: query.documentId,
    Document: { libraryId: params.id },
  } as const

  const [total, chunks] = await Promise.all([
    prisma.chunk.count({ where }),
    prisma.chunk.findMany({
      where,
      select: {
        id: true,
        idx: true,
        text: true,
        documentId: true,
        Document: { select: { id: true, title: true } },
      },
      orderBy: { idx: 'asc' },
      take: query.limit,
      skip: query.offset,
    }),
  ])

  const qLower = query.q.toLowerCase()
  const items = chunks.map((c) => {
    const text = c.text
    const pos = text.toLowerCase().indexOf(qLower)
    const start = Math.max(0, pos >= 0 ? pos - 60 : 0)
    const end = Math.min(text.length, pos >= 0 ? pos + query.q.length + 60 : 160)
    let snippet = text.slice(start, end)
    if (start > 0) snippet = '…' + snippet
    if (end < text.length) snippet = snippet + '…'
    const score = pos >= 0 ? 1 / (1 + pos) : 0
    return {
      id: c.id,
      documentId: c.documentId,
      documentTitle: c.Document.title,
      idx: c.idx,
      snippet,
      score,
    }
  })

  return { total, items }
})

const port = Number(process.env.API_PORT ?? 4000)
server.listen({ port, host: '0.0.0.0' })
