import { useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Download, Github, Instagram, Linkedin, Mail,
  Menu, Moon, Pause, Phone, Play, Sun, X,
} from 'lucide-react'
import { MotionConfig, motion } from 'framer-motion'
import { SakuraRain } from 'sakura-rain/react'
import HeroPortrait from './HeroPortrait.jsx'
import ScrollSculpture from './ScrollSculpture.jsx'
import useScrollDepth from './useScrollDepth.js'
import { contact } from './content.js'
import Sections from './Sections.jsx'

const navigation = ['Home', 'About', 'Experience', 'Projects', 'Skills']
const preferences = window.matchMedia('(prefers-reduced-motion: reduce)')
const connect = [
  { label: 'LinkedIn', icon: Linkedin, href: contact.linkedin },
  { label: 'GitHub', icon: Github, href: contact.github },
  { label: 'Instagram @quartz_chris_tal', icon: Instagram, href: contact.instagram },
  { label: 'Email', icon: Mail, href: 'mailto:' + contact.email },
]

function Header({ light, onToggle }) {
  const [open, setOpen] = useState(false)
  const [current, setCurrent] = useState('home')
  const [scrolled, setScrolled] = useState(false)
  const menu = useRef(null)
  useEffect(() => {
    const sections = [...document.querySelectorAll('[data-section]')]
    function update() {
      const visible = sections.filter(s => s.getBoundingClientRect().top <= window.innerHeight * .33)
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 5
      setCurrent(atEnd ? 'contact' : visible.at(-1)?.id || 'home')
      setScrolled(window.scrollY > 32)
    }
    function dismiss(e) {
      if (e.key === 'Escape') {
        setOpen(false)
        menu.current.focus()
      }
    }
    function resize() {
      if (window.innerWidth > 840) setOpen(false)
      update()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', resize)
    if (open) {
      window.addEventListener('keydown', dismiss)
      document.querySelector('#navigation a').focus({ preventScroll: true })
    }
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', resize)
      window.removeEventListener('keydown', dismiss)
    }
  }, [open])

  return (
    <header className={'site-header' + (scrolled || open ? ' solid' : '')} onBlur={e => {
      if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
    }}>
      <div className="wrap header-inner">
        <a href="#home" aria-label="Christy Soni home" onClick={() => setOpen(false)}>
          <span className="signature">Christy<span>✦</span></span>
        </a>
        <nav id="navigation" aria-label="Main" className={open ? 'expanded' : ''}>
          {navigation.map(name => (
            <a href={'#' + name.toLowerCase()} key={name}
              aria-current={current === name.toLowerCase() ? 'location' : undefined}
              onClick={() => setOpen(false)}>
              {current === name.toLowerCase() && <motion.span layoutId="active-page" className="active-page" transition={{ type: 'spring', bounce: .14, duration: .48 }} />}
              {name}
            </a>
          ))}
          <a href="#contact" className="nav-contact" onClick={() => setOpen(false)}>Let’s Talk</a>
        </nav>
        <button className="theme-button" onClick={onToggle}
          aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'}
          title={light ? 'Switch to dark mode' : 'Switch to light mode'}>
          {light ? <Moon key="moon" /> : <Sun key="sun" />}
        </button>
        <a href="#contact" className="talk" onClick={() => setOpen(false)}>
          Let’s Talk <ArrowUpRight size={18} />
        </a>
        <button ref={menu} className="menu-toggle" onClick={() => setOpen(!open)}
          aria-controls="navigation" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  )
}

function Socials() {
  return (
    <div className="socials">
      {connect.map(({ label, icon: Icon, href }) => (
        <a key={label} className="icon-link" href={href} title={label} aria-label={label}
          target={href.startsWith('https') ? '_blank' : undefined} rel="noreferrer">
          <Icon size={20} strokeWidth={1.85}/>
        </a>
      ))}
    </div>
  )
}

function Hero({ animate, toggle }) {
  return (
    <section id="home" className="hero" data-section data-depth>
      <div className="wrap hero-inner">
        <div className="intro">
          <p className="eyebrow">Hello, I’m</p>
          <h1>Christy <span className="gradient">Soni.</span></h1>
          <p className="role">AI/ML Engineer <span aria-hidden="true" /> Data Science Trainer</p>
        </div>
        <HeroPortrait />
        <div className="hero-details">
          <p className="intro-text">I build practical AI tools and teach people how to turn real data into working machine learning models.</p>
          <div className="actions">
            <a href="#projects" className="button primary">View Projects <ArrowRight size={19}/></a>
            <a href="./Christy-Soni-CV.pdf" download className="button secondary">
              <Download size={18}/> Download CV
            </a>
          </div>
          <Socials />
        </div>
      </div>
      <div className="wrap hero-foot">
        <a href="#about" className="scroll-down"><span className="mouse" /> Scroll Down <ArrowDown size={14}/></a>
        <button className="motion-control" onClick={toggle} aria-label={animate ? 'Pause animations' : 'Play animations'}
          title={animate ? 'Pause animations' : 'Play animations'}>
          {animate ? <Pause size={15} fill="currentColor"/> : <Play size={15} fill="currentColor"/>}
        </button>
      </div>
    </section>
  )
}

function Contact() {
  return (
    <footer className="contact" id="contact" data-section>
      <div className="wrap">
        <p className="eyebrow">Get in touch</p>
        <h2 data-depth>Let’s <span className="gradient">talk.</span></h2>
        <p>Have an AI project in mind or a workshop to plan?</p>
        <div className="contact-links">
          <a href={'mailto:' + contact.email}><Mail />{contact.email}</a>
          <a href={'tel:+91' + contact.phone}><Phone />+91 {contact.phone.slice(0, 5)} {contact.phone.slice(5)}</a>
        </div>
        <a href={contact.instagram} className="instagram-handle" target="_blank" rel="noreferrer">
          <Instagram size={18}/> @quartz_chris_tal
        </a>
        <div className="footer-row">
          <span>© {new Date().getFullYear()} Christy Soni</span>
          <Socials />
          <a href="#home" className="back-top">Back to top <ArrowUp size={16}/></a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [light, setLight] = useState(document.documentElement.dataset.theme === 'light')
  function toggleTheme() {
    const theme = light ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('christy-theme', theme) } catch {}
    setLight(!light)
  }
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content = light ? '#ffffff' : '#101012'
  }, [light])
  const [animate, setAnimate] = useState(!preferences.matches)
  useEffect(() => {
    const handle = e => setAnimate(!e.matches)
    preferences.addEventListener('change', handle)
    return () => preferences.removeEventListener('change', handle)
  }, [])
  useScrollDepth(animate)
  useEffect(() => {
    document.documentElement.classList.toggle('paused', !animate)
  }, [animate])
  return (
    <MotionConfig reducedMotion={animate ? 'user' : 'always'}>
      {animate && <SakuraRain count={19} wind={.28} speed={.5} size={[10,24]}
        colors={light ? ['#e2a580', '#c3a26a', '#e4ae99'] : ['#f7d7aa', '#eed7b9', '#f2b9b5']}
        opacity={[.22,.64]} zIndex={1} />}
      <a className="skip" href="#about">Skip introduction</a>
      {animate && <ScrollSculpture light={light} />}
      <Header light={light} onToggle={toggleTheme} />
      <main>
        <Hero animate={animate} toggle={() => setAnimate(!animate)} />
        <Sections animate={animate} />
      </main>
      <Contact />
    </MotionConfig>
  )
}
