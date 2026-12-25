import React from 'react'
const ink = '#383153',
  violet = '#7142ce',
  blue = '#bce4ff',
  lilac = '#dbcbff',
  green = '#a8edd5',
  gold = '#ffe591',
  pink = '#ffc7c9'
export function Cup() {
  return (
    <svg className="javaCup" viewBox="0 0 180 148" aria-hidden="true">
      <ellipse cx="88" cy="134" rx="66" ry="7" fill="#e6dfff" />
      <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M127 59 Q164 48 156 80 Q151 99 120 97 L120 86 Q144 88 144 71 Q144 66 126 71Z"
          fill={lilac}
        />
        <path d="M34 53 C39 113 53 124 83 124 Q130 125 131 52" fill={lilac} />
        <ellipse cx="82.5" cy="52" rx="48" ry="11" fill="#fff9ef" />
        <path d="M43 58 Q75 42 121 57 Q90 69 43 58" fill="#ab705b" strokeWidth="2" />
        <path d="M64 36 C43 15 97 23 81 5 M89 38 C72 25 111 22 105 10" stroke={violet} />
        <path d="M46 68 Q49 94 57 101" stroke="white" strokeWidth="5" />
        <path d="M68 83v4m34 -4v4" strokeWidth="5" />
        <path d="M79 92q6 9 13 -1" />
        <path
          fill={gold}
          strokeWidth="2"
          d="M20 21 Q21 34 31 35 Q21 36 20 48 Q19 36 9 35 Q19 34 20 21 M148 15 Q149 25 157 26 Q149 28 148 38 Q146 28 139 26 Q146 25 148 15"
        />
        <path d="M22 87l-10 4m16 6 -8 8m115 5 10 6m-14 0 4 8" stroke={violet} />
      </g>
    </svg>
  )
}
function Box({ x, y, w = 142, h = 48, color = blue, children }) {
  return (
    <g transform={`translate(${x},${y})`}>
      <path
        d={`M7 1 Q${w / 2} -2 ${w - 6} 1 Q${w + 2} 1 ${w} 9 L${w - 1} ${h - 7} Q${w} ${h + 1} ${w - 9} ${h} L8 ${h - 1} Q-1 ${h} 0 ${h - 9} L1 7 Q0 0 7 1Z`}
        stroke={ink}
        strokeWidth="2.3"
        fill={color}
      />
      <text x={w / 2} y={h / 2 + 7}>
        {children}
      </text>
    </g>
  )
}
function Node({ x, y, color = blue, children }) {
  return (
    <g>
      <circle cx={x} cy={y} r="23" fill={color} stroke={ink} strokeWidth="2.5" />
      <path
        d={`M${x - 15} ${y - 5} q 1 -8 10 -10`}
        stroke="white"
        fill="none"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <text x={x} y={y + 7}>
        {children}
      </text>
    </g>
  )
}
function Arrow({ d }) {
  return (
    <path
      d={d}
      stroke={violet}
      strokeWidth="2.7"
      strokeLinecap="round"
      fill="none"
      markerEnd="url(#javaArrow)"
    />
  )
}
export function Pens() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <marker id="javaArrow" markerWidth="9" markerHeight="9" refX="6" refY="4" orient="auto">
          <path
            d="M1 1 L6 4 L1 7"
            fill="none"
            stroke={violet}
            strokeWidth="1.3"
            strokeLinejoin="round"
          />
        </marker>
      </defs>
    </svg>
  )
}
const art = {
  scoped: [
    'The outer binding survives the nested call',
    164,
    <>
      <rect x="15" y="9" width="495" height="142" rx="20" fill="#e6f3ff" stroke={ink} strokeWidth="2" />
      <text x="263" y="43">
        Outer binding A
      </text>
      <Box x={37} y={73} w={90}>
        A
      </Box>
      <Arrow d="M134 98h47" />
      <Box x={192} y={62} h={69} w={140} color={lilac}>
        Inner B
      </Box>
      <Arrow d="M340 98h47" />
      <Box x={397} y={73} w={90}>
        A
      </Box>
      <Arrow d="M518 98h34" />
      <text x="593" y="60">
        Bound?
      </text>
      <text x="595" y="104">
        false
      </text>
    </>,
  ],
  poolwait: [
    'Pool capacity 2, free connections 0',
    183,
    <>
      <Box x={8} y={11} w={136}>
        Request A
      </Box>
      <Box x={8} y={119} w={136}>
        Request B
      </Box>
      <Arrow d="M152 36h74" />
      <Arrow d="M152 143h74" />
      <rect x="237" y="3" width="167" height="175" rx="12" fill="#fff8da" stroke={ink} strokeWidth="2" />
      <Box x={248} y={13} color={gold}>
        C1 held
      </Box>
      <Box x={248} y={116} color={gold}>
        C2 held
      </Box>
      <text x="320" y="97">
        pool full
      </text>
      <Arrow d="M416 36 Q490 36 505 65" />
      <Arrow d="M416 146 Q490 146 505 116" />
      <Box x={464} y={67} w={169} color={pink}>
        both waiting
      </Box>
    </>,
  ],
  retries: [
    'Worst case with three full 300 ms attempts',
    142,
    <>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${20 + i * 218},0)`}>
          <Box x={0} y={35} w={163} color={i === 2 ? pink : blue}>
            Attempt {i + 1}
          </Box>
          <text x="82" y="64" transform="translate(0,49)">
            300 ms
          </text>
          {i < 2 && (
            <>
              <path d="M164 58h52" stroke={violet} strokeWidth="5" strokeDasharray="5 4" />
              <text x="191" y="25">
                100 ms
              </text>
            </>
          )}
        </g>
      ))}
    </>,
  ],
  publish: [
    'The volatile write links the two threads',
    163,
    <>
      <text x="70" y="45">
        Writer
      </text>
      <text x="70" y="135">
        Reader
      </text>
      <Box x={144} y={12} w={168}>
        count = 42
      </Box>
      <Arrow d="M321 36h97" />
      <Box x={430} y={12} w={190} color={lilac}>
        ready = true
      </Box>
      <Arrow d="M515 68 C506 92 229 68 229 98" />
      <Box x={144} y={106} w={168} color={lilac}>
        reads true
      </Box>
      <Arrow d="M321 130h97" />
      <Box x={430} y={106} w={190} color={green}>
        reads 42
      </Box>
    </>,
  ],
  scopefail: [
    'Failure cancels the unfinished sibling',
    164,
    <>
      <Box x={5} y={58} w={117}>
        fork
      </Box>
      <Arrow d="M131 78 Q161 36 202 36" />
      <Arrow d="M131 87 Q161 130 202 130" />
      <Box x={212} y={8} w={178} color={pink}>
        rows failed
      </Box>
      <Box x={212} y={106} w={178} color={gold}>
        user waiting
      </Box>
      <Arrow d="M402 32h56" />
      <Arrow d="M402 131h56" />
      <Box x={468} y={8} w={166} color={pink}>
        join throws
      </Box>
      <Box x={468} y={106} w={166} color={gold}>
        interrupt
      </Box>
      <Arrow d="M305 63v34" />
    </>,
  ],
  override: [
    'Higher precedence wins for this one property',
    160,
    <>
      {['Packaged   20', 'Profile   40', 'Environment   60', 'Command line   80'].map((s, i) => (
        <g key={s}>
          <rect
            x={12 + i * 44}
            y={120 - i * 38}
            width={290}
            height={35}
            rx={6}
            fill={[blue, lilac, gold, green][i]}
            stroke={ink}
          />
          <text x={157 + i * 44} y={144 - i * 38}>
            {s}
          </text>
        </g>
      ))}
      <Arrow d="M464 131 Q533 50 447 23" />
      <text x="565" y="80">
        wins
      </text>
    </>,
  ],
  b0: [
    'The method declaration',
    174,
    <>
      <text x="90" y="25">
        visible to callers
      </text>
      <text x="303" y="25">
        no return value
      </text>
      <text x="530" y="25">
        command-line arguments
      </text>
      <Arrow d="M87 34 Q79 49 80 62" />
      <Arrow d="M296 34 Q274 48 274 62" />
      <Arrow d="M515 34 Q529 47 532 62" />
      {['public', 'static', 'void', 'main', '(String[] args)'].map((s, i) => (
        <g key={s}>
          <path
            d={`M${[34, 135, 237, 309, 380][i]} 90 l${[91, 90, 66, 65, 228][i]} -3`}
            stroke={[lilac, green, gold, pink, blue][i]}
            strokeWidth="31"
          />
          <text className="sig" x={[80, 180, 270, 343, 495][i]} y="96">
            {s}
          </text>
        </g>
      ))}
      <Arrow d="M160 138 Q178 134 180 113" />
      <Arrow d="M384 138 Q348 136 344 113" />
      <text x="155" y="161">
        no instance needed
      </text>
      <text x="425" y="161">
        method name
      </text>
    </>,
  ],
  b8: [
    'Two references to the same row',
    166,
    <>
      <Box x={25} y={15}>
        a[0]
      </Box>
      <Box x={25} y={101} color={lilac}>
        b[0]
      </Box>
      <Arrow d="M176 41 Q245 41 311 74" />
      <Arrow d="M176 124 Q258 126 311 91" />
      <Box x={325} y={54} w={98} h={58} color={green}>
        2
      </Box>
      <Box x={425} y={54} w={98} h={58} color={gold}>
        7
      </Box>
      <text x="427" y="32">
        shared int[]
      </text>
      <text x="443" y="147">
        index 1 changed from 4 to 7
      </text>
    </>,
  ],
  b10: [
    'Mutation and reassignment',
    178,
    <>
      <text x="148" y="21">
        After values[0] = 8
      </text>
      <text x="475" y="21">
        After values = new int[]{'{3}'}
      </text>
      {[0, 333].map((x) => (
        <g key={x} transform={`translate(${x},0)`}>
          <Box x={10} y={38} w={112}>
            original
          </Box>
          <Box x={10} y={115} w={112} color={lilac}>
            values
          </Box>
          <Arrow d={x ? 'M130 62 H197' : 'M130 62 Q177 62 199 91'} />
          <Arrow d={x ? 'M130 139 H197' : 'M130 139 Q177 139 199 107'} />
          <Box x={210} y={x ? 38 : 76} w={76} color={green}>
            [8]
          </Box>
          {x > 0 && (
            <Box x={210} y={115} w={76} color={gold}>
              [3]
            </Box>
          )}
        </g>
      ))}
    </>,
  ],
  j27: [
    'A lost update when count starts at 4',
    160,
    <>
      {['Thread A', 'Thread B'].map((s, i) => (
        <g key={s} transform={`translate(0,${i * 68 + 8})`}>
          <text x="65" y="31">
            {s}
          </text>
          <Box x={135} y={0} w={110}>
            read 4
          </Box>
          <Arrow d="M255 24h42" />
          <Box x={309} y={0} color={lilac} w={110}>
            4 + 1
          </Box>
          <Arrow d="M430 24h42" />
          <Box x={484} y={0} color={pink} w={128}>
            write 5
          </Box>
        </g>
      ))}
      <text x="332" y="153">
        Two increments, final value 5 instead of 6
      </text>
    </>,
  ],
  j20: [
    'Stack frames for sum(2)',
    186,
    <>
      {['sum(0)   →   0', 'sum(1)   →   1 + 0', 'sum(2)   →   2 + 1'].map((s, i) => (
        <Box key={s} x={197} y={i * 56 + 12} w={241} color={[green, lilac, blue][i]}>
          {s}
        </Box>
      ))}
      <text x="90" y="101">
        call
      </text>
      <text x="551" y="101">
        return
      </text>
      <Arrow d="M166 149 Q133 85 169 32" />
      <Arrow d="M469 32 Q507 92 469 149" />
    </>,
  ],
  d4: [
    'Three windows of size two',
    174,
    <>
      {[7, 6, 9].map((sum, i) => (
        <g key={sum} transform={`translate(30,${i * 56 + 6})`}>
          {[2, 5, 1, 8].map((v, j) => (
            <Box
              key={j}
              x={j * 80}
              y={0}
              w={74}
              h={44}
              color={j === i || j === i + 1 ? [blue, lilac, green][i] : '#faf9ff'}
            >
              {v}
            </Box>
          ))}
          <Arrow d="M325 22h64" />
          <text x="468" y="29">
            sum = {sum}
          </text>
        </g>
      ))}
    </>,
  ],
  d17: [
    'Why the node 6 breaks the ordering',
    192,
    <>
      <path d="M166 34 L83 99 L166 164" stroke={ink} fill="none" strokeWidth="3" />
      <Node x={166} y={34}>
        4
      </Node>
      <Node x={83} y={99} color={green}>
        2
      </Node>
      <Node x={166} y={164} color={pink}>
        6
      </Node>
      <text x="402" y="45">
        Entire left subtree must be below 4
      </text>
      <text x="400" y="104">
        Right child of 2 must exceed 2
      </text>
      <text x="396" y="171">
        Required range 2 &lt; value &lt; 4
      </text>
      <Arrow d="M250 166h-46" />
    </>,
  ],
  d19: [
    'Breadth-first traversal from 0',
    170,
    <>
      <path d="M89 80L299 34L535 80L299 125Z" stroke={ink} strokeWidth="3" fill="none" />
      <Node x={89} y={80}>
        0
      </Node>
      <Node x={299} y={34} color={lilac}>
        1
      </Node>
      <Node x={299} y={125} color={lilac}>
        2
      </Node>
      <Node x={535} y={80} color={green}>
        3
      </Node>
      <text x="88" y="145">
        start
      </text>
      <text x="300" y="87">
        1 hop
      </text>
      <text x="535" y="145">
        2 hops
      </text>
    </>,
  ],
  d22: [
    'Two edges can cost less than one',
    160,
    <>
      <path d="M77 123L320 30L554 123Z" stroke={ink} strokeWidth="3" fill="none" />
      <Node x={77} y={123}>
        0
      </Node>
      <Node x={320} y={30} color={green}>
        2
      </Node>
      <Node x={554} y={123} color={gold}>
        1
      </Node>
      <text x="168" y="60">
        2
      </text>
      <text x="472" y="60">
        3
      </text>
      <text x="320" y="149">
        9
      </text>
      <text x="320" y="99">
        2 + 3 = 5
      </text>
    </>,
  ],
  s30: [
    'Where 21 database calls come from',
    168,
    <>
      <Box x={17} y={59} w={181}>
        1 deck query
      </Box>
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <Arrow d={`M205 83 Q275 83 334 ${i * 55 + 27}`} />
          <Box x={348} y={i * 55 + 4} w={250} color={i === 1 ? gold : lilac}>
            {['Cards for deck 1', 'Decks 2 through 19', 'Cards for deck 20'][i]}
          </Box>
        </g>
      ))}
    </>,
  ],
  s32: [
    'Two writes in one transaction',
    164,
    <>
      <Box x={9} y={58} w={148}>
        Update level
      </Box>
      <Arrow d="M167 81h34" />
      <Box x={210} y={58} w={158} color={lilac}>
        Insert review
      </Box>
      <Arrow d="M377 78 Q416 78 451 34" />
      <Arrow d="M377 88 Q415 89 451 131" />
      <Box x={464} y={9} color={green} w={164}>
        Commit both
      </Box>
      <Box x={464} y={105} color={pink} w={164}>
        Undo both
      </Box>
      <text x="323" y="26">
        success
      </text>
      <text x="282" y="139">
        IOException
      </text>
    </>,
  ],
  x9: [
    'One card, three tags and four reviews',
    190,
    <>
      {[1, 2, 3, 4].map((v, i) => (
        <text x={207 + 112 * i} y={24} key={v}>
          Review {v}
        </text>
      ))}
      {['Tag A', 'Tag B', 'Tag C'].map((t, i) => (
        <g key={t}>
          <text x="73" y={64 + i * 53}>
            {t}
          </text>
          {[1, 2, 3, 4].map((v, j) => (
            <Box
              x={156 + 112 * j}
              y={34 + i * 53}
              h={43}
              w={103}
              key={j}
              color={[blue, lilac, green][i]}
            >
              {'row ' + (4 * i + v)}
            </Box>
          ))}
        </g>
      ))}
    </>,
  ],
}
export function Figure({ topic }) {
  if (topic.paths && !art[topic.id])
    return (
      <figure className="comparison">
        <figcaption>{topic.caption}</figcaption>
        <svg
          viewBox="0 0 640 138"
          role="img"
          aria-label={topic.paths.map((row) => row.join(' → ')).join('. ')}
        >
          {topic.paths.map((row, r) => (
            <g key={r} transform={`translate(4,${r * 68 + 7})`}>
              {row.map((label, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <Arrow d={`M${i * 222 - 29} 26h22`} />}
                  <Box x={i * 222} y={0} h={52} w={188} color={[blue, lilac, r ? gold : green][i]}>
                    {label}
                  </Box>
                </React.Fragment>
              ))}
            </g>
          ))}
        </svg>
      </figure>
    )
  const f = art[topic.id]
  if (f)
    return (
      <figure className={topic.paths ? 'comparison custom' : undefined}>
        <figcaption>{f[0]}</figcaption>
        <svg viewBox={'0 0 640 ' + f[1]} role="img" aria-label={f[0]}>
          {f[2]}
        </svg>
      </figure>
    )
  if (
    !topic.trace ||
    !(
      /^(d|x|project-)/.test(topic.id) ||
      'b1 b4 b14 b17 b28 b16 b18 b21 b23 b26 b29 j21 j28 j29 j31 j32 j33 j34 j35 j37 j42 j43 j49 j51 s0 s7 s8 s11 s13 s14 s15 s18 s20 s22 s26 s29 s33 s34 s35 s36 s39 s42 s49'
        .split(' ')
        .includes(topic.id)
    )
  )
    return null
  return (
    <div className="trace">
      {topic.trace.split('|').map((s, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <svg viewBox="0 0 47 25" aria-hidden="true">
              <Arrow d="M3 10 Q21 18 41 10" />
            </svg>
          )}
          <span>{s}</span>
        </React.Fragment>
      ))}
    </div>
  )
}
