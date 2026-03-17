import { useRef, useCallback } from "react";

interface HueWheelProps {
  hue: number;
  onChange: (hue: number) => void;
  size?: number;
}

export function HueWheel({ hue, onChange, size = 160 }: HueWheelProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const center = size / 2;
  const radius = size / 2 - 12;

  const handlePointer = useCallback(
    (e: React.PointerEvent) => {
      const svg = svgRef.current;
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const x = e.clientX - rect.left - center;
      const y = e.clientY - rect.top - center;
      const angle = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
      onChange(angle);
    },
    [center, onChange],
  );

  const handleRad = (hue * Math.PI) / 180;
  const hx = center + radius * Math.cos(handleRad);
  const hy = center + radius * Math.sin(handleRad);

  const stops = Array.from({ length: 12 }, (_, i) => {
    const h = (i / 12) * 360;
    return `oklch(0.7 0.15 ${h}) ${(i / 12) * 100}%`;
  });
  const gradient = `conic-gradient(from 0deg, ${stops.join(", ")}, oklch(0.7 0.15 0) 100%)`;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div
        className="absolute inset-3 rounded-full"
        style={{
          background: gradient,
          mask: `radial-gradient(circle, transparent ${radius - 10}px, black ${radius - 10}px, black ${radius + 2}px, transparent ${radius + 2}px)`,
          WebkitMask: `radial-gradient(circle, transparent ${radius - 10}px, black ${radius - 10}px, black ${radius + 2}px, transparent ${radius + 2}px)`,
        }}
      />
      <svg
        ref={svgRef}
        width={size}
        height={size}
        className="absolute inset-0 cursor-crosshair"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handlePointer(e);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0) handlePointer(e);
        }}
      >
        <circle cx={hx} cy={hy} r={6} fill="white" stroke="black" strokeWidth={2} />
      </svg>
    </div>
  );
}
