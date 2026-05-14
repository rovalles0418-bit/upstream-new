const base = '/api'

const TOKEN_KEY = 'upstream:authToken'

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore */
  }
}

function authHeaders(extra = {}) {
  const h = { ...extra }
  const t = getAuthToken()
  if (t) h.Authorization = `Bearer ${t}`
  return h
}

async function parseBody(res) {
  const text = await res.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return { raw: text }
  }
}

function pickError(data, res) {
  if (!data || typeof data !== 'object') return res.statusText || 'Request failed'
  return data.error || data.message || data.detail || 'Request failed'
}

export async function getJson(path) {
  const res = await fetch(`${base}${path}`, { headers: authHeaders() })
  const data = await parseBody(res)
  if (!res.ok) throw new Error(pickError(data, res))
  return data
}

export async function postJson(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await parseBody(res)
  if (!res.ok) throw new Error(pickError(data, res))
  return data
}

export async function patchJson(path, body) {
  const res = await fetch(`${base}${path}`, {
    method: 'PATCH',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body ?? {}),
  })
  const data = await parseBody(res)
  if (!res.ok) throw new Error(pickError(data, res))
  return data
}

/** Send chat message; 200 body may include `moderated: true` without throwing. */
export async function postMessageThread(peerId, text) {
  const res = await fetch(`${base}/messages/threads/${encodeURIComponent(peerId)}`, {
    method: 'POST',
    headers: authHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ text }),
  })
  const data = await parseBody(res)
  if (!res.ok) throw new Error(pickError(data, res))
  return data
}
