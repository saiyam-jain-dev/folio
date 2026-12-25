import React, { useLayoutEffect, useMemo } from 'react'
import { legacy, manuscript } from './chapters.js'
import { Cup, Figure, Pens } from './Illustrations.jsx'
import './book.css'

const pattern =
  /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|@[\w.]+|\b(?:public|private|protected|static|final|class|enum|interface|return|new|try|catch|if|else|for|while|throw|throws|void|int|long|boolean|double|var|extends|implements|record|switch|case|yield|break|continue|true|false|null|select|from|where|order by|limit|join|group by|having|insert|update|into|values|delete|create|index|as|and|or|on)\b|\b\d+\b)/gi
function Code({ value }) {
  return (
    <pre>
      {value.split(pattern).map((s, i) =>
        i % 2 ? (
          <span
            key={i}
            className={
              s.startsWith('//')
                ? 'remark'
                : s.startsWith('"')
                  ? 'literal'
                  : /^\d/.test(s)
                    ? 'digit'
                    : 'keyword'
            }
          >
            {s}
          </span>
        ) : (
          s
        ),
      )}
    </pre>
  )
}
function Facts({ table }) {
  return (
    <table>
      <thead>
        <tr>
          {table[0].map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.slice(1).map(([a, ...rest]) => (
          <tr key={a}>
            <th>{a}</th>
            {rest.map((b, i) => (
              <td key={i}>{b}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
function Index({ sections }) {
  return (
    <article id="contents" className="leaf contents">
      <div className="leafBody">
        <div className="folioLine">
          <span>Java 25 · Backend interviews</span>
          <span>02</span>
        </div>
        <h1>Two weeks of notes</h1>
        <p>
          Read the first 14 chapters in order. For interviews, spend extra time on object behavior, maps,
          thread safety, SQL, transactions and API design. Keep the release changes for a second pass.
        </p>
        <div className="chapters">
          <a href="#interviews">
            <small>Index</small>
            <span>30 interview topics in depth</span>
            <b>3</b>
          </a>
          {sections.map(({ name, day, topics }) => (
            <a key={name} href={'#' + topics[0].id}>
              <small>{day}</small>
              <span>{name}</span>
              <b>{topics[0].num}</b>
            </a>
          ))}
        </div>
        <p className="inknote">
          Code excerpts show the relevant lines. Imports, enclosing classes and application-specific
          dependencies are omitted where they do not affect the result.
        </p>
      </div>
    </article>
  )
}
function InterviewIndex({ sections }) {
  return (
    <article id="interviews" className="leaf">
      <div className="leafBody">
        <div className="folioLine">
          <a href="#contents">Contents</a>
          <span>Interview topics</span>
          <span>03</span>
        </div>
        <h1>30 interview topics in depth</h1>
        <p>
          Start with safe publication, virtual threads, bean creation, transaction rollback and
          configuration. Each page follows one piece of code through to its outcome.
        </p>
        <div className="focusList">
          {sections
            .flatMap((c) => c.topics)
            .filter((t) => t.paths)
            .map((t) => (
              <a key={t.id} href={'#' + t.id}>
                <b>{t.num}</b>
                <span>{t.title}</span>
              </a>
            ))}
        </div>
      </div>
    </article>
  )
}
function Page({ chapter, topic: t }) {
  const first = t.id === 'b0',
    lines = t.code?.split('\n').length || 0
  return (
    <article
      id={t.id}
      className={
        'leaf ' + (lines > 17 ? 'long ' : lines > 11 ? 'medium ' : '') + (first ? 'opening' : '')
      }
    >
      <div className="leafBody">
        <div className="folioLine">
          <a href="#contents">Contents</a>
          <span>
            {chapter.day} · {chapter.name}
          </span>
          <span>{String(t.num).padStart(2, '0')}</span>
        </div>
        {first && <Cup />}
        <h1>{t.title}</h1>
        {t.why && <p className="intro">{t.why}</p>}
        {t.table && <Facts table={t.table} />}
        {t.code && <Code value={t.code} />}
        <Figure topic={t} />
        {first && (
          <pre className="terminal">
            javac App.java{'\n'}java App red "dark blue"{'\n'}
            <strong>2</strong>
          </pre>
        )}
        {t.question && <h2>{t.question}</h2>}
        {t.answer && <p>{t.answer}</p>}
        {t.detail && <p className="inknote">{t.detail}</p>}
        {first && (
          <p className="inknote">
            Java 25 also supports a shorter form with <code>void main()</code>. The classic form above
            works on older releases too. <a href="#j1">Compact source files</a>
          </p>
        )}
        {t.links && (
          <>
            <p>
              For exact API signatures and the full set of Java SE modules, use the Java 25 API index.
              The language and virtual machine specifications define the rules behind the examples.
            </p>
            <div className="chapters">
              {[
                ['Java 25 API index', 'https://docs.oracle.com/en/java/javase/25/docs/api/index.html'],
                ...t.links,
              ].map(([label, url]) => (
                <a key={label} href={url}>
                  {label}
                </a>
              ))}
            </div>
          </>
        )}
        {t.link && /^https:\/\//.test(t.link) && (
          <div className="bookRef">
            <a href={t.link} target="_blank" rel="noopener noreferrer">
              Source · {new URL(t.link).hostname.replace(/^www\./, '')}
            </a>
          </div>
        )}
      </div>
    </article>
  )
}
const empty = []
export const Book = React.memo(function Book({ rows }) {
  const extra = rows.find((r) => r.id === 'private-handbook-v2' && !r.deleted)?.pages || empty
  const sections = useMemo(() => manuscript(extra), [extra])
  useLayoutEffect(() => {
    const hash = location.hash.slice(1)
    const id = hash.startsWith('java/') ? legacy[Number(hash.slice(5)) - 1] : hash
    const scroll = () => {
      if (id) document.getElementById(id)?.scrollIntoView()
    }
    scroll()
    let alive = true
    document.fonts.ready.then(() => {
      if (alive && location.hash.slice(1) === hash) scroll()
    })
    return () => {
      alive = false
    }
  }, [sections])
  return (
    <div className="javaBook">
      <Pens />
      <div className="bookTop">
        <strong>
          Folio <span>/</span> Java 25
        </strong>
        <a href="#notes">My notebooks</a>
      </div>
      {sections.map((c) =>
        c.topics.map((t) => (
          <React.Fragment key={t.id}>
            <Page chapter={c} topic={t} />
            {t.id === 'b0' && (
              <>
                <Index sections={sections} />
                <InterviewIndex sections={sections} />
              </>
            )}
          </React.Fragment>
        )),
      )}
    </div>
  )
})
