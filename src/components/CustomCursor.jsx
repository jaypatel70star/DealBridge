import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoverState, setHoverState] = useState({ hover: false, label: '', down: false });

  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);

  const ringX = useSpring(mouseX, { stiffness: 320, damping: 28, mass: 0.5 });
  const ringY = useSpring(mouseY, { stiffness: 320, damping: 28, mass: 0.5 });

  const rafRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reducedMotion) return;

    setEnabled(true);
    document.body.classList.add('custom-cursor-active');

    const onMove = (e) => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        mouseX.set(e.clientX);
        mouseY.set(e.clientY);
        if (!visible) setVisible(true);

        const target = e.target?.closest?.('[data-cursor], a, button, [role="button"], select');
        if (target) {
          const customLabel = target.getAttribute('data-cursor') || '';
          setHoverState((prev) => ({
            ...prev,
            hover: true,
            label: customLabel,
          }));
        } else {
          setHoverState((prev) =>
            prev.hover || prev.label ? { ...prev, hover: false, label: '' } : prev
          );
        }
      });
    };

    const onDown = () => setHoverState((s) => ({ ...s, down: true }));
    const onUp = () => setHoverState((s) => ({ ...s, down: false }));
    const onLeave = () => setVisible(false);
    const onEnter = () => setVisible(true);

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [mouseX, mouseY, visible]);

  if (!enabled || !visible) return null;

  const ringClass = [
    'db-cursor-ring',
    hoverState.hover ? 'is-hover' : '',
    hoverState.label ? 'is-labeled' : '',
    hoverState.down ? 'is-down' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="db-cursor-dot"
        style={{ x: mouseX, y: mouseY }}
      />
      <motion.div
        aria-hidden="true"
        className={ringClass}
        style={{ x: ringX, y: ringY }}
      >
        {hoverState.label ? <span className="db-cursor-label">{hoverState.label}</span> : null}
      </motion.div>
    </>
  );
}
