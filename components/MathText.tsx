import { Fragment } from "react";

/** Text with fractions written as at school, one number over the other: "3/8" or "?/8". */
export default function MathText({ children }: { children: string }) {
  return (
    <>
      {children.split(/((?:\d+|\?)\/\d+)/).map((part, i) => {
        if (i % 2 === 0) return <Fragment key={i}>{part}</Fragment>;
        const [top, bottom] = part.split("/");
        return (
          <span key={i} className="frac" role="img" aria-label={part}>
            <span>{top}</span>
            <span>{bottom}</span>
          </span>
        );
      })}
    </>
  );
}
