import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react'
import { awards, certifications, education, experience, projects, skills } from './content.js'
import { clamp, ease, stage, useScrollEffect } from './motion.js'
import { direction } from './shapes.js'
import ProjectArt from './ProjectArt.jsx'
import garden from './assets/garden.webp'
import teal from './assets/teal.webp'
import navy from './assets/navy.webp'
import doorway from './assets/doorway.webp'

const photos = [
  [garden, 'Christy Soni in a garden surrounded by tropical flowers'],
  [teal, 'Christy wearing teal, smiling as she looks down'],
  [navy, 'Christy seated at a table in a striped navy blouse'],
  [doorway, 'Christy smiling beside a doorway decorated with flowers'],
]

// Desktop: photos turn on a 3D carousel. Drag it or use the arrows.
function Carousel() {
  const [front, setFront] = useState(0)
  const start = useRef(null)
  const n = photos.length
  const turn = step => setFront(i => (i + step + n) % n)
  return (
    <div className="carousel" role="group" aria-label="Photos of Christy">
      <div className="carousel-space"
        onPointerDown={e => { start.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }}
        onPointerUp={e => {
          const moved = e.clientX - start.current
          if (Math.abs(moved) > 40) turn(moved < 0 ? 1 : -1)
        }}>
        {photos.map(([src, alt], i) => {
          const d = (i - front + n + 1) % n - 1
          return <img key={src} src={src} alt={alt} width="840" height="1120" loading="lazy" draggable="false"
            aria-hidden={d !== 0} style={{ '--d': d, '--far': Math.abs(d), zIndex: 3 - Math.abs(d) }} />
        })}
      </div>
      <div className="carousel-tools">
        <button onClick={() => turn(-1)} aria-label="Previous photo"><ArrowLeft size={20} /></button>
        <span aria-live="polite">{front + 1} of {n}</span>
        <button onClick={() => turn(1)} aria-label="Next photo"><ArrowRight size={20} /></button>
      </div>
    </div>
  )
}

function About({ desk }) {
  return (
    <section className="about" id="about">
      {desk && <Carousel />}
      <div className="about-copy rise">
        <h2>From code to the classroom.</h2>
        <p>For more than three years, I’ve worked as a data science trainer and machine learning engineer. I build tools that help people find answers in long documents and decide which skills to learn next.</p>
        <p>In the classroom, I start with real datasets. I show learners how to spot missing values, choose a model and explain what its predictions mean. I also design workshops, develop courses and mentor students through their own projects.</p>
      </div>
      {!desk && (
        <ul className="photo-strip" aria-label="Photos of Christy" tabIndex={0}>
          {photos.map(([src, alt]) => <li key={src}><img src={src} alt={alt} width="840" height="1120" loading="lazy" draggable="false" /></li>)}
        </ul>
      )}
    </section>
  )
}

function Job({ job: { role, company, city, dates, bullets }, index, desk }) {
  const [open, setOpen] = useState(index === 0)
  const list = <ul>{bullets.map(text => <li key={text}>{text}</li>)}</ul>
  if (desk) return (
    <article className="job turn">
      <p className="dates">{dates}</p>
      <h3>{role}</h3>
      <p className="company">{company}, {city}</p>
      {list}
    </article>
  )
  return (
    <article className="job rise">
      <h3>
        <button aria-expanded={open} aria-controls={'job-' + index} onClick={() => setOpen(!open)}>
          <span className="dates">{dates}</span>
          {role}
          <span className="company">{company}, {city}</span>
          <ChevronDown aria-hidden="true" />
        </button>
      </h3>
      <div className="job-more" id={'job-' + index} inert={!open}><div>{list}</div></div>
    </article>
  )
}

