declare module "microsparks" {
  type SparkTarget = { x: number; y: number } | MouseEvent | HTMLElement | Event;

  type SparkOptions = {
    target?: SparkTarget;
    count?: number;
    shape?: "circle" | "star" | "heart" | "rect" | "ring" | "line" | "coin";
    minSize?: number;
    maxSize?: number;
    minSpeed?: number;
    maxSpeed?: number;
    gravity?: number;
    duration?: number;
    colors?: string[];
  };

  type SparksApi = {
    trigger: (opts: SparkOptions) => void;
    burst: (opts?: SparkOptions) => void;
    stars: (opts?: SparkOptions) => void;
    confetti: (opts?: SparkOptions) => void;
    heart: (opts?: SparkOptions) => void;
    electric: (opts?: SparkOptions) => void;
    coin: (opts?: SparkOptions) => void;
    powerUp: (opts?: SparkOptions) => void;
    laser: (opts?: SparkOptions) => void;
    explode: (opts?: SparkOptions) => void;
  };

  export const sparks: SparksApi;
  export const microsparks: SparksApi;
  export function useMicroSparks(): SparksApi;
}
