"use client";

import { motion } from "motion/react";
import { colors } from "@/design/tokens";

export function WhaleMascot({ className }: { className?: string }) {
  return (
    <motion.div
      className={className}
      animate={{ 
        y: [0, -6, 0],
        x: [0, -8, 0],
        opacity: [0.85, 1, 0.85]
      }}
      transition={{
        duration: 8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <svg
        width="100%"
        height="100%"
        viewBox="0 0 100 60"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M85 30C85 30 75 15 50 15C25 15 15 25 10 35C5 45 15 50 25 50C35 50 50 45 65 45C80 45 85 30 85 30Z"
          fill={colors.primary.soeBlue}
          opacity={0.8}
        />
        <path
          d="M85 30C85 30 90 20 95 20C100 20 95 35 90 40C85 45 75 45 75 45"
          fill={colors.primary.soeBlue}
          opacity={0.6}
        />
        <circle cx="25" cy="35" r="2" fill={colors.background.ice} />
      </svg>
    </motion.div>
  );
}
