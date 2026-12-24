import { useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import floral from '../images/WhatsApp Image 2026-12-21 at 7.54.33 PM.jpeg'
import teal from '../images/WhatsApp Image 2026-12-21 at 7.53.22 PM.jpeg'
import navy from '../images/WhatsApp Image 2026-12-21 at 7.54.46 PM.jpeg'
import garlands from '../images/WhatsApp Image 2026-12-21 at 7.53.39 PM.jpeg'
import './portrait.css'

const photos = [
  [floral, 'Christy Soni in a garden surrounded by tropical flowers', 'floral'],
  [teal, 'Christy wearing teal, smiling as she looks down', 'teal'],
  [navy, 'Christy seated at a table in a striped navy blouse', 'navy'],
  [garlands, 'Christy smiling beside a doorway decorated with flowers', 'doorway'],
]

const transitions = {
  enter: d => ({ rotateY: d * 57, x: d * 60 + '%', scale: 1.2, opacity: .25 }),
  center: { rotateY: 0, x: '0%', scale: 1, opacity: 1 },
  exit: d => ({ rotateY: -d * 45, x: -d * 70 + '%', scale: 1.14, opacity: 0 }),
}

export default function PortraitStage({ animate }) {
  const [[index, direction], setPhoto] = useState([0, 1])
  const touchStart = useRef(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const spring = { damping: 21, stiffness: 105 }
  const rotateY = useSpring(useTransform(mouseX, [-.5, .5], [-13, 13]), spring)
  const rotateX = useSpring(useTransform(mouseY, [-.5, .5], [11, -11]), spring)

  function move(e) {
    if (!animate || e.pointerType !== 'mouse') return
    const rect = e.currentTarget.getBoundingClientRect()
    mouseX.set((e.clientX - rect.left) / rect.width - .5)
    mouseY.set((e.clientY - rect.top) / rect.height - .5)
  }
  function change(step) {
    setPhoto(([i]) => [(i + step + photos.length) % photos.length, step])
  }
  const [src, alt, name] = photos[index]
  return (
    <div className="gallery" data-depth role="group" aria-label="Portrait gallery" onPointerMove={move}
      onPointerLeave={() => { mouseX.set(0); mouseY.set(0) }}
      onTouchStart={e => { touchStart.current = e.touches[0].clientX }}
      onTouchEnd={e => {
        if (touchStart.current === null) return
        const delta = e.changedTouches[0].clientX - touchStart.current
        if (Math.abs(delta) > 50) change(delta < 0 ? 1 : -1)
        touchStart.current = null
      }}>
        <motion.div className="portrait-tilt"
          style={animate ? { rotateX, rotateY } : { rotateX: 0, rotateY: 0 }}
          initial={animate ? { scale: .86, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }} transition={{ duration: .95, ease: [.2,.7,.3,1] }}>
          <div className="portrait-window">
            <AnimatePresence initial={false} custom={direction}>
              <motion.div key={name} className="portrait-slide" custom={direction} variants={transitions}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: animate ? .7 : 0, ease: [.22,.76,.26,1] }}>
                <img src={src} alt={alt} className={name} draggable="false" fetchPriority="high" />
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      <div className="portrait-controls">
        <button onClick={() => change(-1)} aria-label="Previous photo"><ArrowLeft size={18}/></button>
        <span aria-live="polite" aria-atomic="true">0{index + 1} <i/> 04</span>
        <button onClick={() => change(1)} aria-label="Next photo"><ArrowRight size={18}/></button>
      </div>
    </div>
  )
}
