import { useEffect, useMemo, useRef, useState, createContext, useContext } from "react";
import { motion } from "framer-motion";
import Lenis from "lenis";
import { useStore } from "../../store";
import { generatePalette, oklchToCss } from "../../lib/oklch";
import { PaletteStrip } from "./PaletteStrip";
import { TypeScale } from "./TypeScale";
import { TypeSpecimen } from "./TypeSpecimen";
import { CellularCanvas } from "./CellularCanvas";
import { MoireCanvas2D } from "./MoireCanvas2D";
import { MoireCanvas3D } from "./MoireCanvas3D";
import { Composition } from "./Composition";
import { HybridCanvas } from "./HybridCanvas";
import type { ReactNode } from "react";

// Scroll context: Lenis provides scroll position, AnimatedSection consumes it
const ScrollContext = createContext(0);

function AnimatedSection({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const scrollY = useContext(ScrollContext);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9) {
      setVisible(true);
    }
  }, [scrollY, visible]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={visible ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function Specimen() {
  const containerRef = useRef<HTMLDivElement>(null);
  const moireDimension = useStore((s) => s.config.moire.dimension);
  const backgroundSwatchIndex = useStore((s) => s.backgroundSwatchIndex);
  const color = useStore((s) => s.config.color);
  const palette = useMemo(() => generatePalette(color), [color]);
  const bgColor = backgroundSwatchIndex >= 0 && palette[backgroundSwatchIndex]
    ? oklchToCss(palette[backgroundSwatchIndex])
    : undefined;
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;
    const lenis = new Lenis({
      wrapper: containerRef.current,
      content: containerRef.current.firstElementChild as HTMLElement,
    });

    lenis.on("scroll", ({ scroll }: { scroll: number }) => {
      setScrollY(scroll);
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  return (
    <ScrollContext.Provider value={scrollY}>
      <div ref={containerRef} className="h-full overflow-y-auto">
        <div
          className="max-w-4xl mx-auto px-8 py-10 space-y-12"
          style={bgColor ? { backgroundColor: bgColor, minHeight: "100%" } : undefined}
        >
          <AnimatedSection><PaletteStrip /></AnimatedSection>
          <AnimatedSection><TypeScale /></AnimatedSection>
          <AnimatedSection><TypeSpecimen /></AnimatedSection>
          <AnimatedSection><CellularCanvas /></AnimatedSection>
          <AnimatedSection>
            {moireDimension === "2d" ? <MoireCanvas2D /> : <MoireCanvas3D />}
          </AnimatedSection>
          <AnimatedSection><Composition /></AnimatedSection>
          <AnimatedSection><HybridCanvas /></AnimatedSection>
        </div>
      </div>
    </ScrollContext.Provider>
  );
}
