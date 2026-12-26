"use client";

import { useRef } from "react";
import { heroOf, type HeroId } from "@/lib/heroes";
import { useLive, type LiveName } from "./live";

/** A hero of the team. The words beside it say what it stands for, so it has no text of its own. */
export function Hero({ id, joy, className }: { id: HeroId; joy?: boolean; className?: string }) {
  return <img className={`hero-pic${className ? ` ${className}` : ""}`} src={`/heroes/${id}${joy ? "-joy" : ""}.webp`} alt="" />;
}

/** The hero of a subject, who plays a short scene when it is his turn. */
export function LiveHero({ id }: { id: LiveName }) {
  const img = useRef<HTMLImageElement>(null);
  useLive(img, id, "turns");
  return <img ref={img} className="hero-pic" src={`/heroes/${id}.webp`} alt="" />;
}

/** The child's picture: a hero or an earned emoji. */
export function Avatar({ avatar }: { avatar: string }) {
  const hero = heroOf(avatar);
  return hero ? <Hero id={hero} /> : <>{avatar}</>;
}
