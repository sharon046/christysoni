import { useId } from 'react'
import './project-art.css'

const palettes = [
  ['#ead79c', '#ad7f42', '#3c2c14'],
  ['#ffdf97', '#c99763', '#443423'],
  ['#daca97', '#a47346', '#372315'],
]

// Each SVG gets its own paint servers so a card and its detail view can coexist.
function Materials({ id, palette: [light, hue, dark] }) {
  return (
    <defs>
      <pattern id={id + 'grid'} patternUnits="userSpaceOnUse" width="72" height="36" x="24">
        <path d="M0 0L72 36M0 36L72 0" stroke="var(--pa-trace)" strokeWidth=".6" opacity=".22" />
      </pattern>
      <radialGradient id={id + 'vignette'}>
        <stop offset=".34" stopColor="var(--pa-bg)" stopOpacity="0" />
        <stop offset="1" stopColor="var(--pa-bg)" />
      </radialGradient>
      <radialGradient id={id + 'halo'}>
        <stop stopColor={light} />
        <stop offset=".4" stopColor={hue} stopOpacity=".6" />
        <stop offset="1" stopColor={hue} stopOpacity="0" />
      </radialGradient>
      <linearGradient id={id + 'glass'} x2="1" y2="1">
        <stop stopColor={light} stopOpacity=".84" />
        <stop offset=".25" stopColor={hue} stopOpacity=".7" />
        <stop offset=".56" stopColor={dark} stopOpacity=".95" />
        <stop offset=".83" stopColor={hue} stopOpacity=".52" />
        <stop offset="1" stopColor={light} stopOpacity=".88" />
      </linearGradient>
      <linearGradient id={id + 'edge'} x2="1" y2=".12">
        <stop stopColor={light} />
        <stop offset=".18" stopColor={dark} />
        <stop offset=".48" stopColor={hue} />
        <stop offset=".57" stopColor={light} />
        <stop offset=".72" stopColor={dark} />
        <stop offset="1" stopColor={hue} />
      </linearGradient>
      <linearGradient id={id + 'rim'} x2=".9" y2=".65">
        <stop stopColor="white" />
        <stop offset=".38" stopColor={light} />
        <stop offset=".6" stopColor="white" />
        <stop offset="1" stopColor={light} />
      </linearGradient>
      <filter id={id + 'bloom'} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
        <feGaussianBlur stdDeviation="3.5" />
        <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
    </defs>
  )
}

function Star({ x, y, size, paint }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 20})`}>
      <circle r="34" fill={paint.halo} />
      <path fill="white" d="M0 -20Q2 -2 17 0Q2 2 0 20Q-2 2 -17 0Q-2 -2 0 -20" />
    </g>
  )
}

const page = 'M8 0H125L144 19V96Q144 104 136 104H8Q0 104 0 96V8Q0 0 8 0Z'

function Documents({ paint }) {
  return (
    <>
      <path d="M95 151L255 231L382 168L222 88Z" opacity=".6" fill="none" stroke="var(--pa-trace)" strokeDasharray="2 5" />
      {[2, 1, 0].map((layer) => (
        <g key={layer} transform={`matrix(1 .5 -1 .5 216 ${34 + 29 * layer})`}>
          <g className={layer === 0 ? 'pa-sheet' : undefined}>
            <path d={page} transform="translate(4 4)" fill={paint.edge} stroke="currentColor" opacity=".85" />
            <path d={page} fill={paint.glass} stroke={paint.rim} strokeWidth="1.5" />
            <path d="M125 0V14Q125 19 130 19H144" stroke={paint.rim} fill={paint.edge} />
            <path d="M17 85H81" stroke="white" opacity=".6" strokeWidth="4" />
            {!layer && (
              <>
                <rect x="10" y="38" width="106" height="16" rx="4" fill="currentColor" opacity=".38" />
                <path d="M17 59H125M17 72H109" stroke="white" opacity=".6" strokeWidth="4" />
                <path d="M17 18H62M17 27H48M17 46H108" stroke="white" strokeWidth="4" filter={paint.bloom} />
              </>
            )}
          </g>
        </g>
      ))}
      <g className="pa-light">
        <Star x={327} y={77} size={28} paint={paint} />
        <Star x={350} y={54} size={11} paint={paint} />
        <Star x={301} y={47} size={7} paint={paint} />
      </g>
      <Star x={160} y={139} size={6} paint={paint} />
    </>
  )
}

function Node({ x, y, large, paint }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${large ? 1.55 : 1})`}>
      <path d="M-39 0V9Q-39 11 -34 14L-7 27Q0 31 7 27L34 14Q39 11 39 9V0" fill={paint.edge} stroke="currentColor" />
      <path d="M-34 -4L-7 -17Q0 -21 7 -17L34 -4Q44 0 34 5L7 18Q0 22 -7 18L-34 5Q-44 0 -34 -4Z" fill={paint.glass} stroke={paint.rim} strokeWidth="1.4" />
      <ellipse rx="18" ry="9" fill="none" stroke="currentColor" />
      <ellipse rx="10" ry="5" fill={paint.rim} filter={paint.bloom} />
    </g>
  )
}

