import { useEffect, useRef, useState } from 'react'
import {
  ArrowRight, ArrowUp, Boxes, BriefcaseBusiness, Download, Github, House, Instagram, Linkedin, Mail,
  Moon, Network, Pause, Phone, Play, Sun, UserRound,
} from 'lucide-react'
import Field from './Field.jsx'
import Sections from './Sections.jsx'
import { contact } from './content.js'
import { clamp, ease, onFrame, stage, useMedia, useScrollEffect } from './motion.js'
import portrait from './assets/portrait.webp'

const navigation = [
  ['home', 'Home', House],
  ['about', 'About', UserRound],
  ['experience', 'Experience', BriefcaseBusiness],
  ['projects', 'Projects', Boxes],
  ['skills', 'Skills', Network],
  ['contact', 'Contact', Mail],
]
const socials = [
  ['LinkedIn', Linkedin, contact.linkedin],
  ['GitHub', Github, contact.github],
  ['Instagram @quartz_chris_tal', Instagram, contact.instagram],
  ['Email', Mail, 'mailto:' + contact.email],
]
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')

function useCurrentSection() {
  const [current, setCurrent] = useState('home')
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id)
    }, { rootMargin: '-45% 0px -54%' })
    for (const [id] of navigation) observer.observe(document.getElementById(id))
    return () => observer.disconnect()
  }, [])
  return current
}

function Links({ current, dock }) {
  return navigation.map(([id, name, Icon]) => (
    <a key={id} href={'#' + id} aria-label={dock ? name : undefined} aria-current={current === id ? 'location' : undefined}>
      {dock && <Icon size={21} aria-hidden="true" />}<span>{name}</span>
    </a>
  ))
}

function Header({ light, onTheme, animate, onAnimate, desk, current }) {
  const bar = useRef(null)
  useEffect(() => {
    if (!animate) return
    return onFrame(({ y, vh }) => {
      bar.current.style.transform = `scaleX(${clamp(y / (document.documentElement.scrollHeight - vh))})`
    })
  }, [animate])
  const motionLabel = animate ? 'Pause animations' : 'Play animations'
  const themeLabel = light ? 'Switch to dark mode' : 'Switch to light mode'
  return (
    <header className="site-header">
      <a className="wordmark" href="#home">Christy Soni</a>
      {desk && <nav aria-label="Main"><Links current={current} /></nav>}
      <div className="tools">
        <button onClick={onAnimate} aria-label={motionLabel} title={motionLabel}>
          {animate ? <Pause size={18} /> : <Play size={18} />}
        </button>
        <button onClick={onTheme} aria-label={themeLabel} title={themeLabel}>
          {light ? <Moon size={19} /> : <Sun size={19} />}
        </button>
      </div>
      {animate && <span className="progress" ref={bar} />}
    </header>
  )
}

function Socials() {
  return (
    <ul className="socials">
      {socials.map(([label, Icon, href]) => (
        <li key={label}>
          <a href={href} aria-label={label} title={label} rel="noreferrer"
            target={href.startsWith('https') ? '_blank' : undefined}><Icon size={20} /></a>
        </li>
      ))}
    </ul>
  )
}

