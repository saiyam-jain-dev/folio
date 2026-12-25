import { get, set, entries } from 'idb-keyval'
import { useSyncExternalStore } from 'react'
import { examples, uid } from './examples'
const listeners = new Set()
let state = { rows: [], status: 'Opening', connected: false, owner: false }
const records = new Map()
const notify = (patch) => {
  state = { ...state, ...patch }
  listeners.forEach((f) => f())
}
const refresh = () => notify({ rows: Array.from(records.values(), (r) => r.item) })
const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}
export function useLibrary() {
  return useSyncExternalStore(subscribe, () => state)
}
let token = '',
  active = false,
  timer,
  after = 0,
  failed = false,
  saving = 0
const tabs = new BroadcastChannel('folio-library-v1')
tabs.onmessage = async ({ data }) => {
  if (data === 'connected') {
    location.reload()
    return
  }
  const old = records.get(data)
  const row = await get(data)
  if (row && old === records.get(data)) {
    records.set(data, row)
    refresh()
  }
}
async function persist(row) {
  saving++
  records.set(row.item.id, row)
  refresh()
  try {
    await set(row.item.id, row)
    tabs.postMessage(row.item.id)
  } catch {
    failed = true
    notify({ status: 'Storage full' })
  } finally {
    saving--
  }
}
export function edit(item) {
  const prev = records.get(item.id)
  const next = {
    item: { ...item, updated: Date.now() },
    version: prev?.version || 0,
    op: uid(),
    dirty: true,
  }
  notify({ status: 'Saving…' })
  persist(next).then(() => {
    if (failed || saving) return
    notify({ status: token ? 'Pending' : 'Saved locally' })
    clearTimeout(timer)
    if (token) timer = setTimeout(sync, 850)
  })
}
export async function api(route, body, auth = token, pin) {
  const res = await fetch('/api/' + route, {
    method: body ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + auth,
      ...(pin ? { 'X-Folio-Pin': pin } : {}),
    },
    body: body && JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  })
  if (!res.ok) throw Object.assign(new Error('Connection failed'), { status: res.status })
  return res.json()
}
export async function connect(code) {
  const input = code.replace(/\s/g, '')
  const access = input.length === 10 ? (await api('pair', {}, '', input)).token : input
  const { owner } = await api('device', null, access)
  localStorage.setItem('folio-token', access)
  token = access
  notify({ owner, connected: true, status: 'Syncing…' })
  tabs.postMessage('connected')
  await sync()
}
async function pull() {
  let updates
  do {
    updates = await api('changes?after=' + after)
    for (const remote of updates) {
      const local = records.get(remote.id)
      if (!local || local.version < remote.version) {
        if (local?.dirty && local.op !== remote.op && local.item.type !== 'progress') {
          // Preserve concurrent, unsent work as a separate note or notebook.
          edit({
            ...local.item,
            id: uid(),
            title: (local.item.title || 'Untitled') + ' (conflict copy)',
          })
        }
        await persist({ item: remote.payload, version: remote.version, op: remote.op })
      }
      if (!failed) after = remote.version
    }
  } while (updates.length === 4 && !failed)
}
export async function sync() {
  if (active || !token || failed) return
  active = true
  try {
    await pull()
    let tooLarge = false
    for (const [id, row] of [...records]) {
      if (!row.dirty || records.get(id) !== row) continue
      try {
        const { version } = await api('save', { item: row.item, base: row.version, op: row.op })
        const latest = records.get(id)
        await persist({ ...latest, version, dirty: latest.op !== row.op })
      } catch (e) {
        if (e.status === 409) await pull()
        else if (e.status === 413) tooLarge = true
        else throw e
      }
    }
    const pending = [...records.values()].some((r) => r.dirty)
    if (!failed) notify({ status: tooLarge ? 'Note too large' : pending ? 'Pending' : 'Synced' })
    if (pending && !tooLarge) {
      clearTimeout(timer)
      timer = setTimeout(sync, 1200)
    }
  } catch (e) {
    notify({ status: e.status === 401 ? 'Reconnect' : 'Offline' })
  } finally {
    active = false
  }
}
export async function start() {
  const saved = await entries()
  for (const item of examples()) records.set(item.id, { item, version: 0 })
  for (const [id, row] of saved) records.set(id, row)
  refresh()
  token = localStorage.getItem('folio-token') || ''
  notify({
    connected: !!token,
    owner: token.length === 48,
    status: token ? 'Syncing…' : 'Saved locally',
  })
  const bootstrap = new URLSearchParams(location.hash.slice(1)).get('connect')
  if (bootstrap) history.replaceState(null, '', location.pathname + '#java')
  if (bootstrap && (!token || token === bootstrap || bootstrap.length === 48)) {
    try {
      await connect(bootstrap)
    } catch {
      notify({ status: 'Reconnect' })
    }
  } else sync()
  setInterval(() => {
    if (!document.hidden) sync()
  }, 20000)
  window.addEventListener('online', sync)
  window.addEventListener('focus', sync)
  document.addEventListener('visibilitychange', sync)
}