function Experience({ desk }) {
  return (
    <section className="experience" id="experience">
      <div className="experience-head">
        <h2 className="rise">Trained on real work.</h2>
      </div>
      <div className="jobs">
        {experience.map((job, i) => <Job key={job.company} job={job} index={i} desk={desk} />)}
      </div>
      <div className="education">
        <h3>Education</h3>
        <ul>
          {education.map(({ degree, school, dates }) => (
            <li key={degree} className="rise"><span className="dates">{dates}</span><strong>{degree}</strong><span>{school}</span></li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Projects({ live, desk }) {
  const section = useRef(null)
  const deck = live && desk
  const [front, setFront] = useState(0)

  // Desktop: the page is pinned while cards fly toward the camera, one per screen of scroll.
  useScrollEffect(section, (el, past, height, { vh }) => {
    const raw = clamp(past / Math.max(1, height - vh)) * projects.length
    const step = Math.min(projects.length - 1, Math.floor(raw))
    const at = stage.deck = Math.min(projects.length - 1, step + ease(.5, 1, raw - step))
    setFront(Math.round(at))
    el.querySelectorAll('.project').forEach((card, i) => {
      const d = i - at
      const opacity = d > 0 ? 1 - d * .42 : 1 + d * 1.6
      card.style.visibility = opacity <= 0 ? 'hidden' : ''
      card.style.opacity = clamp(opacity)
      card.style.transform = d >= 0
        ? `translate3d(${d * 9}%,0,${-d * 620}px) rotateY(${-d * 14}deg)`
        : `translate3d(${d * 62}%,${-d * 14}%,${-d * 640}px) rotateY(${-d * 52}deg) rotateZ(${d * 7}deg)`
    })
  }, deck)

  // Phone: cards stack, and each one tips back as the next slides over it.
  useScrollEffect(section, el => {
    const cards = [...el.querySelectorAll('.project')]
    const tops = cards.map(card => card.parentElement.getBoundingClientRect().top)
    cards.forEach((card, i) => {
      const covered = i < cards.length - 1 ? 1 - clamp((tops[i + 1] - tops[i]) / card.offsetHeight) : 0
      card.style.transform = covered > 0 ? `perspective(900px) scale(${1 - covered * .07}) rotateX(${-covered * 9}deg)` : ''
    })
  }, live && !desk)

  function jump(i) {
    const el = section.current
    const range = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + range * (i + .2) / projects.length, behavior: 'smooth' })
  }
  return (
    <section className={deck ? 'projects deck' : 'projects'} id="projects" ref={section} key={deck ? 'deck' : 'list'}>
      <div className="projects-stage">
        <h2>AI projects</h2>
        <ul className="project-list">
          {projects.map(({ title, description, detail, tags }, i) => (
            <li key={title}>
              <article className={'project tone-' + i}>
                <ProjectArt index={i} />
                <div className="project-copy">
                  <h3>{title}</h3>
                  {desk && <p className="lede">{description}</p>}
                  <p>{detail}</p>
                  <ul className="tags">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
                </div>
              </article>
            </li>
          ))}
        </ul>
        {deck && (
          <div className="deck-tools">
            {projects.map(({ title }, i) => (
              <button key={title} aria-current={front === i} onClick={() => jump(i)}>{title}</button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

const shortest = angle => Math.atan2(Math.sin(angle), Math.cos(angle))
const labels = skills.flatMap(({ items }, group) => items.map((name, i) => {
  const [x, y, z] = direction(group)
  return { name, group, x, y, z, row: i - (items.length - 1) / 2, side: i % 2 ? 1 : -1 }
}))

// Desktop: every skill sits on a sphere beside related ones. Choosing a group turns it to the front.
function SkillSpace({ selected }) {
  const space = useRef(null)
  const view = useRef({ ry: 0, rx: 0, dx: 0, dy: 0, grab: null })
  const target = useRef(selected)
  useEffect(() => {
    target.current = selected
    view.current.dx = view.current.dy = 0
  }, [selected])
  useScrollEffect(space, (el, past, height, { dt, now }) => {
    const v = view.current, [x, y, z] = direction(target.current)
    const pull = 1 - Math.exp(-dt / 210)
    v.ry += shortest(-Math.atan2(x, z) + v.dx + Math.sin(now / 2600) * .09 - v.ry) * pull
    v.rx += (Math.atan2(y, Math.hypot(x, z)) + v.dy + Math.sin(now / 3300) * .05 - v.rx) * pull
    stage.sphere.ry = v.ry
    stage.sphere.rx = v.rx
    const cy = Math.cos(v.ry), sy = Math.sin(v.ry), cx = Math.cos(v.rx), sx = Math.sin(v.rx)
    const r = height * .43
    for (let i = 0; i < labels.length; i++) {
      const l = labels[i], node = el.children[i], on = l.group === target.current
      const x1 = l.x * cy + l.z * sy, z1 = l.z * cy - l.x * sy
      const y2 = l.y * cx - z1 * sx, z2 = z1 * cx + l.y * sx
      const depth = (z2 + 1) / 2
      const spread = on ? .6 + depth * .4 : .5
      const px = x1 * r + l.side * r * .3 * spread, py = -y2 * r + l.row * r * .155 * spread
      node.style.transform = `translate(-50%,-50%) translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0) scale(${(on ? .7 + depth * .45 : .42 + depth * .28).toFixed(3)})`
      node.style.opacity = on ? .25 + depth * .75 : .06 + depth * .3
      node.style.zIndex = on ? 2 : 1
    }
  }, true)
  return (
    <div className="skill-space" ref={space} aria-hidden="true"
      onPointerDown={e => {
        const v = view.current
        v.grab = [e.clientX - v.dx * 260, e.clientY - v.dy * 260]
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e => {
        const v = view.current
        if (!v.grab) return
        v.dx = (e.clientX - v.grab[0]) / 260
        v.dy = clamp((e.clientY - v.grab[1]) / 260, -1.2, 1.2)
      }}
      onPointerUp={() => { view.current.grab = null }}
      onPointerCancel={() => { view.current.grab = null }}>
      {labels.map(({ name, group }) => <span key={group + name} className={group === selected ? 'on' : ''}>{name}</span>)}
    </div>
  )
}

function Skills({ live, desk }) {
  const [selected, setSelected] = useState(desk ? 4 : 0)
  const tabs = useRef(null)
  const space = live && desk
  function keys(e) {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
    if (!step) return
    e.preventDefault()
    const next = (selected + step + skills.length) % skills.length
    setSelected(next)
    tabs.current.children[next].focus()
  }
  return (
    <section className={space ? 'skills spatial' : 'skills'} id="skills">
      <div className="skills-copy">
        <h2 className="rise">Skills, mapped like an embedding.</h2>
        <div className="skill-tabs" role="tablist" aria-label="Skill groups" ref={tabs} onKeyDown={keys}
          aria-orientation={desk ? 'vertical' : 'horizontal'}>
          {skills.map(({ category }, i) => (
            <button key={category} id={'tab-' + i} role="tab" aria-selected={i === selected} aria-controls="skill-panel"
              tabIndex={i === selected ? 0 : -1} onClick={e => {
                setSelected(i)
                if (!desk) {
                  const row = tabs.current
                  row.scrollTo({ left: e.currentTarget.offsetLeft - row.offsetLeft - 20, behavior: 'smooth' })
                }
              }}>{category}</button>
          ))}
        </div>
      </div>
      <ul className={space ? 'sr-only' : 'skill-words'} id="skill-panel" role="tabpanel" aria-labelledby={'tab-' + selected} key={selected}>
        {skills[selected].items.map((name, i) => <li key={name} style={{ '--i': i }}>{name}</li>)}
      </ul>
      {space && <SkillSpace selected={selected} />}
    </section>
  )
}

function Recognition() {
  return (
    <section className="recognition" id="recognition">
      <h2>Recognised for teaching and invention.</h2>
      <ul className="awards">
        {awards.map(({ title, description }) => <li key={title}><h3>{title}</h3><p>{description}</p></li>)}
      </ul>
      <div className="certificates">
        <h3>Certifications</h3>
        <ul>{certifications.map(({ title, issuer }) => <li key={title}><strong>{title}</strong><span>{issuer}</span></li>)}</ul>
      </div>
    </section>
  )
}

export default function Sections({ live, desk }) {
  return (
    <>
      <About desk={desk} />
      <Experience desk={desk} />
      <Projects live={live} desk={desk} />
      <Skills live={live} desk={desk} />
      <Recognition />
    </>
  )
}
