"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { gsap } from "@/lib/motion/gsap-client";
import { HERO_CARD_DEFS, type HeroCardDef } from "@/components/home/hero-portfolio-cards";

type CardObject = {
  def: HeroCardDef;
  group: THREE.Group;
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  glow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  title: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  titleRestY: number;
  rest: { x: number; y: number; z: number; sx: number; sy: number; sz: number };
};

const HOVER_SCALE = 1.15;
const FOCUS_Z = 0.85;
const PUSH_Z = -0.38;
const DIM_OPACITY = 0.42;
const TWEEN = { duration: 0.55, ease: "power3.out" } as const;

function loadTexture(loader: THREE.TextureLoader, url: string) {
  return new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        resolve(texture);
      },
      undefined,
      reject,
    );
  });
}

function createGlowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const gradient = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
  gradient.addColorStop(0, "rgba(110, 188, 255, 0.95)");
  gradient.addColorStop(0.38, "rgba(70, 150, 255, 0.4)");
  gradient.addColorStop(1, "rgba(70, 150, 255, 0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking: number,
) {
  let cursor = x;
  for (const char of text) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + tracking;
  }
}

function wrapKicker(kicker: string) {
  const text = kicker.toUpperCase().trim();
  if (text.length <= 26) return [text];
  const amp = text.indexOf(" & ");
  if (amp > 0) return [text.slice(0, amp).trim(), text.slice(amp + 1).trim()];
  const slash = text.lastIndexOf(" / ");
  if (slash > 3) return [text.slice(0, slash).trim(), text.slice(slash + 1).trim()];
  const space = text.lastIndexOf(" ", 24);
  if (space > 3) return [text.slice(0, space).trim(), text.slice(space + 1).trim()];
  return [text];
}

