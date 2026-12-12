// React Bits "Shiny Text": a soft sheen sweeping across the text
import React from "react";
export default function ShinyText({ text, speed = 4, className = "" }: { text: React.ReactNode; speed?: number; className?: string }) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{ backgroundImage: "linear-gradient(110deg, rgba(161,161,170,1) 35%, rgba(255,255,255,1) 50%, rgba(161,161,170,1) 65%)", backgroundSize: "200% 100%", WebkitBackgroundClip: "text", animation: `rb-shine ${speed}s linear infinite` }}
    >{text}</span>
  );
}
