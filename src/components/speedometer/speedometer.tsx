"use client";

import { motion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { SPRING_NEEDLE } from "@/animations/springs";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

interface SpeedometerProps {
  momentum: number;
  className?: string;
}

const SIZE = 240;
const STROKE_WIDTH = 8;
const RADIUS = (SIZE - STROKE_WIDTH * 2) / 2;
const CENTER = SIZE / 2;

/** Arc spans 180 degrees: from 180° (left) to 360° (right) */
const START_ANGLE = 180;
const END_ANGLE = 360;
const ARC_LENGTH = Math.PI * RADIUS; // half circumference

function polarToCartesian(angle: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return {
    x: CENTER + RADIUS * Math.cos(rad),
    y: CENTER + RADIUS * Math.sin(rad),
  };
}

export function Speedometer({ momentum, className }: SpeedometerProps) {
  const prefersReduced = useReducedMotion();
  const springValue = useSpring(0, {
    ...SPRING_NEEDLE,
    ...(prefersReduced ? { stiffness: 1000, damping: 100 } : {}),
  });

  useEffect(() => {
    springValue.set(momentum);
  }, [momentum, springValue]);

  const needleRotation = useTransform(
    springValue,
    [0, 100],
    [-90, 90],
  );

  const displayValue = useTransform(springValue, (v) => Math.round(v));

  const progressLength = useTransform(
    springValue,
    [0, 100],
    [0, ARC_LENGTH],
  );

  const startPoint = polarToCartesian(START_ANGLE);
  const endPoint = polarToCartesian(END_ANGLE);

  const arcPath = `M ${startPoint.x} ${startPoint.y} A ${RADIUS} ${RADIUS} 0 0 1 ${endPoint.x} ${endPoint.y}`;

  return (
    <div
      className={`relative flex flex-col items-center ${className ?? ""}`}
      role="meter"
      aria-valuenow={momentum}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label="Daily momentum"
    >
      <svg
        width={SIZE}
        height={SIZE / 2 + 20}
        viewBox={`0 0 ${SIZE} ${SIZE / 2 + 20}`}
        className="overflow-visible"
      >
        {/* Background track */}
        <path
          d={arcPath}
          fill="none"
          stroke="hsl(0, 0%, 14%)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
        />

        {/* Progress arc */}
        <motion.path
          d={arcPath}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          style={{ strokeDashoffset: useTransform(progressLength, (v) => ARC_LENGTH - v) }}
        />

        {/* Glowing Needle Group */}
        <motion.g
          style={{
            transformOrigin: `${CENTER}px ${CENTER}px`,
            rotate: needleRotation,
          }}
        >
          {/* Subtle Glow */}
          <polygon
            points={`${CENTER - 3},${CENTER} ${CENTER + 3},${CENTER} ${CENTER},${CENTER - RADIUS + 15}`}
            fill="var(--color-accent)"
            opacity={0.3}
            filter="blur(4px)"
          />
          {/* Sharp Needle */}
          <polygon
            points={`${CENTER - 2},${CENTER} ${CENTER + 2},${CENTER} ${CENTER},${CENTER - RADIUS + 10}`}
            fill="var(--color-accent)"
          />
          {/* Center Hub */}
          <circle
            cx={CENTER}
            cy={CENTER}
            r={6}
            fill="var(--color-bg)"
            stroke="var(--color-accent)"
            strokeWidth={3}
          />
        </motion.g>
      </svg>

      {/* Score display */}
      <div className="absolute bottom-0 flex flex-col items-center">
        <motion.span className="text-4xl font-bold tabular-nums text-text-primary">
          {displayValue}
        </motion.span>
        <span className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
          Momentum
        </span>
      </div>
    </div>
  );
}
