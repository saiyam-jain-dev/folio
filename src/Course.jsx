import React, { useState, useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Pause,
  Check,
  ChevronDown,
  ChevronRight,
  FileCode2,
  Boxes,
  SquareTerminal,
  ExternalLink,
  PanelLeft,
  PenLine,
  Database,
  Workflow,
  Layers,
  CloudCheck,
  AlarmClock,
  ArrowUpRight,
  Code2,
  FileJson,
  FlaskConical,
} from 'lucide-react'
import { Everyday, WhatIf } from './Walkthrough'
import { studyPage } from './handbook'
import { Experiment } from './Experiments'
import lessons, { modules } from './course'
import { Logo } from './Art'
import { edit, useLibrary } from './storage'
import { paper } from './examples'
import './course.css'
const pad = (n) => String(n).padStart(2, '0')
const project = 'https://github.com/saiyam-jain-dev/folio/tree/main/lab'
const ids = (i) => 'lesson-' + (i + 1)
const day = 86400000
const schedule = [1, 3, 7, 14, 30]
const themed = [
  [FileCode2, Boxes, SquareTerminal],
  [Boxes, Layers, Workflow],
  [Layers, Workflow, SquareTerminal],
  [FileJson, Workflow, Database],
  [Boxes, Workflow, Layers],
  [FileJson, Workflow, Database],
  [FlaskConical, Workflow, SquareTerminal],
]
function Timeline({ steps, group }) {
  const [at, setAt] = useState(0),
    [play, run] = useState(false)
  useEffect(() => {
    if (!play) return
    const id = setTimeout(() => {
      if (at < 2) setAt(at + 1)
      else run(false)
    }, 3800)
    return () => clearTimeout(id)
  }, [play, at])
  function jump(n) {
    run(false)
    setAt(n)
  }
  return (
    <div className="timeline">
      <div className="tlhead">
        <span>STEP {at + 1} OF 3</span>
        <button title="Restart" onClick={() => jump(0)}>
          <RotateCcw />
        </button>
        <button
          className="play"
          onClick={() => {
            if (!play && at === 2) setAt(0)
            run(!play)
          }}
        >
          {play ? <Pause /> : <Play />}
          {play ? 'Pause' : 'Play steps'}
        </button>
      </div>
      <div className="scene" style={{ '--step': at }}>
        <div className="rail">
          <div />
        </div>
        {steps.map(([name, value], i) => {
          const Icon = themed[group][i]
          return (
            <button
              className={'station pos' + i + (i === at ? ' lit' : '')}
              key={i}
              onClick={() => jump(i)}
              aria-pressed={i === at}
            >
              <span className="tile">
                <span />
                <span />
                <Icon />
              </span>
              <b>{name}</b>
              <code>{value}</code>
            </button>
          )
        })}
      </div>
      <div className="explain">
        <button title="Previous step" onClick={() => jump(at - 1)} disabled={!at}>
          <ArrowLeft />
        </button>
        <p key={at}>{steps[at][2]}</p>
        <button title="Next step" onClick={() => jump(at + 1)} disabled={at === 2}>
          <ArrowRight />
        </button>
      </div>
    </div>
  )
}
function Simulator() {
  const [level, setLevel] = useState(2),
    [outcome, pick] = useState('hit'),
    [history, log] = useState([])
  const remembered = outcome !== 'miss'
  const next = remembered ? Math.min(5, level + 1) : 0
  const fail = outcome === 'fail'
  const [played, play] = useState(null)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  function run() {
    const before = level
    play(0)
    timer.current = setTimeout(() => {
      play(1)
      timer.current = setTimeout(() => {
        play(2)
        if (!fail) setLevel(next)
        log((h) =>
          [{ before, attempt: next, final: fail ? before : next, fail, remembered }, ...h].slice(0, 6),
        )
      }, 900)
    }, 900)
  }
  const running = played === 0 || played === 1
  const before = played === 2 ? history[0].before : level
  const attempt = played === 2 ? history[0].attempt : next
  return (
    <section className="labpanel">
      <h2>Try a review</h2>
      <p>
        Predict the saved level before you run. Change the starting value, then try a failed database
        write. This is a simulation of the Java lab.
      </p>
      <div className="siminputs">
        <label>
          Level{' '}
          <select
            disabled={running}
            value={level}
            onChange={(e) => {
              play(null)
              setLevel(+e.target.value)
            }}
          >
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <option key={i}>{i}</option>
            ))}
          </select>
        </label>
        <select
          aria-label="Review outcome"
          value={outcome}
          disabled={running}
          onChange={(e) => {
            play(null)
            pick(e.target.value)
          }}
        >
          <option value="hit">Remembered</option>
          <option value="miss">Forgot</option>
          <option value="fail">Hit, then log fails</option>
        </select>
        <button disabled={running} className="primary" onClick={run}>
          <Play />
          Run
        </button>
      </div>
      <div className="stateflow">
        {['Load card', 'Apply rule', fail ? 'Roll back' : 'Commit'].map((label, i) => (
          <div key={i} className={played === i ? 'now' : ''}>
            <span>{label}</span>
            <b>{(played === null && i > 0) || i > played ? '?' : [before, attempt, level][i]}</b>
          </div>
        ))}
      </div>
      {played === 2 && (
        <p>
          {fail
            ? 'The log insert failed. The database kept the old level even though Java computed a new one.'
            : remembered
              ? 'The hit adds one level up to a maximum of five. The new level and a review row commit together.'
              : 'The miss resets progress to zero. False is a valid review.'}
        </p>
      )}
      {history.length > 0 && (
        <details>
          <summary>Recent runs</summary>
          {history.map((s, i) => (
            <p key={i}>
              {s.fail ? 'Log failed' : s.remembered ? 'Hit' : 'Miss'} · {s.before} → {s.attempt} · stored{' '}
              {s.final}
            </p>
          ))}
        </details>
      )}
    </section>
  )
}
function Knowledge({ l, progress, index, advance }) {
  const [answer, choose] = useState(null),
    [saved, save] = useState(false)
  const [show, unhide] = useState(false)
  const ready = progress && progress.due <= Date.now()
  const interval = schedule[Math.min(progress?.streak || 0, 4)]
  function grade(ok) {
    const streak = ok ? Math.min(5, (progress?.streak || 0) + 1) : 0
    edit({
      id: ids(index),
      type: 'progress',
      title: l.title,
      streak,
      completed: ok || !!progress?.completed,
      due: Date.now() + (ok ? interval * day : 600000),
    })
    save(true)
  }
  return (
    <div className="quiz">
      <small>{ready ? 'DUE FOR REVIEW' : 'RECALL CHECK'}</small>
      <h2>{l.question}</h2>
      {!show ? (
        <button className="secondary" onClick={() => unhide(true)}>
          I have a prediction <ArrowRight />
        </button>
      ) : (
        <div className="choices">
          {l.answers.map((a, i) => (
            <button
              key={a}
              disabled={answer !== null}
              className={answer !== null && a === l.correct ? 'correct' : answer === a ? 'wrong' : ''}
              onClick={() => choose(a)}
            >
              <b>{'ABC'[i]}</b>
              {a}
            </button>
          ))}
        </div>
      )}
      {answer !== null && (
        <div className="feedback">
          <strong>{answer === l.correct ? 'Correct.' : 'Look again.'}</strong> {l.reason}
          {!saved && (!progress || ready || !progress.completed) ? (
            <footer>
              <button onClick={() => grade(false)}>Review in 10 min</button>
              {answer === l.correct && (
                <button className="primary" onClick={() => grade(true)}>
                  <Check />
                  Review in {interval} {interval === 1 ? 'day' : 'days'}
                </button>
              )}
            </footer>
          ) : (
            <p>Next review · {new Date(progress.due).toLocaleString()}</p>
          )}
        </div>
      )}
    </div>
  )
}
function Block({ l, index, notes, select, progress, advance }) {
  const [writing, set] = useState(() => localStorage.getItem('draft-' + index) || '')
  const [copied, copy] = useState(false)
  const note = notes.find((n) => n.lesson === index && !n.deleted)
  function capture() {
    if (note) {
      select(note)
      return
    }
    const body = studyPage(l, index, writing.trim())
    const n = paper(l.title, 'java', body, { lesson: index })
    edit(n)
    localStorage.removeItem('draft-' + index)
    select(n)
  }
  return (
    <>
      <Everyday index={index} save={capture} note={note} />
      <Experiment index={index} />
      {[1, 3, 6, 23].includes(index) && <Simulator />}
      <p className="why">{l.why}</p>
      <Timeline steps={l.steps} group={l.group} />
      <div className="coursegrid">
        <div>
          <div className="codeblock">
            <div>
              <Code2 />
              {['http', 'sql', 'maven', 'config', 'health'].includes(l.key) ? 'Example' : 'Java'}
              <button
                onClick={() =>
                  navigator.clipboard
                    .writeText(l.code)
                    .then(() => {
                      copy(true)
                      setTimeout(() => copy(false), 1500)
                    })
                    .catch(() => window.prompt('Copy the example', l.code))
                }
                title="Copy example"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <pre>
              {l.code.split('\n').map((s, i) => (
                <div className={s.trim().startsWith('//') ? 'comment' : ''} key={i}>
                  <span>{i + 1}</span>
                  {s}
                </div>
              ))}
            </pre>
          </div>
          <WhatIf index={index} />
          <section className="practice">
            <small>MAKE IT YOURS</small>
            <p>{l.task}</p>
            <a target="_blank" rel="noreferrer" href={l.link}>
              Read the reference <ArrowUpRight />
            </a>
          </section>
        </div>
        <div>
          <Knowledge l={l} index={index} progress={progress} advance={advance} />
          <section className="practice">
            <small>FROM THE EXAMPLE</small>
            {l.steps.map(([label, value, detail]) => (
              <details key={label}>
                <summary>
                  {label} · {value}
                </summary>
                <p>{detail}</p>
              </details>
            ))}
          </section>
        </div>
      </div>

      <section className="capture">
        <h2>Explain it in your own words</h2>
        {note ? (
          <p>Your editable page is saved in the Java notebook.</p>
        ) : (
          <textarea
            aria-label="My explanation"
            placeholder="What changed, why did it change, and what would happen if I changed one input?"
            value={writing}
            onChange={(e) => {
              set(e.target.value)
              localStorage.setItem('draft-' + index, e.target.value)
            }}
          />
        )}
        <button className="secondary" onClick={capture}>
          <PenLine />
          {note ? 'Open my note' : 'Create my note'}
        </button>
      </section>

      <div className="bridge">
        <b>Before moving on</b>
        <p>{modules[l.group][1]}</p>
        <b>Save for later</b>
        <p>{modules[l.group][2]}</p>
      </div>
      <footer>
        <button className="primary" onClick={advance}>
          {index === lessons.length - 1 ? 'Return to the path' : 'Next lesson'}
          <ArrowRight />
        </button>
      </footer>
    </>
  )
}
function Lab() {
  const files = import.meta.glob(
    ['../lab/FirstCard.java', '../lab/src/**/*.java', '../lab/src/**/*.sql', '../lab/pom.xml'],
    { query: '?raw', import: 'default', eager: true },
  )
  const [file, pick] = useState('../lab/FirstCard.java')
  return (
    <>
      <p className="why">
        One app, two starting points. Run the plain Java card first. Then follow the same rule through a
        real Spring Boot API. The project uses Java 21 or newer, Boot 4.2, Maven and a temporary H2
        database.
      </p>
      <Simulator />
      <section className="labpanel">
        <h2>Read the working project</h2>
        <p>
          Open FirstCard.java, then Card.java, Reviews.java and CardsApi.java. Read the tests to see the
          expected results.
        </p>
        <select value={file} aria-label="Project file" onChange={(e) => pick(e.target.value)}>
          {Object.keys(files).map((k) => (
            <option key={k} value={k}>
              {k.split('/').at(-1)}
            </option>
          ))}
        </select>
        <div className="codeblock">
          <pre>{files[file]}</pre>
        </div>
        <a href={project} target="_blank" rel="noreferrer">
          Open the Java project <ExternalLink />
        </a>
      </section>
      <section className="labpanel">
        <h2>Run it on your computer</h2>
        <p>
          In the lab directory, run these commands one at a time. The last starts a local API. The seven
          automated tests include a failed write and a rollback check.
        </p>
        <div className="codeblock">
          <pre>{'java FirstCard.java\nmvn test\nmvn spring-boot:run'}</pre>
        </div>
        <p>
          Try the requests in the project README. The database resets when the process stops. This local
          exercise has no login, so keep it on localhost.
        </p>
      </section>
    </>
  )
}
export function Course({ leave, select, open, initial }) {
  const { rows, status } = useLibrary()
  const [index, pick] = useState(initial),
    [expanded, expand] = useState(lessons[initial]?.group ?? 0)
  const [visible, toggle] = useState(false)
  const [, tick] = useState(0)
  useEffect(() => {
    const time = setInterval(() => tick((t) => t + 1), 15000)
    return () => clearInterval(time)
  }, [])
  const scrolling = useRef()
  useEffect(() => {
    if (lessons[index]) localStorage.setItem('java-index', index)
  }, [index])
  const result = (i) => rows.find((r) => r.id === ids(i))
  const due = lessons.map((_, i) => i).filter((i) => result(i)?.due <= Date.now())
  const done = lessons.filter((l, i) => result(i)?.completed).length
  function go(i) {
    pick(i)
    toggle(false)
    if (lessons[i]) {
      expand(lessons[i].group)
      localStorage.setItem('java-index', i)
    }
    history.replaceState(null, '', '#java/' + (i + 1))
    scrolling.current?.scrollTo(0, 0)
  }
  const l = lessons[index]
  return (
    <div className={'academy ' + (visible ? 'opened' : '')}>
      {visible && <div className="veil" onClick={() => toggle(false)} />}
      <aside>
        <div className="brand">
          <Logo />
          Folio
        </div>
        <button className="return" onClick={leave}>
          <ArrowLeft />
          My notebooks
        </button>
        <div className="path-head">
          <b>Java backend</b>
          <span>
            {done} / {lessons.length}
          </span>
        </div>
        <progress value={done} max={lessons.length} />
        <div className="folders">
          {modules.map(([label], g) => (
            <div key={g}>
              <button className="row topic" onClick={() => expand(g === expanded ? -1 : g)}>
                <b>{g + 1}</b>
                {label}
                {g === expanded ? <ChevronDown /> : <ChevronRight />}
              </button>
              {expanded === g &&
                lessons.map((lesson, i) =>
                  lesson.group === g ? (
                    <button
                      key={i}
                      onClick={() => go(i)}
                      className={'row lesson ' + (i === index ? 'active' : '')}
                    >
                      {due.includes(i) ? (
                        <AlarmClock />
                      ) : result(i)?.completed ? (
                        <Check />
                      ) : (
                        <span>{pad(i + 1)}</span>
                      )}
                      {lesson.title}
                    </button>
                  ) : null,
                )}
            </div>
          ))}
        </div>
        <div className="bottom">
          <button className="row" onClick={() => go(lessons.length)}>
            <FlaskConical />
            Code lab
          </button>
          <button className="row" onClick={() => open({ kind: 'sync' })}>
            <CloudCheck />
            Sync devices
          </button>
        </div>
      </aside>
      <main>
        <header className="learnbar">
          <button className="openpath" title="Lesson list" onClick={() => toggle(true)}>
            <PanelLeft />
          </button>
          <button className="mobileback" title="Back to notes" onClick={leave}>
            <ArrowLeft />
          </button>
          <span>{l ? modules[l.group][0] : 'Code lab'}</span>
          {due.length > 0 && (
            <button
              className="due"
              onClick={() => {
                go(due[0])
                requestAnimationFrame(() =>
                  document.querySelector('.quiz')?.scrollIntoView({ block: 'center' }),
                )
              }}
            >
              <AlarmClock />
              {due.length} due
            </button>
          )}
          <button className="status" title={status} onClick={() => open({ kind: 'sync' })}>
            <CloudCheck />
            {status}
          </button>
          <button title="Previous lesson" disabled={index === 0} onClick={() => go(index - 1)}>
            <ArrowLeft />
          </button>
          <button title="Next lesson" onClick={() => go((index + 1) % 29)}>
            <ArrowRight />
          </button>
        </header>
        <div ref={scrolling} className="course-scroll">
          <div className="coursepage">
            {l ? (
              <>
                <div className="eyebrow">
                  LESSON {pad(index + 1)} / 28 <span>{l.priority}</span>
                </div>
                <h1>{l.title}</h1>
                <Block
                  key={index}
                  index={index}
                  l={l}
                  progress={result(index)}
                  advance={() => go((index + 1) % 28)}
                  notes={rows}
                  select={select}
                />
              </>
            ) : (
              <>
                <h1>From a card to an API</h1>
                <Lab />
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
