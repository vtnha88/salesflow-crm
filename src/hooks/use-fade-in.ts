import { useEffect } from 'react';
import { useAnimation, useInView } from 'framer-motion';

interface UseFadeInOptions {
  delay?: number;
  duration?: number;
}

export const useFadeIn = (ref: React.RefObject<HTMLElement>, options: UseFadeInOptions = {}) => {
  const { delay = 0, duration = 0.6 } = options;
  const controls = useAnimation();
  const inView = useInView(ref, { once: true, margin: '-50px' });

  useEffect(() => {
    if (inView) {
      controls.start({
        opacity: 1,
        y: 0,
        transition: {
          delay,
          duration,
          ease: 'easeOut',
        },
      });
    }
  }, [inView, controls, delay, duration]);

  return {
    initial: { opacity: 0, y: 20 },
    animate: controls,
  };
};
