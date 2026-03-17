import type { MoirePatternType } from "../types";

export interface Line {
  x1: number; y1: number; x2: number; y2: number;
}
export interface Circle {
  cx: number; cy: number; r: number;
}
export interface Dot {
  x: number; y: number;
}

export function computeMoireLines(
  width: number,
  height: number,
  spacing: number,
  angleDeg: number,
): Line[] {
  const lines: Line[] = [];
  const angleRad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const diag = Math.sqrt(width * width + height * height);
  const cx = width / 2;
  const cy = height / 2;

  for (let d = -diag; d <= diag; d += spacing) {
    const px = cx + d * cos;
    const py = cy + d * sin;
    lines.push({
      x1: px - diag * sin,
      y1: py + diag * cos,
      x2: px + diag * sin,
      y2: py - diag * cos,
    });
  }

  return lines;
}

export function computeMoireCircles(
  width: number,
  height: number,
  spacing: number,
  cxOverride?: number,
  cyOverride?: number,
): Circle[] {
  const circles: Circle[] = [];
  const cx = cxOverride ?? width / 2;
  const cy = cyOverride ?? height / 2;
  const maxR = Math.sqrt(cx * cx + cy * cy);

  for (let r = spacing; r <= maxR; r += spacing) {
    circles.push({ cx, cy, r });
  }

  return circles;
}

export function computeMoireDots(
  width: number,
  height: number,
  spacing: number,
  angleDeg: number,
): Dot[] {
  const dots: Dot[] = [];
  const angleRad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const diag = Math.sqrt(width * width + height * height);
  const cx = width / 2;
  const cy = height / 2;

  for (let u = -diag; u <= diag; u += spacing) {
    for (let v = -diag; v <= diag; v += spacing) {
      const x = cx + u * cos - v * sin;
      const y = cy + u * sin + v * cos;
      if (x >= -spacing && x <= width + spacing && y >= -spacing && y <= height + spacing) {
        dots.push({ x, y });
      }
    }
  }

  return dots;
}

function renderWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spacing: number,
  angleDeg: number,
  lineWidth: number,
  time: number,
): void {
  const angleRad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(angleRad);
  const sin = Math.sin(angleRad);
  const diag = Math.sqrt(width * width + height * height);
  const cx = width / 2;
  const cy = height / 2;
  const amplitude = spacing * 0.45;
  const freq = (2 * Math.PI) / (spacing * 2.5);
  ctx.lineWidth = lineWidth;

  for (let d = -diag / 2; d <= diag / 2; d += spacing) {
    ctx.beginPath();
    let first = true;
    for (let s = -diag; s <= diag; s += 2) {
      const wx = cx + d * cos + s * (-sin);
      const wy = cy + d * sin + s * cos;
      const displacement = amplitude * Math.sin(s * freq + time * 2);
      const px = wx + displacement * cos;
      const py = wy + displacement * sin;
      if (first) { ctx.moveTo(px, py); first = false; }
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
}

function renderSpiral(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  spacing: number,
  lineWidth: number,
  time: number,
): void {
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.sqrt(cx * cx + cy * cy);
  const a = spacing / (2 * Math.PI);
  const thetaStep = 0.04;
  const maxTheta = maxR / a;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  let first = true;
  for (let theta = 0; theta <= maxTheta; theta += thetaStep) {
    const r = a * theta;
    const x = cx + r * Math.cos(theta + time);
    const y = cy + r * Math.sin(theta + time);
    if (first || r < 0.5) { ctx.moveTo(x, y); first = false; }
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function renderRose(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lineWidth: number,
  layerIdx: number,
  time: number,
): void {
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(cx, cy) * 0.92;
  const n = 3 + layerIdx; // petals
  const thetaStep = 0.015;
  ctx.lineWidth = lineWidth;

  for (let scale = 0.3; scale <= 1.0; scale += 0.15) {
    ctx.beginPath();
    let first = true;
    for (let theta = 0; theta <= 4 * Math.PI; theta += thetaStep) {
      const r = maxR * scale * Math.abs(Math.cos(n * theta + time * 0.4));
      const x = cx + r * Math.cos(theta);
      const y = cy + r * Math.sin(theta);
      if (first) { ctx.moveTo(x, y); first = false; }
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

// Canvas renderer that composites multiple layers
export function renderMoire2D(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  layers: Array<{
    angle: number;
    spacing: number;
    lineWidth: number;
    pattern: MoirePatternType;
    color: string;
  }>,
  time = 0,
): void {
  ctx.clearRect(0, 0, width, height);

  layers.forEach((layer, layerIdx) => {
    ctx.strokeStyle = layer.color;
    ctx.fillStyle = layer.color;
    ctx.lineWidth = layer.lineWidth;

    if (layer.pattern === "lines") {
      // Each layer rotates at slightly different rates for moiré breathing
      const effectiveAngle = layer.angle + time * 2 * (layerIdx % 2 === 0 ? 1 : -0.7);
      const lines = computeMoireLines(width, height, layer.spacing, effectiveAngle);
      ctx.beginPath();
      for (const line of lines) {
        ctx.moveTo(line.x1, line.y1);
        ctx.lineTo(line.x2, line.y2);
      }
      ctx.stroke();
    } else if (layer.pattern === "circles") {
      // Animate center along a small Lissajous path
      const cx = width / 2 + Math.sin(time * 0.7) * width * 0.08;
      const cy = height / 2 + Math.cos(time * 0.5) * height * 0.06;
      const circles = computeMoireCircles(width, height, layer.spacing, cx, cy);
      for (const circle of circles) {
        ctx.beginPath();
        ctx.arc(circle.cx, circle.cy, circle.r, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else if (layer.pattern === "dots") {
      // Slow angle drift similar to lines
      const effectiveAngle = layer.angle + time * 2 * (layerIdx % 2 === 0 ? 1 : -0.7);
      const dots = computeMoireDots(width, height, layer.spacing, effectiveAngle);
      for (const dot of dots) {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, layer.lineWidth, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (layer.pattern === "waves") {
      renderWaves(ctx, width, height, layer.spacing, layer.angle, layer.lineWidth, time);
    } else if (layer.pattern === "spiral") {
      renderSpiral(ctx, width, height, layer.spacing, layer.lineWidth, time * (layerIdx % 2 === 0 ? 1 : -0.8));
    } else if (layer.pattern === "rose") {
      renderRose(ctx, width, height, layer.lineWidth, layerIdx, time);
    }
  });
}