function createKickerTexture(def: HeroCardDef) {
  const lines = def.kickerLines ?? wrapKicker(def.kicker);
  const width = 1024;
  const height = lines.length > 1 ? 220 : 140;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f0b45a";
  ctx.shadowColor = "rgba(8, 14, 24, 0.45)";
  ctx.shadowBlur = 6;
  ctx.font = '700 40px Inter, "Segoe UI", Helvetica, Arial, sans-serif';

  const lineHeight = 52;
  const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
  lines.forEach((line, index) => {
    drawTrackedText(ctx, line, 28, startY + index * lineHeight, 2);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.userData.lines = lines.length;
  return texture;
}

function createCard(def: HeroCardDef, texture: THREE.Texture, glowMap: THREE.Texture | null): CardObject {
  const group = new THREE.Group();
  group.position.set(...def.position);
  group.rotation.set(...def.rotation);

  const geometry = new THREE.PlaneGeometry(def.width, def.height);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = def.id;
  mesh.userData.cardId = def.id;

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(def.width * 1.28, def.height * 1.38),
    new THREE.MeshBasicMaterial({
      map: glowMap ?? undefined,
      color: 0x6eb8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    }),
  );
  glow.position.z = -0.03;
  glow.renderOrder = 0;
  mesh.renderOrder = 1;

  const titleMap = createKickerTexture(def);
  const lineCount = Number(titleMap?.userData.lines ?? 1);
  const titleWidth = def.width * 0.48;
  const titleHeight = def.height * (lineCount > 1 ? 0.2 : 0.12);
  const insetX = def.width * 0.22;
  const insetY = def.height * 0.2;
  const title = new THREE.Mesh(
    new THREE.PlaneGeometry(titleWidth, titleHeight),
    new THREE.MeshBasicMaterial({
      map: titleMap ?? undefined,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  title.position.set(
    -def.width / 2 + insetX + titleWidth / 2 + (def.kickerOffsetX ?? 0),
    def.height / 2 - insetY - titleHeight / 2,
    0.05,
  );
  title.scale.set(1, 1, 1);
  title.renderOrder = 4;
  title.raycast = () => {};

  group.add(glow, mesh, title);

  return {
    def,
    group,
    mesh,
    glow,
    title,
    titleRestY: title.position.y,
    rest: {
      x: def.position[0],
      y: def.position[1],
      z: def.position[2],
      sx: 1,
      sy: 1,
      sz: 1,
    },
  };
}

export function HeroPortfolioScene() {
  const hostRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const hrefRef = useRef<string | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);
    camera.position.set(0, 0.02, 7.4);

    const root = new THREE.Group();
    root.position.set(-0.12, 0.14, 0);
    root.scale.setScalar(1.0);
    scene.add(root);

    const worldWidth = 4.7;
    const worldHeight = 4.5;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2(-2, -2);
    const pointerSmooth = { x: 0, y: 0 };
    const startedAt = performance.now();

    let cards: CardObject[] = [];
    let hovered: CardObject | null = null;
    let frame = 0;
    let running = true;
    let textures: THREE.Texture[] = [];

    const loader = new THREE.TextureLoader();

    const layout = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      const distance = camera.position.z;
      const vFov = 2 * Math.atan(worldHeight / 2 / distance);
      const hFov = 2 * Math.atan(worldWidth / 2 / distance);
      const vFovForWidth = 2 * Math.atan(Math.tan(hFov / 2) / camera.aspect);
      camera.fov = THREE.MathUtils.radToDeg(Math.max(vFov, vFovForWidth) * 1.06);
      camera.updateProjectionMatrix();
    };

    layout();

    const applyFocus = (next: CardObject | null) => {
      hovered = next;
      hrefRef.current = next ? `/work?category=${next.def.category}` : null;
      host.style.cursor = next ? "pointer" : "default";

      for (const card of cards) {
        const isFocus = card === next;
        const hasFocus = next !== null;
        gsap.killTweensOf(card.group.position);
        gsap.killTweensOf(card.group.scale);
        gsap.killTweensOf(card.mesh.material);
        gsap.killTweensOf(card.glow.material);
        gsap.killTweensOf(card.title.material);
        gsap.killTweensOf(card.title.position);
        gsap.killTweensOf(card.title.scale);

        gsap.to(card.group.position, {
          ...TWEEN,
          z: card.rest.z + (isFocus ? FOCUS_Z : hasFocus ? PUSH_Z : 0),
        });
        gsap.to(card.group.scale, {
          ...TWEEN,
          x: isFocus ? HOVER_SCALE : 1,
          y: isFocus ? HOVER_SCALE : 1,
          z: isFocus ? HOVER_SCALE : 1,
        });
        gsap.to(card.mesh.material, {
          ...TWEEN,
          opacity: isFocus || !hasFocus ? 1 : DIM_OPACITY,
        });
        gsap.to(card.glow.material, {
          ...TWEEN,
          opacity: isFocus ? 0.55 : 0,
        });
        gsap.to(card.title.material, {
          duration: isFocus ? 0.28 : 0.2,
          ease: "power2.out",
          opacity: isFocus ? 1 : 0,
        });
        if (isFocus) {
          gsap.fromTo(
            card.title.position,
            { y: card.titleRestY - 0.028 },
            { y: card.titleRestY, duration: 0.5, ease: "back.out(1.8)" },
          );
          gsap.fromTo(
            card.title.scale,
            { x: 0.96, y: 0.86, z: 1 },
            { x: 1, y: 1, z: 1, duration: 0.55, ease: "back.out(1.6)" },
          );
        } else {
          gsap.to(card.title.position, {
            y: card.titleRestY,
            duration: 0.2,
            ease: "power2.in",
          });
          gsap.to(card.title.scale, {
            x: 0.96,
            y: 0.96,
            z: 1,
            duration: 0.2,
            ease: "power2.in",
          });
        }
      }
    };

    const pickCard = () => {
      if (pointer.x < -1.2) return null;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(
        cards.map((card) => card.mesh),
        false,
      );
      if (hits.length === 0) return null;
      const id = hits[0].object.userData.cardId as string;
      return cards.find((card) => card.def.id === id) ?? null;
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      const next = pickCard();
      if (next !== hovered) applyFocus(next);
    };

    const onPointerLeave = () => {
      pointer.set(-2, -2);
      applyFocus(null);
    };

    const onClick = (event: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      const card = pickCard();
      if (card) router.push(`/work?category=${card.def.category}`);
    };

    const onResize = () => layout();

    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("click", onClick);
    window.addEventListener("resize", onResize);

    const tick = () => {
      if (!running) return;
      frame = requestAnimationFrame(tick);
      const t = (performance.now() - startedAt) / 1000;

      pointerSmooth.x += (pointer.x - pointerSmooth.x) * 0.06;
      pointerSmooth.y += (pointer.y - pointerSmooth.y) * 0.06;
      const lookX = pointer.x < -1.2 ? 0 : pointerSmooth.x;
      const lookY = pointer.x < -1.2 ? 0 : pointerSmooth.y;

      root.rotation.y = lookX * 0.12;
      root.rotation.x = -lookY * 0.08;

      for (const card of cards) {
        const idle = Math.sin(t * 0.7 + card.rest.x) * 0.035;
        card.group.position.y = card.rest.y + idle;
        if (card === hovered) {
          card.group.rotation.y = card.def.rotation[1] + lookX * 0.18;
          card.group.rotation.x = card.def.rotation[0] - lookY * 0.16;
        } else {
          card.group.rotation.y = THREE.MathUtils.lerp(
            card.group.rotation.y,
            card.def.rotation[1],
            0.08,
          );
          card.group.rotation.x = THREE.MathUtils.lerp(
            card.group.rotation.x,
            card.def.rotation[0],
            0.08,
          );
        }
      }

      renderer.render(scene, camera);
    };

    void (async () => {
      try {
        const ringTexture = await loadTexture(loader, "/0.png");
        textures.push(ringTexture);
        const rings = new THREE.Mesh(
          new THREE.PlaneGeometry(5.35, 4.28),
          new THREE.MeshBasicMaterial({
            map: ringTexture,
            transparent: true,
            depthWrite: false,
            toneMapped: false,
          }),
        );
        rings.position.set(0.04, -0.12, -0.85);
        rings.renderOrder = -1;
        root.add(rings);

        const cardTextures = await Promise.all(
          HERO_CARD_DEFS.map((def) => loadTexture(loader, def.src)),
        );
        textures.push(...cardTextures);
        const glowMap = createGlowTexture();
        if (glowMap) textures.push(glowMap);
        cards = HERO_CARD_DEFS.map((def, index) => {
          const card = createCard(def, cardTextures[index], glowMap);
          if (card.title.material.map) textures.push(card.title.material.map);
          root.add(card.group);
          return card;
        });

        tick();
      } catch {
        running = false;
      }
    })();

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("click", onClick);
      window.removeEventListener("resize", onResize);
      for (const card of cards) {
        gsap.killTweensOf(card.group.position);
        gsap.killTweensOf(card.group.scale);
        gsap.killTweensOf(card.mesh.material);
        gsap.killTweensOf(card.glow.material);
        gsap.killTweensOf(card.title.material);
        gsap.killTweensOf(card.title.position);
        gsap.killTweensOf(card.title.scale);
      }
      renderer.dispose();
      renderer.domElement.remove();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const material = object.material;
          if (Array.isArray(material)) material.forEach((item) => item.dispose());
          else material.dispose();
        }
      });
      textures.forEach((texture) => texture.dispose());
    };
  }, [router]);

  return (
    <div className="hero-portfolio-scene" ref={hostRef}>
      <nav className="sr-only" aria-label="Featured work categories">
        {HERO_CARD_DEFS.map((card) => (
          <a key={card.id} href={`/work?category=${card.category}`}>
            {card.kicker}
          </a>
        ))}
      </nav>
    </div>
  );
}
