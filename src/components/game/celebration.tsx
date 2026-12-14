const PIECES = 48;
const COLOURS = ["bg-primary", "bg-leaf", "bg-lime", "bg-gold"];

/**
 * One burst of confetti for a passed quiz or an accepted solution. Decoration only:
 * it is hidden from screen readers (the result is announced by its own text), lets
 * clicks through, and is not shown when the user asks for reduced motion.
 * Mount it again to replay. Positions come from the index, so renders stay pure.
 */
export function Celebration() {
  return (
    <div
      aria-hidden="true"
      data-testid="celebration"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden"
    >
      {Array.from({ length: PIECES }, (_, i) => (
        <span
          key={i}
          className={`m-confetti ${COLOURS[i % COLOURS.length]}`}
          style={
            {
              left: `${(i * 37) % 100}%`,
              "--delay": `${(i % 8) * 60}ms`,
              "--drift": `${((i * 53) % 17) - 8}rem`,
              "--spin": `${360 + ((i * 97) % 540)}deg`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