function Roadmap({ paint }) {
  return (
    <>
      <g fill="none" stroke="var(--pa-trace)">
        <path d="M68 131L257 226L400 154M208 229L413 126M81 165L216 98" opacity=".53" strokeDasharray="2 6" />
        <path d="M94 182L245 106L391 179M131 149L238 203L347 149" strokeWidth="2.5" filter={paint.bloom} />
        <path d="M94 182L245 106L391 179M131 149L238 203L347 149" stroke="white" />
      </g>
      <Node x={131} y={148} paint={paint} />
      <Node x={347} y={148} paint={paint} />
      <Node x={238} y={201} paint={paint} />
      <Node x={245} y={119} large paint={paint} />
      <g className="pa-target">
        <g transform="matrix(.91 -.26 0 1 242 75)" stroke={paint.rim}>
          <circle cx="-7" cy="-5" r="45" fill={paint.edge} />
          <circle r="45" fill={paint.glass} strokeWidth="2" />
          <circle r="32" fill="none" strokeWidth="5" filter={paint.bloom} />
          <circle r="19" fill={paint.glass} strokeWidth="3" />
          <circle r="7" fill="white" filter={paint.bloom} />
        </g>
        <g className="pa-arrow" filter={paint.bloom}>
          <path d="M290 50L294 38L320 25L315 38L326 42L300 54Z" fill={paint.glass} stroke="currentColor" />
          <path d="M243 75L316 37" stroke="var(--pa-trace)" strokeWidth="5" />
          <path d="M243 75L316 37" stroke="white" strokeWidth="2.5" />
        </g>
      </g>
      <Star x={94} y={182} size={7} paint={paint} />
      <Star x={391} y={179} size={7} paint={paint} />
    </>
  )
}

const bubble = 'M19 0H135Q154 0 154 19V69Q154 88 135 88H57L29 113V88H19Q0 88 0 69V19Q0 0 19 0Z'

function Chat({ paint }) {
  return (
    <>
      <path d="M105 176L235 241L393 162M113 168L235 229L385 154" stroke="var(--pa-trace)" fill="none" opacity=".52" strokeDasharray="2 5" />
      {[true, false].map((rear) => (
        <g key={String(rear)} transform={rear ? 'matrix(-1 .38 0 1 365 28)' : 'matrix(1 .38 0 1 119 69)'}>
          <g className={rear ? 'pa-rear' : 'pa-front'}>
            <path d={bubble} transform="translate(9 -9)" fill={paint.edge} stroke="currentColor" />
            <path d={bubble} transform="translate(5 -5)" fill={paint.edge} />
            <path d={bubble} stroke={paint.rim} strokeWidth="1.6" fill={paint.glass} />
            <path d="M9 60V21Q9 9 21 9H124" stroke="white" opacity=".42" fill="none" />
            {rear ? (
              <path d="M25 31H111M25 44H94M25 57H75" stroke={paint.rim} strokeWidth="4" filter={paint.bloom} />
            ) : (
              <g filter={paint.bloom}>
                {[44, 77, 110].map((cx, i) => (
                  <circle className="pa-dot" key={cx} style={{ animationDelay: `${i * .14}s` }} cx={cx} cy="44" r="8.5" fill="white" />
                ))}
              </g>
            )}
          </g>
        </g>
      ))}
      <Star x={134} y={70} size={9} paint={paint} />
      <Star x={328} y={114} size={7} paint={paint} />
    </>
  )
}

const scenes = [Documents, Roadmap, Chat]

export default function ProjectArt({ index }) {
  const id = 'project' + useId().replace(/[^\w-]/g, '')
  const Scene = scenes[index]
  const palette = palettes[index]
  const paint = Object.fromEntries(['grid', 'vignette', 'halo', 'glass', 'edge', 'rim', 'bloom'].map(
    name => [name, `url(#${id}${name})`],
  ))

  return (
    <svg className="project-art" viewBox="0 0 480 270" aria-hidden="true" color={palette[0]} strokeLinecap="round" strokeLinejoin="round">
      <Materials id={id} palette={palette} />
      <rect width="480" height="270" fill="var(--pa-bg)" />
      <rect width="480" height="270" fill={paint.grid} />
      <rect width="480" height="270" fill={paint.vignette} />
      <g opacity="var(--pa-glow)">
        <ellipse cx="240" cy="124" rx="230" ry="146" fill={paint.halo} />
        <ellipse cx="240" cy="185" rx="138" ry="48" fill={paint.halo} />
      </g>
      <g fill="var(--pa-trace)">
        {[[102, 75], [170, 33], [374, 107], [329, 195], [80, 141], [167, 205], [286, 233], [398, 73]].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={1 + i % 2} opacity={i % 2 ? .55 : .9} />
        ))}
      </g>
      <Scene paint={paint} />
    </svg>
  )
}