function Hero({ live }) {
  const section = useRef(null)
  useScrollEffect(section, (el, past, height, { vh, now }) => {
    const p = stage.hero = clamp(past / Math.max(1, height - vh))
    const [photo, copy, facts, name] = ['.hero-photo', '.hero-copy', '.hero-facts', 'h1'].map(s => el.querySelector(s))
    // The real photo takes over once the points have gathered, then hands back to them on scroll.
    const arrived = stage.born ? ease(900, 1700, now - stage.born) : 0
    photo.style.opacity = arrived * (1 - ease(.03, .24, p))
    const out = ease(.12, .85, p)
    el.querySelector('.hero-glow').style.opacity = .75 * (1 - out)
    copy.style.transform = out ? `perspective(900px) translate3d(${-out * 120}px,0,${-out * 260}px) rotateY(${out * 48}deg)` : ''
    facts.style.transform = out ? `perspective(900px) translate3d(${out * 120}px,0,${-out * 260}px) rotateY(${-out * 48}deg)` : ''
    copy.style.opacity = facts.style.opacity = 1 - out
    // Each letter flies past the camera on its own path.
    name.querySelectorAll('i').forEach((letter, i) => {
      const go = ease(.1 + (i * 5 % 11) * .035, .75 + (i * 3 % 7) * .035, p)
      letter.style.transform = `translate3d(${(i - 5) * go * 34}px,${-go * (60 + i * 7 % 5 * 46)}px,${go * 760}px) rotateX(${go * (i % 2 ? 70 : -60)}deg) rotateY(${go * (i - 5) * 9}deg)`
      letter.style.opacity = 1 - go * 1.15
    })
  }, live)
  return (
    <section id="home" className="hero" ref={section}>
      <div className="hero-stage" key={live ? 'live' : 'still'}>
        <div className="hero-glow" />
        <img className="hero-photo" src={portrait} width="650" height="1105" alt="Christy Soni smiling" fetchPriority="high" />
        <h1 aria-label="Christy Soni">
          {['Christy', 'Soni'].map(word => (
            <span key={word} aria-hidden="true">{[...word].map((letter, i) => <i key={i}>{letter}</i>)}</span>
          ))}
        </h1>
        <div className="hero-copy">
          <p className="role">AI/ML engineer and data science trainer</p>
          <p className="lede">I build practical AI tools and teach people how to turn real data into working machine learning models.</p>
          <div className="actions">
            <a className="button solid" href="#projects">View projects <ArrowRight size={18} /></a>
            <a className="button" href="./Christy-Soni-CV.pdf" download><Download size={18} /> Download CV</a>
          </div>
        </div>
        <div className="hero-facts">
          <p><strong>3+ years</strong> in data science, machine learning and training</p>
          <p><strong>State winner</strong> Young Innovators Programme 4.0, Assistive Technologies</p>
          <Socials />
        </div>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer className="contact" id="contact">
      <div className="contact-main">
        <h2>Let’s talk.</h2>
        <p className="lede">Have an AI project in mind or a workshop to plan?</p>
        <a className="contact-link" href={'mailto:' + contact.email}><Mail />{contact.email}</a>
        <a className="contact-link" href={'tel:+91' + contact.phone}>
          <Phone />+91 {contact.phone.slice(0, 5)} {contact.phone.slice(5)}
        </a>
      </div>
      <div className="contact-foot">
        <span>© {new Date().getFullYear()} Christy Soni</span>
        <Socials />
        <a href="#home">Back to top <ArrowUp size={16} /></a>
      </div>
    </footer>
  )
}

export default function App() {
  const desk = useMedia('(min-width: 900px)')
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  const [animate, setAnimate] = useState(!reduced.matches)
  const [failed, setFailed] = useState(false)
  const current = useCurrentSection()
  const live = animate && !failed

  useEffect(() => {
    const update = e => setAnimate(!e.matches)
    reduced.addEventListener('change', update)
    return () => reduced.removeEventListener('change', update)
  }, [])
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = light ? '#ecd9e7' : '#74305f'
  }, [light])

  function toggleTheme() {
    const theme = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('christy-theme', theme) } catch {}
    setLight(!light)
  }
  // Pausing changes the page length, so keep the reader in the section they were in.
  const place = useRef(null)
  function toggleAnimation() {
    place.current = current
    setFailed(false)
    setAnimate(!live)
  }
  useEffect(() => {
    if (place.current) document.getElementById(place.current).scrollIntoView({ behavior: 'instant' })
    place.current = null
  }, [animate])

  return (
    <div className={live ? 'site live' : 'site'}>
      <a className="skip" href="#about">Skip introduction</a>
      {live && <Field light={light} desk={desk} onFail={() => setFailed(true)} />}
      <Header {...{ light, desk, current }} onTheme={toggleTheme} animate={live} onAnimate={toggleAnimation} />
      <main>
        <Hero live={live} />
        <Sections live={live} desk={desk} />
      </main>
      <Contact />
      {!desk && <nav className="dock" aria-label="Main"><Links current={current} dock /></nav>}
    </div>
  )
}
