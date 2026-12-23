import { Coffee } from "lucide-react";

/** Rangée de tasses, remplies selon le nombre de cafés. */
export function StampDots({
  stamps,
  required,
  color,
  onColor,
}: {
  stamps: number;
  required: number;
  color: string;
  onColor: string;
}) {
  return (
    <ul
      role="img"
      aria-label={`${Math.min(stamps, required)} cafés sur ${required}`}
      className="flex flex-wrap gap-2"
    >
      {Array.from({ length: required }, (_, i) => (
        <li
          key={i}
          className="flex size-11 items-center justify-center rounded-full border-2"
          style={
            i < stamps ? { background: color, borderColor: color, color: onColor } : { borderColor: color }
          }
        >
          <Coffee className={i < stamps ? "size-5" : "size-5 opacity-40"} aria-hidden />
        </li>
      ))}
    </ul>
  );
}
