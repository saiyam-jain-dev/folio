const json = (body, status = 200) =>
  Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
const hash = async (key) =>
  Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(key))), (x) =>
    x.toString(16).padStart(2, '0'),
  ).join('')
const idPattern = /^[a-z0-9-]{1,60}$/
export default {
  async fetch(req, env) {
    const { pathname, searchParams } = new URL(req.url)
    if (!pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    if (!env.FOLIO_KEY) return json({ error: 'Sync not configured' }, 503)
    const db = env.DB,
      post = req.method === 'POST'
    if (pathname === '/api/pair' && post) {
      const pin = req.headers.get('X-Folio-Pin') || ''
      if (!/^\d{10}$/.test(pin)) return json({}, 401)
      const pair = await db
        .prepare(
          'UPDATE pairing SET attempts=attempts-1, expires=CASE WHEN pin=? THEN 0 ELSE expires END WHERE id=1 AND expires>? AND attempts>0 RETURNING pin',
        )
        .bind(pin, Date.now())
        .first()
      if (pair?.pin !== pin) return json({}, 401)
      const token = crypto.randomUUID() + crypto.randomUUID()
      await db
        .prepare('INSERT INTO devices VALUES (?)')
        .bind(await hash(token))
        .run()
      return json({ token })
    }
    const key = (req.headers.get('Authorization') || '').replace(/^Bearer /, '')
    const owner = key === env.FOLIO_KEY
    if (
      !owner &&
      (key.length !== 72 ||
        !(await db
          .prepare('SELECT hash FROM devices WHERE hash=?')
          .bind(await hash(key))
          .first()))
    )
      return json({}, 401)
    if (pathname === '/api/device' && req.method === 'GET') return json({ owner })
    if (pathname === '/api/revoke' && post && owner) {
      await db.batch([db.prepare('DELETE FROM devices'), db.prepare('DELETE FROM pairing')])
      return json({ ok: true })
    }
    if (pathname === '/api/pin' && post && owner) {
      const pin = Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => x % 10).join('')
      await db
        .prepare('INSERT OR REPLACE INTO pairing VALUES (1,?,?,6)')
        .bind(pin, Date.now() + 180000)
        .run()
      return json({ pin })
    }
    if (pathname === '/api/changes' && req.method === 'GET') {
      const after = Number(searchParams.get('after') || 0)
      if (!Number.isSafeInteger(after) || after < 0) return json({}, 400)
      const { results } = await db
        .prepare('SELECT * FROM items WHERE version>? ORDER BY version LIMIT 4')
        .bind(after)
        .all()
      return json(results.map((r) => ({ ...r, payload: JSON.parse(r.payload) })))
    }
    if (pathname === '/api/save' && post) {
      if (Number(req.headers.get('content-length')) > 1500000) return json({}, 413)
      const { item, base, op } = (await req.json().catch(() => null)) || {}
      if (
        !item ||
        typeof item.id !== 'string' ||
        typeof op !== 'string' ||
        !idPattern.test(item.id) ||
        !idPattern.test(op) ||
        !Number.isSafeInteger(base) ||
        base < 0 ||
        !['book', 'note', 'progress'].includes(item.type) ||
        typeof item.title !== 'string'
      )
        return json({}, 400)
      if (
        item.type === 'note' &&
        (item.body?.type !== 'doc' || !Array.isArray(item.body.content) || typeof item.book !== 'string')
      )
        return json({}, 400)
      const payload = JSON.stringify(item)
      if (new TextEncoder().encode(payload).length > 1450000) return json({}, 413)
      const result = await db
        .prepare(
          `INSERT INTO items(id,version,op,payload)
     VALUES (?,(SELECT COALESCE(MAX(version),0)+1 FROM items),?,?)
     ON CONFLICT(id) DO UPDATE SET version=excluded.version, op=excluded.op, payload=excluded.payload
     WHERE items.version=? RETURNING version`,
        )
        .bind(item.id, op, payload, base)
        .first()
      if (result) return json(result)
      const current = await db.prepare('SELECT version,op FROM items WHERE id=?').bind(item.id).first()
      return current.op === op ? json({ version: current.version }) : json({}, 409)
    }
    return json({}, 404)
  },
}
