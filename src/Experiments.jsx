import React, { useState } from 'react'
import { Play, RotateCcw, ArrowRight } from 'lucide-react'
function Aliases() {
  const [shared, toggle] = useState(true),
    [levels, change] = useState([0, 0])
  const hit = (i) => change(levels.map((n, j) => (j === i ? Math.min(n + 1, 5) : n)))
  return (
    <section className="labpanel experiment">
      <h2>Where does b point?</h2>
      <p>
        Click either method call. Assign a different reference to b and try again. The objects keep their
        own levels.
      </p>
      <div className="siminputs">
        <button className={shared ? 'active' : ''} onClick={() => toggle(true)}>
          b = a
        </button>
        <button className={!shared ? 'active' : ''} onClick={() => toggle(false)}>
          b = other
        </button>
        <button title="Reset levels" onClick={() => change([0, 0])}>
          <RotateCcw />
        </button>
      </div>
      <div className="pointers">
        <div>
          <button onClick={() => hit(0)}>a.hit()</button>
          <button onClick={() => hit(shared ? 0 : 1)}>b.hit()</button>
        </div>
        <svg preserveAspectRatio="none" viewBox="0 0 200 160" fill="none">
          <path stroke="#8868da" strokeWidth="3" d="M0 40H188l-9 -6m9 6l-9 6" />
          <path
            key={String(shared)}
            className="redirect"
            pathLength="1"
            stroke="#279c88"
            strokeWidth="3"
            d={shared ? 'M0 120C90 120 110 55 188 55l-9 -6m9 6l-9 6' : 'M0 120H188l-9 -6m9 6l-9 6'}
          />
        </svg>
        <div>
          {levels.map((n, i) => (
            <div className="object" key={i}>
              Object {i ? 'B' : 'A'}
              <strong key={n}>level = {n}</strong>
            </div>
          ))}
        </div>
      </div>
      <p>
        {shared
          ? 'Both calls change object A. Copying a reference does not duplicate its object.'
          : 'b now points at the object held by other. Reassigning b never resets A.'}
      </p>
    </section>
  )
}
function Joins() {
  const [left, toggle] = useState(true),
    [star, all] = useState(false)
  return (
    <section className="labpanel experiment">
      <h2>What happens to card 8?</h2>
      <p>
        Card 7 has two review rows. Card 8 is brand new. Change either part of the query and follow the
        result.
      </p>
      <div className="siminputs">
        <select
          aria-label="Join type"
          value={left ? 'left' : 'inner'}
          onChange={(e) => toggle(e.target.value === 'left')}
        >
          <option value="left">LEFT JOIN</option>
          <option value="inner">INNER JOIN</option>
        </select>
        <select
          value={star ? 'all' : 'id'}
          aria-label="Count expression"
          onChange={(e) => all(e.target.value === 'all')}
        >
          <option value="id">COUNT(r.id)</option>
          <option value="all">COUNT(*)</option>
        </select>
      </div>
      <div className="stateflow">
        <div>
          <span>Joined rows</span>
          <p>
            7 · review A<br />7 · review B
            {left && (
              <>
                <br />8 · NULL
              </>
            )}
          </p>
        </div>
        <div className="now">
          <span>After grouping</span>
          <p>
            Card 7 → 2
            {left && (
              <>
                <br />
                Card 8 → {star ? 1 : 0}
              </>
            )}
          </p>
        </div>
      </div>
      <p>
        {left
          ? star
            ? 'COUNT(*) includes the placeholder row. It gives a misleading 1 for card 8.'
            : 'COUNT(r.id) ignores the null ID and keeps the new card at zero.'
          : 'Only cards with matching attempts reach the grouping step.'}
      </p>
    </section>
  )
}
const calls = [
  [
    'GET /cards/7',
    'GET → get(7)',
    'find(7) → Card',
    '200 OK',
    'ID 7 exists. MVC serializes the record into JSON.',
  ],
  [
    'GET /cards/abc',
    'ID conversion failed',
    'Skipped',
    '400 Bad Request',
    'The text abc cannot be converted to long. No query runs.',
  ],
  [
    'GET /cards/99',
    'GET → get(99)',
    'find(99) → empty',
    '404 Not Found',
    'The service throws MissingCard. Its web handler returns the problem response.',
  ],
  [
    'POST /cards · blank prompt',
    '@NotBlank fails',
    'Skipped',
    '400 Bad Request',
    'The JSON was readable but the text was blank. The controller body never ran.',
  ],
  [
    'POST /cards · valid prompt',
    'Create request',
    'INSERT card',
    '201 Created',
    'The response includes the new card and a Location header.',
  ],
]
function Route() {
  const [route, set] = useState(0),
    [step, next] = useState(0)
  const data = calls[route]
  return (
    <section className="labpanel experiment">
      <h2>Follow a request</h2>
      <p>Assume only card 7 exists. Each example starts fresh. Predict which requests will reach SQL.</p>
      <div className="siminputs">
        <select
          value={route}
          aria-label="Request"
          onChange={(e) => {
            set(+e.target.value)
            next(0)
          }}
        >
          {calls.map(([label], i) => (
            <option key={label} value={i}>
              {label}
            </option>
          ))}
        </select>
        <button className="primary" onClick={() => next((step + 1) % 4)}>
          {step === 3 ? <RotateCcw /> : <Play />}
          {['Send', 'Trace data', 'See response', 'Reset'][step]}
        </button>
      </div>
      <div className="stateflow">
        {['Spring MVC', 'Database', 'Result'].map((name, i) => (
          <div className={step === i + 1 ? 'now' : ''} key={i}>
            <span>{name}</span>
            <p>{step > i ? data[i + 1] : '?'}</p>
          </div>
        ))}
      </div>
      {step === 3 && <p>{data[4]}</p>}
    </section>
  )
}
function Wiring() {
  const [mode, pick] = useState(0)
  const stores = ['JdbcCards', 'MemoryCards', 'Missing store', 'Two candidates']
  return (
    <section className="labpanel experiment">
      <h2>Build the Spring application</h2>
      <p>
        Pick the storage helpers available at startup. Reviews asks for one CardStore. Can Spring finish
        connecting the objects?
      </p>
      <select aria-label="Available stores" value={mode} onChange={(e) => pick(+e.target.value)}>
        {['SQL only', 'Memory only', 'No implementation', 'SQL and memory, no preference'].map(
          (name, i) => (
            <option key={name} value={i}>
              {name}
            </option>
          ),
        )}
      </select>
      <div key={mode} className="wire">
        {[
          stores[mode],
          mode < 2 ? 'Reviews' : 'Cannot build Reviews',
          mode < 2 ? 'CardsApi' : 'Startup stopped',
        ].map((s, i) => (
          <React.Fragment key={s}>
            {i > 0 && <ArrowRight />}
            <div
              className={mode > 1 ? 'broken' : ''}
              style={{ animationDelay: i * 0.18 + 's', animationFillMode: 'both' }}
            >
              {s}
            </div>
          </React.Fragment>
        ))}
      </div>
      <p>
        {
          [
            'All connected. A request to CardsApi can use Reviews to reach the database.',
            'The controller and service stay the same. The new helper can answer from memory.',
            'There is a promise to supply a store, but no actual object fulfils it. Register an implementation.',
            'Two beans fit, and neither name selects one. Identify the intended bean with @Qualifier or mark a default with @Primary.',
          ][mode]
        }
      </p>
    </section>
  )
}
export function Experiment({ index }) {
  if ([7, 16, 18].includes(index)) return <Wiring />
  if ([4, 5].includes(index)) return <Aliases />
  if (index === 14) return <Joins />
  if ([13, 20, 21, 22].includes(index)) return <Route />
  return null
}
