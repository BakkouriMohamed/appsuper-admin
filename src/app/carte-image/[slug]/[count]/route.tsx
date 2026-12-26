import { ImageResponse } from "next/og";
import { getCardTheme } from "@/config/themes";

const WIDTH = 1032;
const HEIGHT = 336;
const GAP = 20;
const MAX_CUPS = 20;

/** Bandeau de la carte Wallet : une tasse par café, par exemple /carte-image/chamss-coffee/3-8. */
export async function GET(_: Request, { params }: RouteContext<"/carte-image/[slug]/[count]">) {
  const { slug, count } = await params;
  const match = /^(\d{1,2})-(\d{1,2})$/.exec(count);
  const [stamps, required] = match ? [Number(match[1]), Number(match[2])] : [0, 0];
  if (required < 1 || required > 50 || stamps > required) return new Response(null, { status: 404 });

  const theme = getCardTheme(slug);
  const columns = required <= 5 ? required : Math.ceil(required / 2);
  const rows = Math.ceil(required / columns);
  const size = Math.min(
    180,
    Math.floor((WIDTH - 80 - GAP * (columns - 1)) / columns),
    Math.floor((HEIGHT - 40 - GAP * (rows - 1)) / rows),
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: theme.card,
        color: theme.accent,
      }}
    >
      {required > MAX_CUPS ? (
        <div style={{ display: "flex", fontSize: 180 }}>{`${stamps} / ${required}`}</div>
      ) : (
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: GAP,
            width: columns * size + (columns - 1) * GAP,
          }}
        >
          {Array.from({ length: required }, (_, i) => (
            <div
              key={i}
              style={{
                width: size,
                height: size,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                borderRadius: size,
                border: `5px solid ${theme.accent}`,
                background: i < stamps ? theme.accent : "transparent",
              }}
            >
              <svg
                width={size * 0.5}
                height={size * 0.5}
                viewBox="0 0 24 24"
                fill="none"
                stroke={i < stamps ? theme.onAccent : theme.accent}
                strokeOpacity={i < stamps ? 1 : 0.45}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 2v2M14 2v2M6 2v2M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
              </svg>
            </div>
          ))}
        </div>
      )}
    </div>,
    {
      width: WIDTH,
      height: HEIGHT,
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
  );
}
