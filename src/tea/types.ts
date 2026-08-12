export type Phase =
  | "intro"
  | "pour"
  | "whisk"
  | "settle"
  | "reveal"
  | "gallery"
  | "lore";

export type PatternId =
  | "moon"
  | "mountain"
  | "plum"
  | "crane"
  | "bamboo"
  | "cloud"
  | "lotus"
  | "fish"
  | "rain"
  | "pavilion"
  | "swallow"
  | "snow";

export type QualityId = "yunjiao" | "mobo" | "xueru" | "ruhua";

export type WhiskSample = {
  x: number;
  y: number;
  t: number;
};

export type TeaResult = {
  id: string;
  patternId: PatternId;
  title: string;
  verses: [string, string];
  quality: QualityId;
  qualityLabel: string;
  createdAt: number;
  thumb: string;
};

export type PatternDef = {
  id: PatternId;
  title: string;
  verses: [string, string];
};

export type WhiskProfile = {
  duration: number;
  avgSpeed: number;
  avgRadius: number;
  circularity: number;
  smoothness: number;
  angularCoverage: number;
  directionChanges: number;
  twoCenter: number;
  verticalBias: number;
  deceleration: number;
  foam: number;
};
