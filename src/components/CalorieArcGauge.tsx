import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Flame } from 'lucide-react';

interface CalorieArcGaugeProps {
  consumed: number;
  goal: number;
  dateLabel?: string;
  size?: number;
}

export function CalorieArcGauge({
  consumed,
  goal,
  dateLabel = '20 Aug',
  size = 280,
}: CalorieArcGaugeProps) {
  const safeGoal = Math.max(1, goal);
  const ratio = Math.min(1, Math.max(0, consumed / safeGoal));
  const percentage = Math.round((consumed / safeGoal) * 100);

  // Animated counter
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1000;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutCubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(start + (consumed - start) * ease));

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(consumed);
      }
    };

    requestAnimationFrame(animate);
  }, [consumed]);

  // Geometry for 240 degree gauge arc (from 150deg to 390deg)
  const center = size / 2;
  const radius = size * 0.38;
  const strokeWidth = 14;

  const startAngle = 150;
  const endAngle = 390;
  const totalAngle = endAngle - startAngle; // 240 deg

  const polarToCartesian = (cx: number, cy: number, r: number, angleInDegrees: number) => {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
      x: cx + r * Math.cos(angleInRadians),
      y: cy + r * Math.sin(angleInRadians),
    };
  };

  const describeArc = (cx: number, cy: number, r: number, start: number, end: number) => {
    const s = polarToCartesian(cx, cy, r, end);
    const e = polarToCartesian(cx, cy, r, start);
    const largeArcFlag = end - start <= 180 ? '0' : '1';
    return ['M', s.x, s.y, 'A', r, r, 0, largeArcFlag, 0, e.x, e.y].join(' ');
  };

  const bgPath = describeArc(center, center, radius, startAngle, endAngle);
  const arcLength = (totalAngle / 360) * 2 * Math.PI * radius;
  const progressOffset = arcLength * (1 - ratio);

  // Radial tick marks (25 ticks around the arc)
  const numTicks = 25;
  const ticks = Array.from({ length: numTicks }, (_, i) => {
    const angle = startAngle + (i / (numTicks - 1)) * totalAngle;
    const tickFraction = i / (numTicks - 1);
    const isFilled = tickFraction <= ratio;
    const innerR = radius + strokeWidth * 0.7;
    const outerR = radius + strokeWidth * 1.35;
    const p1 = polarToCartesian(center, center, innerR, angle);
    const p2 = polarToCartesian(center, center, outerR, angle);
    return { id: i, p1, p2, isFilled };
  });

  return (
    <div className="relative flex flex-col items-center justify-center select-none py-2">
      <div className="relative" style={{ width: size, height: size * 0.88 }}>
        <svg
          width={size}
          height={size * 0.88}
          viewBox={`0 0 ${size} ${size * 0.88}`}
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="calorieProgressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FFA450" />
              <stop offset="50%" stopColor="#FF6A3D" />
              <stop offset="100%" stopColor="#E94F37" />
            </linearGradient>
            <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#FF6A3D" floodOpacity="0.25" />
            </filter>
          </defs>

          {/* Radial Ticks */}
          {ticks.map((t) => (
            <line
              key={t.id}
              x1={t.p1.x}
              y1={t.p1.y}
              x2={t.p2.x}
              y2={t.p2.y}
              stroke={t.isFilled ? '#FF6A3D' : '#E5DFD7'}
              strokeWidth={t.id % 4 === 0 ? 2.5 : 1.5}
              strokeLinecap="round"
              className="transition-colors duration-500"
            />
          ))}

          {/* Background Arc Track */}
          <path
            d={bgPath}
            fill="none"
            stroke="#EFEBE4"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
          />

          {/* Animated Progress Arc */}
          <motion.path
            d={bgPath}
            fill="none"
            stroke="url(#calorieProgressGradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={arcLength}
            strokeDashoffset={progressOffset}
            filter="url(#gaugeGlow)"
            initial={{ strokeDashoffset: arcLength }}
            animate={{ strokeDashoffset: progressOffset }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
        </svg>

        {/* Center Contents */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-4 text-center pointer-events-none">
          {/* Date & Flame Chip */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF5F0] border border-[#FFDEC9] text-[#FF6A3D] text-xs font-semibold shadow-xs mb-1">
            <Flame className="w-3.5 h-3.5 fill-[#FF6A3D] text-[#FF6A3D]" />
            <span>{dateLabel}</span>
          </div>

          {/* Large Hero Calorie Typography */}
          <div className="flex items-baseline justify-center gap-1.5">
            <span className="font-extrabold text-[44px] sm:text-[48px] tracking-tight text-[#18181B] tabular-nums leading-none">
              {displayValue.toLocaleString()}
            </span>
            <span className="text-sm font-semibold text-[#8E877F] tracking-wide">
              kcal
            </span>
          </div>

          {/* Goal Sub-indicator */}
          <p className="text-[12px] font-medium text-[#A0988F] mt-1">
            {consumed >= safeGoal ? (
              <span className="text-[#E94F37] font-semibold">Goal reached! (+{consumed - safeGoal} kcal)</span>
            ) : (
              <span>{(safeGoal - consumed).toLocaleString()} kcal remaining ({percentage}%)</span>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
