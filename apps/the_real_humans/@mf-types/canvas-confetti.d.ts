declare module 'canvas-confetti' {
  interface ConfettiOrigin {
    x?: number;
    y?: number;
  }

  interface ConfettiShape {}

  interface ShapeFromTextOptions {
    text: string;
    scalar?: number;
  }

  interface ConfettiOptions {
    particleCount?: number;
    spread?: number;
    origin?: ConfettiOrigin;
    gravity?: number;
    ticks?: number;
    decay?: number;
    scalar?: number;
    shapes?: ConfettiShape[];
    flat?: boolean;
  }

  interface ConfettiFn {
    (options?: ConfettiOptions): Promise<null> | null;
    shapeFromText(options: ShapeFromTextOptions): ConfettiShape;
  }

  const confetti: ConfettiFn;

  export default confetti;
}
