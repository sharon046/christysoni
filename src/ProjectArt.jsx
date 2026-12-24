// Small looping scenes that show what each project does. Colours come from the card (--on, --card, --spot).
function Summarizer() {
  const rows = [150, 190, 170, 120, 185, 160, 195, 140, 175, 188, 110]
  const key = [1, 4, 8]
  return (
    <>
      <g className="sheet"><rect x="40" y="40" width="236" height="320" rx="10" /></g>
      {rows.map((w, i) => <rect key={i} className="line" x="62" y={66 + i * 25} width={w} height="9" rx="4.5" />)}
      <rect className="scan" x="40" y="52" width="236" height="30" />
      <g className="sheet"><rect x="318" y="128" width="222" height="144" rx="10" /></g>
      <text x="340" y="162">Summary</text>
      {key.map((row, i) => (
        <rect key={row} className="key" x="62" y={66 + row * 25} width={rows[row]} height="9" rx="4.5"
          style={{ '--x': '278px', '--y': 182 + i * 26 - (66 + row * 25) + 'px', '--i': i }} />
      ))}
    </>
  )
}

function Career() {
  const nodes = [[70, 300, 1], [165, 235, 1], [262, 285, 0], [352, 190, 0], [472, 104, 2]]
  const names = ['Your skills', '', 'Skill gap', 'Learn next', 'Matched role']
  const path = 'M' + nodes.map(([x, y]) => `${x} ${y}`).join('L')
  return (
    <>
      <path className="track" d={path} />
      <path className="route" d={path} pathLength="1" />
      {nodes.map(([x, y, kind], i) => (
        <g key={i} className={['gap', 'have', 'goal'][kind]} style={{ '--i': i, transformOrigin: `${x}px ${y}px` }}>
          <circle cx={x} cy={y} r={kind === 2 ? 40 : 20} />
          {kind === 2 && <path d={`M${x - 15} ${y + 1}l10 11 20 -23`} />}
        </g>
      ))}
      {nodes.map(([x, y], i) => <text key={i} x={i === 3 ? x + 26 : x} y={y + [50, 0, 50, 36, 68][i]} textAnchor={i === 3 ? 'start' : 'middle'}>{names[i]}</text>)}
    </>
  )
}

function Agent() {
  return (
    <>
      <g className="sheet"><path d="M50 50h128l44 44v256a10 10 0 0 1-10 10H50a10 10 0 0 1-10-10V60a10 10 0 0 1 10-10Z" /></g>
      <path className="fold" d="M178 50v44h44Z" />
      <text x="62" y="92" className="big">PDF</text>
      {[120, 146, 172, 198, 224, 250, 276, 302].map((y, i) => (
        <rect key={y} className={i === 3 || i === 4 ? 'line found' : 'line'} x="62" y={y} width={[128, 138, 96, 138, 118, 132, 138, 80][i]} height="9" rx="4.5" />
      ))}
      <g className="bubble ask" style={{ '--i': 0 }}><rect x="300" y="62" width="250" height="56" rx="18" /><text x="322" y="97">What does it say?</text></g>
      <g className="bubble" style={{ '--i': 1 }}><rect x="256" y="138" width="230" height="78" rx="18" /><rect className="line" x="278" y="162" width="178" height="9" rx="4.5" /><rect className="line" x="278" y="184" width="126" height="9" rx="4.5" /></g>
      <g className="bubble ask" style={{ '--i': 2 }}><rect x="330" y="236" width="220" height="56" rx="18" /><text x="352" y="271">And after that?</text></g>
      <g className="bubble" style={{ '--i': 3 }}><rect x="256" y="312" width="150" height="50" rx="18" />{[300, 331, 362].map(x => <circle key={x} cx={x} cy="337" r="6" />)}</g>
    </>
  )
}

const scenes = [
  [Summarizer, 'Key sentences moving from a long document into a short summary'],
  [Career, 'A route from current skills, through skill gaps, to a matched role'],
  [Agent, 'A chat asking follow-up questions about a PDF'],
]

export default function ProjectArt({ index }) {
  const [Scene, label] = scenes[index]
  return <svg className="project-art" viewBox="0 0 580 400" role="img" aria-label={label}><Scene /></svg>
}
