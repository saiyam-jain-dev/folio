import React, { useState } from 'react'
import { RotateCw, BookOpen, Check, RefreshCw, ArrowRight, ArrowLeft } from 'lucide-react'
import { wordsOf, titleOf } from './examples'
import { Drawing } from './Ink'
import { Network } from './Art'
function topics(n) {
  const groups = []
  let current
  for (const node of n.body.content || []) {
    if (node.type === 'heading') {
      current = { title: wordsOf(node), pieces: [] }
      groups.push(current)
    } else {
      if (!current) {
        current = { title: 'Overview', pieces: [] }
        groups.push(current)
      }
      if (['bulletList', 'orderedList', 'taskList'].includes(node.type))
        current.pieces.push(...node.content)
      else if (wordsOf(node) || ['image', 'sketch', 'network'].includes(node.type))
        current.pieces.push(node)
    }
  }
  return groups.filter((g) => g.pieces.length)
}
function Piece({ node, open }) {
  if (node.type === 'sketch') return <Drawing strokes={node.attrs.strokes} />
  if (node.type === 'network') return <Network onOpen={() => open({ kind: 'network' })} />
  if (node.type === 'codeBlock')
    return <pre style={{ textAlign: 'left', fontSize: 14, whiteSpace: 'pre-wrap' }}>{wordsOf(node)}</pre>
  if (node.type === 'image') return <img src={node.attrs.src} alt="From your note" />
  return <p>{wordsOf(node)}</p>
}
export function Study({ n, mode, open, write }) {
  const groups = topics(n)
  const cards = groups.flatMap((g) =>
    g.pieces.map((node, i) => {
      const text = wordsOf(node)
      const marked = node.content?.find((x) => x.marks?.some((m) => m.type === 'highlight'))
      const term = node.content?.[0]?.content?.[0]
      let question = g.title
      if (marked?.text) question = text.replace(marked.text, '_____')
      else if (term?.marks?.some((m) => m.type === 'bold')) question = term.text
      else if (g.title === 'Overview')
        question = titleOf(n) + (g.pieces.length > 1 ? ' · ' + (i + 1) : '')
      else if (g.pieces.length > 1) question += ' · ' + (i + 1)
      return { question, node }
    }),
  )
  const [index, pick] = useState(0),
    [flip, turn] = useState(false),
    [known, mark] = useState([])
  const count = cards.length
  const at = index % Math.max(count, 1)
  const go = (step) => {
    turn(false)
    pick((at + count + step) % count)
  }
  if (!count)
    return (
      <div className="study empty">
        <BookOpen size={36} />
        <h2>Start with a few thoughts</h2>
        <p>Write a paragraph or sketch an idea. Use headings to group related ideas.</p>
        <button className="primary" onClick={write}>
          Write a note
        </button>
      </div>
    )
  if (mode === 'map')
    return (
      <div className="study map">
        <div className="maproot">{titleOf(n)}</div>
        <div className="branches">
          {groups.map((g, i) => (
            <div
              className="branch"
              key={i}
              style={{ '--accent': ['#cfc0ff', '#a3d7ff', '#92e2c0', '#ffda8a'][i % 4] }}
            >
              <button onClick={() => pick(i === index ? -1 : i)} aria-expanded={i === index}>
                {g.title} <span>{g.pieces.length}</span>
              </button>
              {g.pieces.map((node, j) => (
                <button
                  className="leaf"
                  key={j}
                  onClick={() => open({ kind: 'read', heading: g.title, node })}
                >
                  {node.type === 'sketch' ? (
                    'Handwritten sketch'
                  ) : node.type === 'image' ? (
                    'Image'
                  ) : node.type === 'network' ? (
                    'Network diagram'
                  ) : (
                    <span className={i === index ? '' : 'truncate'}>{wordsOf(node)}</span>
                  )}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    )
  const card = cards[at]
  return (
    <div className="study cards">
      <span>{titleOf(n)}</span>
      <div className="track">
        {cards.map((c, i) => (
          <button
            key={i}
            title={'Card ' + (i + 1)}
            onClick={() => {
              turn(false)
              pick(i)
            }}
            className={i === at ? 'current' : known.includes(i) ? 'known' : ''}
          />
        ))}
      </div>
      <div className={'flip ' + (flip ? 'turned' : '')} key={at}>
        <button className="face" disabled={flip} onClick={() => turn(true)}>
          <small>
            QUESTION {at + 1} / {count}
          </small>
          <strong>{card.question}</strong>
          <span>
            <RotateCw />
            Show answer
          </span>
        </button>
        <div className="face back" inert={!flip}>
          <small>ANSWER</small>
          <div className="answer">
            <Piece node={card.node} open={open} />
          </div>
          <button onClick={() => turn(false)}>
            <RotateCw />
            Show question
          </button>
        </div>
      </div>
      <div className="study-actions">
        <button title="Previous card" onClick={() => go(-1)}>
          <ArrowLeft />
        </button>
        <button
          onClick={() => {
            mark(known.filter((i) => i !== at))
            go(1)
          }}
        >
          <RefreshCw />
          Review again
        </button>
        <button
          className="primary"
          onClick={() => {
            if (!known.includes(at)) mark([...known, at])
            go(1)
          }}
        >
          <Check />
          Got it
        </button>
        <button onClick={() => go(1)} title="Next card">
          <ArrowRight />
        </button>
      </div>
      {known.length === count ? (
        <button
          onClick={() => {
            mark([])
            pick(0)
            turn(false)
          }}
        >
          All done! Start again
        </button>
      ) : (
        <span>
          {known.length} of {count} learned
        </span>
      )}
    </div>
  )
}
export { Piece }
