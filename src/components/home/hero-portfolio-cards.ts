import type { CategoryId } from "@/data/portfolio";

export type HeroCardDef = {
  id: string;
  src: string;
  category: CategoryId;
  kicker: string;
  kickerLines?: string[];
  kickerOffsetX?: number;
  width: number;
  height: number;
  position: [number, number, number];
  rotation: [number, number, number];
};

/** Compact cluster matching the original hero-img.png proportions. */
export const HERO_CARD_DEFS: HeroCardDef[] = [
  {
    id: "character",
    src: "/1.png",
    category: "game-character",
    kicker: "//  Character Design & 3D Animation",
    kickerOffsetX: -0.05,
    width: 1.92,
    height: 1.18,
    position: [-0.7, 0.46, 0.22],
    rotation: [0.02, 0.12, -0.02],
  },
  {
    id: "product",
    src: "/2.png",
    category: "product-animation-views",
    kicker: "//  Product Visualization",
    kickerOffsetX: 0.06,
    width: 1.52,
    height: 0.94,
    position: [0.84, 0.54, 0.04],
    rotation: [0.02, -0.14, 0.03],
  },
  {
    id: "motion",
    src: "/3.png",
    category: "motion-2d",
    kicker: "//  Motion Design",
    kickerOffsetX: -0.16,
    width: 1.7,
    height: 0.78,
    position: [-0.76, -0.4, 0.1],
    rotation: [0.03, 0.08, 0.01],
  },
  {
    id: "environment",
    src: "/4.png",
    category: "unreal-vr",
    kicker: "//  Environment / VR (Unreal Engine)",
    kickerLines: ["//  ENVIRONMENT", "/ VR (UNREAL ENGINE)"],
    kickerOffsetX: 0,
    width: 1.8,
    height: 1.04,
    position: [0.68, -0.3, 0.06],
    rotation: [0.02, -0.1, 0.04],
  },
];
