// Draws the line pattern on issue covers. Each issue gets its own pattern,
// worked out from its volume and issue number, so no one has to design a cover.
// It copies the engraved rosettes printed on diplomas and certificates: one
// wavy ring, repeated many times with a small turn each time.

export interface Ring {
  path: string;
  copies: number;
  /** Degrees between one copy and the next. */
  step: number;
}

function wavyRing(radius: number, depth: number, waves: number) {
  const points: string[] = [];
  const count = waves * 14;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const r = radius + depth * Math.cos(waves * angle);
    points.push(`${(r * Math.cos(angle)).toFixed(1)} ${(r * Math.sin(angle)).toFixed(1)}`);
  }
  return `M${points.join('L')}Z`;
}

/** Rings for a drawing centered on 0,0 with a radius of 100. */
export function rosette(volume: number, issue: number): Ring[] {
  const waves = 5 + ((volume * 3 + issue * 2) % 8);
  const ring = (radius: number, depth: number, ringWaves: number, copies: number): Ring => ({
    path: wavyRing(radius, depth, ringWaves),
    copies,
    step: 360 / ringWaves / copies,
  });
  return [
    ring(78, 21, waves, 14),
    ring(45, 17, waves + 3 + (issue % 3), 10),
    ring(16, 10, 3 + (volume % 4), 8),
  ];
}
