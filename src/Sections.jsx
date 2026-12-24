import { useRef, useState } from 'react'
import {
  ArrowRight, ArrowUpRight, Award, BookOpen, BrainCircuit,
  ChartColumn, ChartPie, ChevronDown, CodeXml, Cpu, Database, GraduationCap,
  MonitorPlay, Sparkles, Trophy, X,
} from 'lucide-react'
import { awards, certifications, education, experience, projects, skills } from './content.js'
import ProjectArt from './ProjectArt.jsx'
import PortraitStage from './PortraitStage.jsx'

function About({ animate }) {
  return (
    <section className="wrap section about" id="about" data-section data-depth>
      <PortraitStage animate={animate} />
      <div className="about-text" data-depth>
        <p className="eyebrow">About me</p>
        <h2>From code to<br/>the <span className="gradient">classroom.</span></h2>
        <p>For more than three years, I’ve worked as a data science trainer and machine learning engineer. I build tools that help people find answers in long documents and decide which skills to learn next.</p>
        <p>In the classroom, I start with real datasets. I show learners how to spot missing values, choose a model and explain what its predictions mean. I also design workshops, develop courses and mentor students through their own projects.</p>
        <a className="text-link" href="#experience">Explore my experience <ArrowRight size={18}/></a>
      </div>
    </section>
  )
}

function Experience() {
  const [selected, setSelected] = useState(0)
  return (
    <section id="experience" className="wrap section" data-section>
      <div data-depth>
        <p className="eyebrow">Career & education</p>
        <h2>My <span className="gradient">experience.</span></h2>
      </div>
      <div className="timeline">
        {experience.map(({ role, dates, city, company, bullets }, i) => (
          <article data-depth key={company} className={selected === i ? 'active' : ''}>
            <h3>
              <button aria-expanded={selected === i} aria-controls={'job-' + i} onClick={() => setSelected(selected === i ? -1 : i)}>
                <span className="dates">{dates}</span>
                <span>{role}<small>{company} · {city}</small></span>
                <ChevronDown />
              </button>
            </h3>
            <div className="job-copy" id={'job-' + i} aria-hidden={selected !== i}>
              <div><ul>{bullets.map(text => <li key={text}>{text}</li>)}</ul></div>
            </div>
          </article>
        ))}
      </div>
      <div className="education" data-depth>
        <h3 className="group-heading"><GraduationCap/>Education</h3>
        <div className="education-grid">
          {education.map(({ degree, dates, school }) => (
            <article data-depth key={degree}>
              <span className="dates">{dates}</span>
              <h4>{degree}</h4>
              <p>{school}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Projects() {
  const [current, setCurrent] = useState(0)
  const modal = useRef(null)
  const project = projects[current]
  return (
    <section className="wrap section" id="projects" data-section>
      <div data-depth>
        <p className="eyebrow">Selected work</p>
        <h2>AI <span className="gradient">projects.</span></h2>
      </div>
      <div className="project-grid">
        {projects.map(({ title, description, tags }, i) => (
          <article key={title} className="project-card" data-depth>
            <ProjectArt index={i} />
            <div className="card-copy">
              <h3>
                <button aria-haspopup="dialog" onClick={() => {
                  setCurrent(i)
                  modal.current.showModal()
                }}>
                  {title}<ArrowUpRight />
                </button>
              </h3>
              <p>{description}</p>
              <ul className="tags">{tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
      <dialog ref={modal} aria-labelledby="detail-title" onClick={e => {
        if (e.target === e.currentTarget) modal.current.close()
      }}>
        <div className="detail">
          <button className="icon-link close" aria-label="Close project" onClick={() => modal.current.close()}><X/></button>
          <ProjectArt index={current} />
          <div className="detail-copy" aria-live="polite">
            <h3 id="detail-title">{project.title}</h3>
            <p>{project.detail}</p>
            <ul className="tags">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
            <button className="text-link" onClick={() => {
              setCurrent((current + 1) % projects.length)
              modal.current.scrollTop = 0
            }}>Next project <ArrowRight size={18}/></button>
          </div>
        </div>
      </dialog>
    </section>
  )
}

const skillIcons = [CodeXml, ChartColumn, ChartPie, BrainCircuit, Sparkles, Database, Cpu, MonitorPlay]

function Skills() {
  return (
    <section className="wrap section" id="skills" data-section>
      <div data-depth>
        <p className="eyebrow">Expertise</p>
        <h2>My <span className="gradient">skills.</span></h2>
      </div>
      <div className="skills-grid">
        {skills.map(({ category, items }, i) => {
          const Icon = skillIcons[i]
          return (
            <article key={category} data-depth>
              <h3 className="group-heading"><Icon/>{category}</h3>
              <ul className="skill-list">{items.map(text => <li key={text}>{text}</li>)}</ul>
            </article>
          )
        })}
      </div>
    </section>
  )
}

function Recognition() {
  return (
    <section className="wrap section recognition" id="recognition">
      <div data-depth>
        <h2><Trophy/>Achievements</h2>
        {awards.map(({ title, description }) => (
          <article key={title}>
            <Award/><div><h3>{title}</h3><p>{description}</p></div>
          </article>
        ))}
      </div>
      <div data-depth>
        <h2><GraduationCap/>Certifications</h2>
        {certifications.map(({ title, issuer }) => (
          <article key={title}>
            <BookOpen/><div><h3>{title}</h3><p>{issuer}</p></div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Sections({ animate }) {
  return (
    <>
      <About animate={animate} />
      <Experience />
      <Projects />
      <Skills />
      <Recognition />
    </>
  )
}
