"use client";

import { MotionConfig, motion } from "motion/react";

export default function Reveal({ children }) {
  return (
    <MotionConfig reducedMotion="user">
      <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}>
        {children}
      </motion.div>
    </MotionConfig>
  );
}