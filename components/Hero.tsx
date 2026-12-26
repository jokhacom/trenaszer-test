import { heroOf, type HeroId } from "@/lib/heroes";

/** A hero of the team. The words beside it say what it stands for, so it has no text of its own. */
export function Hero({ id, joy, className }: { id: HeroId; joy?: boolean; className?: string }) {
  return <img className={`hero-pic${className ? ` ${className}` : ""}`} src={`/heroes/${id}${joy ? "-joy" : ""}.webp`} alt="" />;
}

/** The child's picture: a hero or an emoji. */
export function Avatar({ avatar }: { avatar: string }) {
  const hero = heroOf(avatar);
  return hero ? <Hero id={hero} /> : <>{avatar}</>;
}
