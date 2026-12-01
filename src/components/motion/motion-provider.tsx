import { ReactNode } from 'react';
import { motion } from 'framer-motion';

/**
 * Container wrapper that provides AnimatePresence and motion setup
 * Wrap your entire page with this component for consistent animations
 */
interface MotionProviderProps {
  children: ReactNode;
}

export const MotionProvider = ({ 
  children
}: MotionProviderProps) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};
