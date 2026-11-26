import React from 'react';
import { motion } from 'motion/react';

interface CalorieRingProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export function CalorieRing({
  consumed,
  goal,
  size = 188,
  strokeWidth = 14,
}: CalorieRingProps) {
  const safeGoal = Math.max(1, goal);
  const ratio = Math.min(1, Math.max(0, consumed / safeGoal));
  const percentage = Math.round((consumed / safeGoal) * 100);
  const remaining = Math.max(0, safeGoal - consumed);
  const over = Math.max(0, consumed - safeGoal);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#EFE8DD"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={over > 0 ? '#C96B52' : '#E69A76'}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
        <span className="text-[11px] font-medium text-[#9A9288] tracking-wide">
          {over > 0 ? 'Over goal' : 'Remaining'}
        </span>
        <span className="font-serif text-3xl font-medium text-[#1C1917] tabular-nums leading-tight mt-0.5">
          {(over > 0 ? over : remaining).toLocaleString()}
        </span>
        <span className="text-xs text-[#6B655E] tabular-nums mt-0.5">
          kcal · {percentage}%
        </span>
      </div>
    </div>
  );
}
