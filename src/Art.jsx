import React from 'react'
export function Logo() {
  return (
    <svg width="35" height="36" viewBox="0 0 38 38" fill="none" aria-hidden="true">
      <path d="M4 9Q4 6 7 5L25 1Q29 0 29 4V27L4 33Z" fill="#baa3ff" />
      <rect x="4" y="8" width="30" height="28" rx="6" fill="#7046e6" />
      <path
        d="M12 29V16Q12 14 14 14H26M13 21H22"
        stroke="white"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path d="M24 28L24 36L28 33L31 36V28Z" fill="#ffcf62" />
    </svg>
  )
}
function Spark({ x, y, r = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${r})`}
      stroke="#352843"
      strokeWidth="2"
      fill="#ffd555"
      d="M0 -14Q2 -2 10 0Q1 2 0 14Q-2 2 -10 0Q-2 -2 0 -14Z"
    />
  )
}
export function Brain() {
  return (
    <svg
      className="brain"
      viewBox="0 0 240 175"
      role="img"
      aria-label="Smiling brain doodle"
      stroke="#302742"
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <Spark x={30} y={69} r={1.15} />
      <Spark x={203} y={112} r={0.83} />
      <Spark x={181} y={25} r={0.7} />
      <path
        stroke="#8155da"
        strokeWidth="3.6"
        d="M57 41L43 30M70 32L66 17M187 59L202 50M193 70L210 69M43 112L32 119"
      />
      <g transform="rotate(9 120 85)">
        <ellipse
          cx="122"
          cy="151"
          rx="54"
          ry="5.5"
          fill="#d8cdf8"
          opacity=".65"
          stroke="none"
          transform="rotate(-9 122 151)"
        />
        <path fill="#b193ec" d="M122 106Q144 96 154 113Q141 120 149 137L133 139Q129 122 108 121Z" />
        <path fill="#c9aeff" d="M132 108C123 130 161 135 170 113L167 92Z" />
        <path strokeWidth="2.4" d="M143 121Q153 121 158 114M149 126Q158 125 164 117" />
        <path
          fill="#d6beff"
          d="M70 119C46 118 39 95 50 80Q45 60 64 54C65 41 76 33 91 35C100 22 120 20 132 30Q158 26 164 49Q186 51 184 74C200 90 183 117 163 113Q153 121 139 115Q120 130 104 116Q84 133 70 119Z"
        />
        <path
          stroke="none"
          fill="#b596f7"
          d="M47 91Q55 112 72 109Q89 123 104 105Q121 120 140 103Q150 114 162 102Q184 102 188 86Q190 113 162 111Q152 120 139 113Q120 129 104 114Q85 131 71 117Q48 115 47 91Z"
        />
        <path
          strokeWidth="3"
          d="M50 80Q57 71 67 75M64 54Q79 50 81 62M91 35Q87 43 92 48M132 30Q140 37 136 45M164 49Q155 47 149 54M184 74Q178 68 171 69M163 113Q170 106 165 99M104 116Q99 110 102 104M70 119Q65 113 70 105M113 42Q100 43 104 58M124 56Q133 55 137 63M59 98Q55 91 62 87M157 65Q151 71 157 77M123 110Q132 111 135 103"
        />
        <path
          stroke="white"
          opacity=".75"
          strokeWidth="4"
          d="M73 47Q78 41 84 42M99 36Q108 27 120 32M146 37Q153 38 155 44M54 68L58 63"
        />
        <g stroke="none" fill="#302742">
          <ellipse cx="86" cy="84" rx="4.6" ry="6.6" />
          <ellipse cx="135" cy="81" rx="4.6" ry="6.6" />
        </g>
        <path d="M102 89Q111 101 119 88" strokeWidth="3.6" />
        <path stroke="#ee8fae" strokeWidth="6" d="M74 94L82 94M141 91L149 90" />
      </g>
    </svg>
  )
}
const layers = [
  [
    [195, 48],
    [194, 116],
    [196, 184],
  ],
  [
    [370, 24],
    [368, 86],
    [372, 146],
    [370, 208],
  ],
  [
    [546, 79],
    [544, 155],
  ],
]
const names = ['Input layer', 'Hidden layer', 'Output layer']
const fills = ['#a2d7ff', '#c9b5ff', '#9de6c9']
export function Network({ onOpen }) {
  return (
    <button
      type="button"
      className="network"
      onClick={onOpen}
      aria-label="Explore neural network layers"
      contentEditable={false}
    >
      <svg viewBox="0 0 736 268" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <defs>
          <marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
            <path d="M0 0L6 3L0 6L1.5 3Z" fill="#49405f" />
          </marker>
        </defs>
        {layers.slice(0, 2).map((layer, i) =>
          layer.flatMap(([x, y], a) =>
            layers[i + 1].map(([u, v], b) => {
              const ang = Math.atan2(v - y, u - x)
              return (
                <path
                  key={a + '-' + b}
                  d={`M${x} ${y} Q${(x + u) / 2} ${(y + v) / 2 + (a - b) * 1.1} ${u - 22 * Math.cos(ang)} ${v - 22 * Math.sin(ang)}`}
                  stroke="#48445c"
                  strokeWidth="1.65"
                  markerEnd="url(#tip)"
                />
              )
            }),
          ),
        )}
        {layers.map((group, i) => (
          <g key={i}>
            {group.map(([x, y], k) => (
              <g key={k} transform={`translate(${x},${y}) rotate(${k * 52 + i * 33})`}>
                <path
                  fill={fills[i]}
                  stroke="#272539"
                  strokeWidth="2.7"
                  d="M-1 -20C11 -20 20 -13 20 -1C21 11 12 20 0 20C-12 21 -21 11 -20 -1Q-19 -19 -1 -20Z"
                />
                <path d="M-17 4Q-14 18 0 17Q14 16 17 4Q2 19 -17 4" fill="#504774" opacity=".14" />
                <path stroke="white" opacity=".76" strokeWidth="3" d="M-13 -6Q-10 -13 -4 -14" />
              </g>
            ))}
            <path
              d={`M${group[0][0] - 66} 251 l132 -3`}
              stroke={fills[i]}
              opacity=".66"
              strokeWidth="15"
              strokeLinecap="butt"
            />
            <text
              x={group[0][0]}
              y="255"
              textAnchor="middle"
              fill="#211f32"
              fontSize="26"
              fontWeight="700"
            >
              {names[i]}
            </text>
          </g>
        ))}
        <g stroke="#7852c9" strokeWidth="2.7">
          <path d="M53 107Q80 150 149 119L136 116M149 119L141 131M581 155Q642 155 662 115M649 121L662 115L665 129" />
        </g>
        <g fill="#754cc7" fontSize="26" fontWeight="600">
          <text x="17" y="93" transform="rotate(-9 17 93)">
            Raw data
          </text>
          <text x="607" y="91" transform="rotate(6 607 91)">
            Prediction
          </text>
        </g>
      </svg>
    </button>
  )
}
