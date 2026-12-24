/**
 * The soft atlas at the top of the first screens. It stands still and melts
 * into the white page, so Mirodil and his words stay in front. Each row woven
 * today makes it a little longer. Never shown while a child solves a task.
 */
export default function AtlasCloth({ woven = 1 }: { woven?: number }) {
  return <div className="atlas-cloth" style={{ height: Math.round(270 + 70 * woven) }} aria-hidden />;
}
