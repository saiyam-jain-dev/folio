import React, { useState } from 'react'
import { ArrowRight, Play, RotateCcw, Pencil } from 'lucide-react'
import { pages } from './handbook'
import lessons from './course'
export function Flow({ index, launch }) {
  const l = lessons[index]
  if (!l) return null
  return (
    <button className="lessonflow" onClick={() => launch(index)} title="Reopen interactive lesson">
      {l.steps.map(([name, val], i) => (
        <React.Fragment key={name}>
          {i !== 0 && <ArrowRight />}
          <span>
            {name}
            <b>{val}</b>
          </span>
        </React.Fragment>
      ))}
      <Play />
    </button>
  )
}
function First() {
  const [message, write] = useState('Hello'),
    [built, compile] = useState('Why Java?'),
    [out, print] = useState(null)
  return (
    <section className="labpanel experiment">
      <h2>Try changing the message</h2>
      <p>
        The source now says Hello. Press Run first. Then press Compile and Run. Watch which box changes
        each time.
      </p>
      <div className="mini-build">
        <label>
          First.java
          <input
            aria-label="Source message"
            maxLength={32}
            value={message}
            onChange={(e) => write(e.target.value)}
          />
        </label>
        <button onClick={() => compile(message)}>
          Compile
          <ArrowRight />
        </button>
        <div>
          First.class<strong key={built}>{built || '""'}</strong>
        </div>
        <button onClick={() => print(built)}>
          Run
          <Play />
        </button>
        <div>
          Output<strong key={out}>{out === null ? '?' : out || 'Blank line'}</strong>
        </div>
      </div>
      {out !== null && (
        <p aria-live="polite">
          {out === message
            ? 'The running program printed the new text.'
            : out === built
              ? 'Run used the old class. Compile the edited source and try Run again.'
              : 'Your new class is ready. Run it to see the latest output.'}
        </p>
      )}
    </section>
  )
}
function Counter({ stream }) {
  const [flags, flip] = useState([true, false, true]),
    [pos, setPos] = useState(0)
  const [reverse, swap] = useState(false)
  const cells = stream ? [0, 3, 1] : flags
  const result = cells.slice(0, pos)
  const step = stream
    ? reverse
      ? result.map((n) => n + 1).filter((n) => n < 2)
      : result.filter((n) => n < 2).map((n) => n + 1)
    : result.filter(Boolean)
  return (
    <section className="labpanel experiment">
      <h2>{stream ? 'Does order matter?' : 'Turn the slips over'}</h2>
      <p>
        {stream
          ? 'Swap the order. Watch which numbers reach the end.'
          : 'Tap an answer to change it. Then take one step at a time and watch the tally.'}
      </p>
      <div className="siminputs">
        {stream && (
          <button
            onClick={() => {
              swap(!reverse)
              setPos(0)
            }}
          >
            {reverse ? 'Map, then filter' : 'Filter, then map'} <RotateCcw />
          </button>
        )}
        {cells.map((v, i) => (
          <button
            className={i < pos ? 'active' : ''}
            disabled={stream}
            key={i}
            onClick={() => {
              flip(flags.map((f, j) => (i === j ? !f : f)))
              setPos(0)
            }}
          >
            {String(v)}
          </button>
        ))}
        <button className="primary" onClick={() => setPos((pos + 1) % 4)}>
          {pos === 3 ? 'Reset' : 'Step'} <ArrowRight />
        </button>
      </div>
      <div className="tally" key={pos}>
        {stream ? 'Output = [' + step.join(', ') + ']' : 'hits = ' + step.length}
      </div>
    </section>
  )
}
export function Everyday({ index, save, note }) {
  const [title, story, translation] = pages[index]
  return (
    <>
      <div className="plainpage">
        <div className="plainhead">
          <h2>{title}</h2>
          <button onClick={save} title="Open as editable notebook page">
            <Pencil />
            {note ? 'My page' : 'Save as note'}
          </button>
        </div>
        <p>{story}</p>
        <p>{translation}</p>
      </div>
      {index === 0 && <First />}
      {(index === 2 || index === 9) && <Counter stream={index === 9} />}
    </>
  )
}
export function WhatIf({ index }) {
  const [, , , tip, q, a, b, reason] = pages[index]
  const [answer, choose] = useState(null)
  return (
    <section className="practice">
      <small>READ IT LIKE THIS</small>
      <p>{tip}</p>
      <small>CHANGE ONE THING</small>
      <p>{q}</p>
      <div className="choices">
        {(index % 3 === 1 ? [b, a] : index % 3 === 2 ? [b, a] : [a, b]).map((s) => (
          <button
            key={s}
            className={answer === s ? (s === a ? 'correct' : 'wrong') : ''}
            onClick={() => choose(s)}
          >
            {s}
          </button>
        ))}
      </div>
      {answer && (
        <p aria-live="polite">
          {answer === a ? 'Exactly. ' : 'Try again. '}
          {reason}
        </p>
      )}
    </section>
  )
}
