'use client';

import { useEffect, useState } from 'react';
import { Building2, Bell, BarChart3, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';

const slides = [
  { id: 'campus', label: 'Campus setup', Icon: Building2 },
  { id: 'alerts', label: 'Usage alerts', Icon: Bell },
  { id: 'usage', label: 'Trends and readings', Icon: BarChart3 },
  { id: 'accounts', label: 'Manage accounts', Icon: Users },
];

export default function AdminCarousel({ children }) {
  const [active, setActive] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    function sync() {
      const hash = window.location.hash.slice(1);
      const id = hash === 'meters' ? 'campus' : ['targets', 'meter-history'].includes(hash) ? 'usage' : hash;
      const index = slides.findIndex(slide => slide.id === id);
      setActive(index === -1 ? 0 : index);
    }
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [children]);

  function choose(index) {
    const next = (index + slides.length) % slides.length;
    window.history.replaceState(window.history.state, '', '#' + slides[next].id);
    setActive(next);
  }

  return (
    <section className="admin-carousel" aria-roledescription="carousel" aria-label="Dashboard sections" data-slide={slides[active].id}>
      <div className="admin-slide-track" onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        choose(active + (event.key === 'ArrowRight' ? 1 : -1));
      }}>
        <button type="button" aria-label="Previous section" onClick={() => choose(active - 1)}><ChevronLeft aria-hidden="true" /></button>
        <div className="admin-slide-cards">
          {slides.map(({ id, label, Icon }, index) => {
            const distance = (index - active + slides.length) % slides.length;
            const position = distance === slides.length - 1 ? -1 : distance;
            const hidden = position === 2;
            return (
              <motion.button
                key={id}
                type="button"
                className="admin-slide-card"
                aria-pressed={position === 0}
                aria-hidden={hidden || undefined}
                tabIndex={hidden ? -1 : 0}
                style={{ zIndex: position === 0 ? 2 : 1, pointerEvents: hidden ? 'none' : 'auto' }}
                animate={{ x: (hidden ? 0 : position * 88) + '%', scale: position ? 0.8 : 1, opacity: hidden ? 0 : position ? 0.68 : 1 }}
                initial={false}
                transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 320, damping: 32 }}
                onClick={() => choose(index)}
              >
                <Icon aria-hidden="true" />
                {label}
              </motion.button>
            );
          })}
        </div>
        <button type="button" aria-label="Next section" onClick={() => choose(active + 1)}><ChevronRight aria-hidden="true" /></button>
      </div>
      <div className="admin-slide-dots" role="group" aria-label="Choose a section">
        {slides.map(({ id, label }, index) => (
          <button key={id} type="button" aria-label={label} aria-pressed={index === active} onClick={() => choose(index)} />
        ))}
      </div>
      <p className="admin-slide-count" role="status">
        <AnimatePresence initial={false} mode="wait">
          <motion.span key={active} initial={reducedMotion ? false : { y: 6, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }} exit={reducedMotion ? undefined : { y: -6, opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 0.15 }}>
            Slide {active + 1} of {slides.length}
          </motion.span>
        </AnimatePresence>
      </p>
      <div className="admin-slide-content">{children}</div>
    </section>
  );
}
