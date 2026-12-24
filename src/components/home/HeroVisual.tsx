"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useDeferred3D } from "@/hooks/use-deferred-3d";

const HeroPortfolioScene = dynamic(
  () => import("./HeroPortfolioScene").then((mod) => mod.HeroPortfolioScene),
  { ssr: false },
);

export function HeroVisual() {
  const interactive = useDeferred3D(0);

  return (
    <div className="hero-visual">
      {interactive ? (
        <HeroPortfolioScene />
      ) : (
        <Image
          src="/hero-img.png"
          alt=""
          fill
          priority
          sizes="(max-width: 767px) 100vw, 46vw"
          className="hero-visual-img"
        />
      )}
    </div>
  );
}
