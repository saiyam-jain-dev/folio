import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import {
  Plus,
  Minus,
  PanelLeft,
  ChevronRight,
  ChevronDown,
  Search,
  Star,
  FileText,
  Files,
  BookMarked,
  Ellipsis,
  CloudCheck,
  CloudOff,
  Smartphone,
  Trash2,
  Maximize2,
  Minimize2,
  PenLine,
  Layers,
  Copy,
  FolderInput,
  Printer,
  BookOpen,
  Pen,
  Download,
  Network,
  BrainCircuit,
} from 'lucide-react'
import { Logo } from './Art'
import { start, useLibrary, edit } from './storage'
import { uid, paper, titleOf, wordsOf } from './examples'
import { Dialog } from './Dialogs'
import { Editor } from './Editor'
import { Study } from './Study'
import './style.css'
import { Course } from './Course.jsx'
import './panels.css'
const narrow = () => matchMedia('(max-width: 920px)').matches
const modes = [
  ['write', 'Write', PenLine],
  ['map', 'Mind map', Network],
  ['cards', 'Flashcards', Layers],
]
function App() {
  const [learning, learn] = useState(location.hash.startsWith('#java'))
  const lessonParam = location.hash.match(/^#java\/(\d+)$/)
  const initial = lessonParam
    ? Math.max(0, Math.min(28, Number(lessonParam[1]) - 1))
    : Math.min(28, Math.max(0, parseInt(localStorage.getItem('java-index'), 10) || 0))
  function leave() {
    learn(false)
    history.replaceState(null, '', location.pathname)
  }
  const { rows, status, connected } = useLibrary()
  const books = rows.filter((r) => r.type === 'book')
  const notes = rows.filter((r) => r.type === 'note')
  const live = notes.filter((n) => !n.deleted).sort((a, b) => b.updated - a.updated)
  const [id, choose] = useState(localStorage.getItem('folio-current') || 'network')
  const n = live.find((n) => n.id === id) || live[0],
    book = books.find((b) => b.id === n?.book) || books[0]
  const [shown, toggle] = useState(!narrow()),
    [expanded, expand] = useState({ [book.id]: true })
  const [menu, more] = useState(false),
    [dialog, open] = useState(null),
    [mode, view] = useState('write'),
    [zoom, scale] = useState(100)
  const [focus, hide] = useState(false)
  const latest = useRef(n)
  latest.current = n
  const change = (payload) => {
    latest.current = { ...latest.current, ...payload }
    edit(latest.current)
  }
  const reveal = (key) => expand((old) => ({ ...old, [key]: true }))
  function select(item) {
    if (learning) {
      leave()
      toggle(!narrow())
    }
    choose(item.id)
    localStorage.setItem('folio-current', item.id)
    reveal(item.book)
    view('write')
    more(false)
    if (narrow()) toggle(false)
  }
  function create(folder = book.id) {
    const item = paper('', folder, undefined, { font: n?.font || 'hand', style: n?.style || 'ruled' })
    edit(item)
    select(item)
  }
  function trash() {
    edit({ ...n, deleted: true })
    more(false)
    const next = live.find((r) => r.id !== n.id)
    if (next) select(next)
  }
  useEffect(() => {
    function resize() {
      toggle(!narrow())
    }
    const mq = matchMedia('(max-width:920px)')
    mq.addEventListener('change', resize)
    function keys(e) {
      if (e.key === 'Escape') {
        more(false)
        hide(false)
        if (narrow()) toggle(false)
      }
      if (dialog || learning) return
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open({ kind: 'search' })
      }
      if (e.altKey && e.key.toLowerCase() === 'n') {
        e.preventDefault()
        create()
      }
    }
    window.addEventListener('keydown', keys)
    return () => {
      window.removeEventListener('keydown', keys)
      mq.removeEventListener('change', resize)
    }
  })
  const android = /FolioAndroid/.test(navigator.userAgent)
  function exportNote() {
    const url = URL.createObjectURL(
      new Blob([titleOf(n) + '\n\n' + n.body.content.map(wordsOf).join('\n\n')], { type: 'text/plain' }),
    )
    const a = document.createElement('a')
    a.download = titleOf(n) + '.txt'
    a.href = url
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  if (learning)
    return (
      <>
        <Course {...{ leave, select, open, initial }} />
        {dialog && (
          <Dialog key={dialog.kind} {...{ dialog, open, notes, books, select, change, reveal }} />
        )}
      </>
    )
  const synced = ['Synced', 'Saved locally'].includes(status)
  return (
    <div className={'app ' + (focus ? 'focus ' : '') + (shown ? 'show' : '')}>
      {shown && !focus && (
        <>
          <div className="veil" onClick={() => toggle(false)} />
          <aside>
            <div className="brand">
              <Logo />
              Folio
              <button title="Collapse sidebar" onClick={() => toggle(false)}>
                <PanelLeft />
              </button>
            </div>
            <button className="primary new" onClick={() => create()}>
              <Plus />
              New note <kbd>Alt N</kbd>
            </button>
            <nav>
              {[
                [Search, 'Search', 'search'],
                [Files, 'All notes', 'all'],
                [Star, 'Favorites', 'favorites'],
              ].map(([I, label, kind]) => (
                <button className="row" key={kind} onClick={() => open({ kind })}>
                  <I />
                  {label}
                  {kind === 'search' ? (
                    <kbd>Ctrl K</kbd>
                  ) : (
                    <small>
                      {kind === 'all' ? live.length : live.filter((no) => no.favorite).length}
                    </small>
                  )}
                </button>
              ))}
              <button
                className="row enter-course"
                onClick={() => {
                  history.replaceState(null, '', '#java')
                  learn(true)
                  toggle(!narrow())
                }}
              >
                <BookOpen />
                Learn Java <ChevronRight />
              </button>
            </nav>
            <div className="section-heading">
              Notebooks
              <button title="New notebook" onClick={() => open({ kind: 'book' })}>
                <Plus />
              </button>
            </div>
            <div className="folders">
              {books.map((b) => (
                <div key={b.id} className="folder">
                  <div className="bookrow">
                    <button
                      aria-expanded={!!expanded[b.id]}
                      className="row"
                      onClick={() => expand({ ...expanded, [b.id]: !expanded[b.id] })}
                    >
                      {expanded[b.id] ? <ChevronDown /> : <ChevronRight />}
                      <BookMarked color={b.color} fill={b.color + '24'} />
                      <span>{b.title}</span>
                    </button>
                    <button
                      className="rename"
                      title={'Rename ' + b.title}
                      onClick={() => open({ kind: 'book', book: b })}
                    >
                      <Pen />
                    </button>
                  </div>
                  {expanded[b.id] && (
                    <div className="nested">
                      {live
                        .filter((r) => r.book === b.id)
                        .map((r) => (
                          <button
                            className={'row ' + (n?.id === r.id ? 'active' : '')}
                            key={r.id}
                            onClick={() => select(r)}
                          >
                            <FileText />
                            <span>{titleOf(r)}</span>
                          </button>
                        ))}
                      <button className="row add" onClick={() => create(b.id)}>
                        <Plus />
                        Add note
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="bottom">
              <button className="row" onClick={() => open({ kind: 'trash' })}>
                <Trash2 />
                Trash
              </button>
              <button className="row" onClick={() => open({ kind: 'sync' })}>
                <Smartphone />
                Sync devices{connected && <span className="dot" />}
              </button>
            </div>
          </aside>
        </>
      )}
      <main>
        <header className="top">
          <div className="crumb">
            {(!shown || focus) && (
              <button
                title="Open sidebar"
                onClick={() => {
                  hide(false)
                  toggle(true)
                }}
              >
                <PanelLeft />
              </button>
            )}
            <button
              className="bookname"
              onClick={() => {
                hide(false)
                toggle(true)
                reveal(book.id)
              }}
            >
              <BookMarked color={book.color} />
              <span>{book.title}</span>
            </button>
            <ChevronRight />
            <span>{n ? titleOf(n) : 'All notes'}</span>
          </div>
          <div className="tabs">
            {modes.map(([key, label, I]) => (
              <button className={mode === key ? 'active' : ''} key={key} onClick={() => view(key)}>
                <I />
                {label}
              </button>
            ))}
          </div>
          <div className="actions">
            <button
              className={'status ' + (!synced ? 'warn' : '')}
              title={status}
              onClick={() => open({ kind: 'sync' })}
            >
              {synced ? <CloudCheck /> : <CloudOff />}
              <span>{status === 'Saved locally' ? 'Saved' : status}</span>
            </button>
            {n && (
              <>
                <i />
                <button
                  title={n.favorite ? 'Remove from favorites' : 'Add to favorites'}
                  onClick={() => change({ favorite: !n.favorite })}
                >
                  <Star className={n.favorite ? 'gold' : ''} />
                </button>
                <button className="expand" title="Focus mode" onClick={() => hide(!focus)}>
                  {focus ? <Minimize2 /> : <Maximize2 />}
                </button>
                <button title="Note options" onClick={() => more(!menu)}>
                  <Ellipsis />
                </button>
              </>
            )}
          </div>
          {menu && n && (
            <>
              <div className="dismiss" onClick={() => more(false)} />
              <div className="popup options" onClick={() => more(false)}>
                <small>Paper style</small>
                <div className="paperchoices">
                  {['ruled', 'grid', 'plain'].map((s) => (
                    <button
                      key={s}
                      className={s + (n.style === s ? ' active' : '')}
                      onClick={() => change({ style: s })}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <button onClick={() => change({ art: !n.art })}>
                  <BrainCircuit />
                  {n.art ? 'Remove' : 'Add'} brain doodle
                </button>
                <button onClick={() => open({ kind: 'move' })}>
                  <FolderInput />
                  Move to notebook
                </button>
                <button
                  onClick={() => {
                    const copy = { ...n, id: uid(), title: titleOf(n) + ' (copy)' }
                    edit(copy)
                    select(copy)
                  }}
                >
                  <Copy />
                  Duplicate note
                </button>
                {!android && (
                  <button onClick={exportNote}>
                    <Download />
                    Export text
                  </button>
                )}
                <button
                  onClick={() => {
                    view('write')
                    setTimeout(() => (android ? location.assign('folio:print') : window.print()), 180)
                  }}
                >
                  <Printer />
                  Print / Save PDF
                </button>
                <button className="danger" onClick={trash}>
                  <Trash2 />
                  Move to trash
                </button>
              </div>
            </>
          )}
        </header>
        <section className="workspace">
          {!n ? (
            <div className="study empty">
              <BookOpen size={44} />
              <h2>A fresh page</h2>
              <button className="primary" onClick={() => create()}>
                New note
              </button>
            </div>
          ) : mode === 'write' ? (
            <>
              <Editor
                key={n.id}
                n={n}
                change={change}
                open={(request) => {
                  if (request.kind === 'lesson') {
                    history.replaceState(null, '', '#java/' + (request.index + 1))
                    learn(true)
                  } else open(request)
                }}
                zoom={zoom}
              />
              <div className="zoom">
                <button title="Zoom out" disabled={zoom <= 70} onClick={() => scale(zoom - 10)}>
                  <Minus />
                </button>
                <button title="Reset zoom" onClick={() => scale(100)}>
                  {zoom}%
                </button>
                <button title="Zoom in" disabled={zoom >= 160} onClick={() => scale(zoom + 10)}>
                  <Plus />
                </button>
              </div>
            </>
          ) : (
            <Study key={n.id + mode} n={n} mode={mode} open={open} write={() => view('write')} />
          )}
        </section>
      </main>
      {dialog && (
        <Dialog key={dialog.kind} {...{ dialog, open, notes, books, select, change, reveal }} />
      )}
    </div>
  )
}
if (
  'serviceWorker' in navigator &&
  location.protocol === 'https:' &&
  !/FolioAndroid/.test(navigator.userAgent)
) {
  navigator.serviceWorker.register('/sw.js').catch(() => {})
}
const root = createRoot(document.getElementById('root'))
start()
  .then(() => root.render(<App />))
  .catch(() => root.render(<p>Folio could not open local storage. Allow site storage and reload.</p>))
