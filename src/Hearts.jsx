import { useMemo } from "react";

// Background me udte hue dil
export default function Hearts({ dense = false }) {
  const hearts = useMemo(() => {
    const n = dense ? 36 : 16;
    return Array.from({ length: n }).map((_, i) => ({
      left: Math.random() * 100,
      size: 12 + Math.random() * 22,
      dur: 7 + Math.random() * 9,
      delay: -Math.random() * 14,
      key: i,
    }));
  }, [dense]);
  return (
    <div className="hearts" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.key}
          style={{
            left: `${h.left}%`,
            fontSize: h.size,
            animationDuration: `${h.dur}s`,
            animationDelay: `${h.delay}s`,
          }}
        >
          ❤
        </span>
      ))}
    </div>
  );
}
