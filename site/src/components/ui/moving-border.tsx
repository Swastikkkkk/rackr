// Aceternity UI "Moving Border": a light that travels around the button's edge
import React, { useRef } from "react";
import { motion, useAnimationFrame, useMotionTemplate, useMotionValue, useTransform } from "motion/react";
import { cn } from "@/lib/utils";

export function MovingBorder({ children, duration = 3200, rx = "30%", ry = "30%" }: { children: React.ReactNode; duration?: number; rx?: string; ry?: string }) {
  const path = useRef<SVGRectElement>(null);
  const progress = useMotionValue<number>(0);
  useAnimationFrame((time) => {
    const len = path.current?.getTotalLength();
    if (len) progress.set((time * (len / duration)) % len);
  });
  const x = useTransform(progress, (v) => path.current?.getPointAtLength(v).x ?? 0);
  const y = useTransform(progress, (v) => path.current?.getPointAtLength(v).y ?? 0);
  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;
  return (
    <>
      <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="absolute h-full w-full" width="100%" height="100%">
        <rect fill="none" width="100%" height="100%" rx={rx} ry={ry} ref={path} />
      </svg>
      <motion.div style={{ position: "absolute", top: 0, left: 0, display: "inline-block", transform }}>{children}</motion.div>
    </>
  );
}

export function MovingBorderButton({ children, href, className, containerClassName }: { children: React.ReactNode; href: string; className?: string; containerClassName?: string }) {
  return (
    <a href={href} className={cn("relative inline-block overflow-hidden rounded-full bg-transparent p-[1.5px]", containerClassName)}>
      <div className="absolute inset-0 rounded-full">
        <MovingBorder rx="50%" ry="50%"><div className="h-16 w-16 bg-[radial-gradient(#ffffff_40%,transparent_60%)] opacity-90" /></MovingBorder>
      </div>
      <div className={cn("relative flex items-center gap-2 rounded-full border border-white/10 bg-white px-6 py-3 text-[15px] font-semibold text-black antialiased", className)}>{children}</div>
    </a>
  );
}
