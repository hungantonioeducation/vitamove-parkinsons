import type { SkinId } from "@/lib/wellness-store";
import parkerImg from "@/assets/skins/parker.png";
import santaImg from "@/assets/skins/santa-parker.png";
import chineseImg from "@/assets/skins/chinese-parker.png";
import swaggyImg from "@/assets/skins/swaggy-parker.png";

// Artwork skins are shown as images instead of the built-in SVG figure.
const IMAGE_SKINS: Partial<Record<SkinId, { src: string; label: string }>> = {
  parker: { src: parkerImg, label: "Parker with cap" },
  santa: { src: santaImg, label: "Santa Parker" },
  chinese: { src: chineseImg, label: "Chinese Parker" },
  swaggy: { src: swaggyImg, label: "Swaggy Parker" },
};

// Stylized abstract figure inspired by the VitaMove logo. Skin changes
// the pattern fill of the body silhouette.
export function AvatarFigure({
  skin = "default",
  size = 180,
  showHalo = true,
}: {
  skin?: SkinId;
  size?: number;
  showHalo?: boolean;
}) {
  const patternId = `pat-${skin}`;

  const image = IMAGE_SKINS[skin];
  if (image) {
    return (
      <img
        src={image.src}
        width={size}
        height={size}
        alt={`Parker companion — ${image.label}`}
        style={{ objectFit: "contain" }}
      />
    );
  }

  let bodyFill = "url(#bodyGradient)";
  if (skin === "leopard") bodyFill = `url(#${patternId})`;
  if (skin === "seasonal") bodyFill = `url(#${patternId})`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`Parker companion avatar — ${skin} skin`}
    >
      <defs>
        <linearGradient id="bodyGradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#3FB28F" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
        <linearGradient id="leafGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7BCBA1" />
          <stop offset="100%" stopColor="#2E9E6A" />
        </linearGradient>
        <radialGradient id="starGrad">
          <stop offset="0%" stopColor="#FFE27A" />
          <stop offset="100%" stopColor="#F5B400" />
        </radialGradient>

        {/* Leopard pattern */}
        <pattern id="pat-leopard" patternUnits="userSpaceOnUse" width="22" height="22">
          <rect width="22" height="22" fill="#E8A24A" />
          <g fill="#4A2A12">
            <circle cx="5" cy="5" r="2.3" />
            <circle cx="15" cy="9" r="2.6" />
            <circle cx="9" cy="16" r="2.1" />
            <circle cx="18" cy="18" r="1.8" />
          </g>
          <g fill="#7A4318" opacity="0.7">
            <circle cx="5" cy="5" r="3.4" />
            <circle cx="15" cy="9" r="3.6" />
            <circle cx="9" cy="16" r="3.2" />
          </g>
        </pattern>

        {/* Seasonal autumn pattern */}
        <pattern id="pat-seasonal" patternUnits="userSpaceOnUse" width="24" height="24">
          <rect width="24" height="24" fill="#C24A1E" />
          <path d="M4 12 Q8 4 12 12 Q8 20 4 12 Z" fill="#F5B400" />
          <path d="M14 18 Q18 10 22 18 Q18 24 14 18 Z" fill="#7B2D0E" />
          <circle cx="20" cy="5" r="1.8" fill="#FFE27A" />
        </pattern>
      </defs>

      {/* Crescent spine support */}
      <path
        d="M40 110 A60 60 0 0 1 100 50"
        stroke="#2563EB"
        strokeWidth="10"
        fill="none"
        strokeLinecap="round"
        opacity="0.85"
      />
      <g fill="#9FD3C7">
        <circle cx="48" cy="92" r="3" />
        <circle cx="55" cy="80" r="3" />
        <circle cx="65" cy="70" r="3" />
        <circle cx="78" cy="62" r="3" />
      </g>

      {/* Leaves */}
      <path d="M30 150 Q55 130 95 145 Q70 165 30 150 Z" fill="url(#leafGrad)" />
      <path d="M170 150 Q145 130 105 145 Q130 165 170 150 Z" fill="url(#leafGrad)" />

      {/* Body — stretching figure */}
      <g>
        {/* Head */}
        <circle cx="110" cy="55" r="13" fill={bodyFill} />
        {/* Torso + arm reaching up + leg */}
        <path
          d="M110 68
             C 118 70, 124 78, 122 92
             L 140 50
             C 145 45, 154 47, 153 56
             L 130 100
             C 128 108, 126 116, 130 124
             L 145 158
             C 148 166, 138 172, 132 165
             L 112 130
             L 95 165
             C 90 172, 80 167, 84 158
             L 100 120
             C 96 108, 95 95, 102 85
             Z"
          fill={bodyFill}
        />
      </g>

      {/* Star top right */}
      {showHalo && (
        <g transform="translate(155,32)">
          <polygon
            points="0,-12 3.5,-3.7 12,-3.7 5,2.5 7.5,11 0,5.5 -7.5,11 -5,2.5 -12,-3.7 -3.5,-3.7"
            fill="url(#starGrad)"
            stroke="#B8860B"
            strokeWidth="0.6"
          />
        </g>
      )}
    </svg>
  );
}
