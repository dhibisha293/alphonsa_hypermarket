import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

export default function Scroll3DCard({ children, className = '' }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const rotateX = useTransform(scrollYProgress, [0, 0.5, 1], [12, 0, -12]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.94, 1, 0.94]);

  return (
    <div ref={ref} className={className} style={{ perspective: 1000 }}>
      <motion.div style={{ rotateX, scale, transformStyle: 'preserve-3d' }}>
        {children}
      </motion.div>
    </div>
  );
}
