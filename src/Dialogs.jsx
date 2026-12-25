import React, { useState, useRef, useEffect } from 'react'
import {
  X,
  FileText,
  Search,
  Check,
  Smartphone,
  RotateCcw,
  RefreshCw,
  Notebook,
  Star,
} from 'lucide-react'
import { titleOf, wordsOf, colors, uid } from './examples'
import { api, edit, sync, connect, useLibrary } from './storage'
import { Ink } from './Ink'
import { Network } from './Art'
import { Piece } from './Study'
function Connection() {
  const { status, connected, owner } = useLibrary()
  const [code, set] = useState(''),
    [pin, show] = useState(''),
    [error, warn] = useState(''),
    [busy, wait] = useState(false)
  const run = async (fn) => {
    wait(true)
    warn('')
    try {
      await fn()
    } catch {
      warn('Could not connect. Check your internet and use a fresh code.')
    } finally {
      wait(false)
    }
  }
  const ready = connected && status !== 'Reconnect'
  return (
    <>
      <div className="syncstate">
        <Smartphone />
        <div>
          <b>{ready ? 'Device connected' : 'Connect your notebook'}</b>
          <p>{status}</p>
        </div>
      </div>
      {status === 'Storage full' && (
        <p>Could not save on this device. Export your note before closing.</p>
      )}
      {status === 'Note too large' && (
        <p>A note exceeds 1.45 MB. Split it into smaller notes or remove large images to sync.</p>
      )}
      {!ready ? (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            run(() => connect(code))
          }}
        >
          <p>
            On your connected computer, open Sync devices and generate a code. Enter it here to merge
            your notes and progress. If this is your first device, use the private owner key.
          </p>
          <input
            autoFocus
            required
            type="password"
            autoComplete="off"
            placeholder="Pairing code or owner key"
            value={code}
            onChange={(e) => set(e.target.value)}
          />
          <footer>
            <button disabled={busy} className="primary">
              Connect
            </button>
          </footer>
        </form>
      ) : (
        <>
          <p>Changes sync while Folio is open. Offline edits stay on this device until you reconnect.</p>
          {owner && (
            <>
              <p>
                Generate a one-time code, then enter it in Sync devices on your phone. It expires in 3
                minutes.
              </p>
              {pin && (
                <strong className="pin">
                  {pin.slice(0, 5)} {pin.slice(5)}
                </strong>
              )}
            </>
          )}
          <footer>
            <button onClick={sync}>
              <RefreshCw />
              Sync now
            </button>
            {owner && (
              <button
                disabled={busy}
                className="primary"
                onClick={() => run(async () => show((await api('pin', {})).pin))}
              >
                Generate code
              </button>
            )}
          </footer>
          {owner && (
            <button
              className="revoke"
              onClick={() => {
                if (confirm('Disconnect all paired devices? Their local copies will remain.'))
                  run(async () => {
                    await api('revoke', {})
                    show('')
                    warn('Paired devices disconnected.')
                  })
              }}
            >
              Disconnect paired devices
            </button>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </>
  )
}
const headings = {
  search: 'Search notes',
  all: 'All notes',
  favorites: 'Favorites',
  trash: 'Trash',
  draw: 'Draw a sketch',
  sync: 'Sync devices',
  network: 'Follow the signal',
  link: 'Add a link',
  book: 'New notebook',
  move: 'Move to notebook',
  error: 'Something went wrong',
}
export function Dialog({ dialog, open, notes, books, select, change, reveal }) {
  const { kind, save } = dialog
  const close = () => open(null)
  const [text, set] = useState(dialog.url || dialog.book?.title || ''),
    [color, pick] = useState(dialog.book?.color || colors[0])
  const modal = useRef()
  useEffect(() => {
    const el = modal.current
    el.showModal()
    el.querySelector('input')?.focus()
    return () => el.close()
  }, [])
  const results = notes
    .filter(
      (n) =>
        !!n.deleted === (kind === 'trash') &&
        (kind !== 'favorites' || n.favorite) &&
        [titleOf(n), wordsOf(n.body)].join(' ').toLowerCase().includes(text.toLowerCase()),
    )
    .sort((a, b) => b.updated - a.updated)
  const label = dialog.heading || (dialog.book ? 'Rename notebook' : headings[kind])
  return (
    <dialog
      className={kind}
      ref={modal}
      onCancel={close}
      onClick={(e) => {
        if (e.target === modal.current) close()
      }}
    >
      <div className="modalbox">
        <header>
          <h2>{label}</h2>
          <button title="Close" onClick={close}>
            <X />
          </button>
        </header>
        {kind === 'sync' && <Connection />}
        {kind === 'draw' && (
          <Ink
            initial={dialog.initial}
            save={(data) => {
              save(data)
              close()
            }}
          />
        )}
        {kind === 'error' && <p>{dialog.message}</p>}
        {kind === 'read' && (
          <div className="answer">
            <Piece node={dialog.node} open={open} />
          </div>
        )}
        {kind === 'network' && (
          <>
            <div className="diagram">
              <Network onOpen={close} />
            </div>
            <p>
              <b>1. Input</b> · Each circle takes a number, such as one pixel’s brightness.
            </p>
            <p>
              <b>2. Hidden</b> · Each neuron combines its inputs using weights, adds a bias, then applies
              an activation function.
            </p>
            <p>
              <b>3. Output</b> · The final scores help us choose a prediction, like cat or dog.
            </p>
          </>
        )}
        {kind === 'book' && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!text.trim()) return
              const id = dialog.book?.id || uid()
              edit({ id, type: 'book', title: text.trim(), color })
              reveal(id)
              close()
            }}
          >
            <input
              placeholder="Notebook name"
              required
              maxLength={64}
              value={text}
              onChange={(e) => set(e.target.value)}
            />
            <div className="palette">
              {colors.map((c) => (
                <button
                  type="button"
                  key={c}
                  title={c}
                  className="swatch"
                  style={{ background: c }}
                  onClick={() => pick(c)}
                >
                  {c === color && <Check />}
                </button>
              ))}
            </div>
            <footer>
              <button className="primary" disabled={!text.trim()}>
                {dialog.book ? 'Save' : 'Create notebook'}
              </button>
            </footer>
          </form>
        )}
        {kind === 'link' && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              save(text)
              close()
            }}
          >
            <input
              type="url"
              pattern="https?://.+"
              placeholder="https://example.com"
              value={text}
              onChange={(e) => set(e.target.value)}
            />
            <p>Select some text in your note to attach a link.</p>
            <footer>
              {dialog.url && (
                <button
                  type="button"
                  onClick={() => {
                    save('')
                    close()
                  }}
                >
                  Remove
                </button>
              )}
              <button disabled={!text} className="primary">
                Apply link
              </button>
            </footer>
          </form>
        )}
        {kind === 'move' &&
          books.map((b) => (
            <button
              className="row"
              key={b.id}
              onClick={() => {
                change({ book: b.id })
                reveal(b.id)
                close()
              }}
            >
              <Notebook color={b.color} />
              {b.title}
            </button>
          ))}
        {['search', 'all', 'favorites', 'trash'].includes(kind) && (
          <>
            <label className="find">
              <Search />
              <input
                placeholder="Search titles and notes…"
                value={text}
                onChange={(e) => set(e.target.value)}
              />
            </label>
            {results.map((n) => (
              <button
                key={n.id}
                className="result row"
                onClick={() => {
                  if (n.deleted) edit({ ...n, deleted: false })
                  select(n)
                  close()
                }}
              >
                <FileText />
                <div>
                  {titleOf(n)}
                  <small>{books.find((b) => b.id === n.book)?.title}</small>
                </div>
                {n.deleted ? (
                  <>
                    <RotateCcw />
                    Restore
                  </>
                ) : (
                  n.favorite && <Star fill="#ffca60" color="#e7a324" />
                )}
              </button>
            ))}
            {!results.length && (
              <p>
                {text
                  ? 'No matching notes.'
                  : kind === 'trash'
                    ? 'Trash is empty.'
                    : 'No notes here yet.'}
              </p>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
