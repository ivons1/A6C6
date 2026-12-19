import type { ReactNode } from "react";
const metal = "url(#metal)",
  steel = "url(#steel)",
  dark = "url(#dark)",
  face = "url(#face)",
  edge = "#283342",
  light = "#e7eff8";
export function Paint() {
  return (
    <defs>
      {Object.entries({
        metal: [
          "#465366",
          "#8694a7",
          "#e7eff7",
          "#a2b0c1",
          "#6b7a8e",
          "#394657",
          "#8492a6",
        ],
        steel: [
          "#434e61",
          "#aab7c6",
          "#eff6ff",
          "#949fb2",
          "#455469",
          "#667487",
        ],
        dark: ["#131b27", "#515d70", "#2d3849", "#111926", "#374455"],
        face: ["#f3f8ff", "#b2bfcc", "#697a92", "#b2becc"],
      }).map(([id, colors]) => (
        <linearGradient
          key={id}
          id={id}
          x2={id === "steel" ? "0" : "100%"}
          y2={id === "metal" || id === "dark" ? "0" : "100%"}
        >
          {colors.map((c, i) => (
            <stop key={i} offset={i / (colors.length - 1)} stopColor={c} />
          ))}
        </linearGradient>
      ))}
    </defs>
  );
}
function ring(x: number, y: number, r: number, scale = 0.76, depth = 0.46) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale} 1)`} stroke={edge}>
      <path
        d={`M0 ${-r}h${-r * depth}a${r} ${r} 0 0 0 0 ${r * 2}H0`}
        fill={steel}
      />
      {[face, dark, metal, "#101722"].map((fill, i) => (
        <circle key={i} r={r * [1, 0.8, 0.54, 0.32][i]} fill={fill} />
      ))}
      <path
        d={`M0 ${-r * 0.9}a${r * 0.9} ${r * 0.9} 0 0 0 0 ${r * 1.8}`}
        stroke={light}
        fill="none"
      />
    </g>
  );
}
function cylinder(y: number, w: number, h: number, fill = metal) {
  const r = w / 2,
    a = Math.min(w * 0.14, h * 0.43);
  return (
    <g stroke={edge}>
      <path d={`M${-r} ${y}v${h}a${r} ${a} 0 0 0 ${w} 0v${-h}`} fill={fill} />
      <ellipse cy={y} rx={r} ry={a} fill={face} />
    </g>
  );
}
function pipe(d: string, w = 14) {
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[edge, "#657489", "#99a8ba", "#e3edf8"].map((s, i) => (
        <path
          key={s}
          d={d}
          stroke={s}
          strokeWidth={w * [1, 0.87, 0.61, 0.16][i]}
          transform={`translate(0 ${-i * w * 0.08})`}
        />
      ))}
    </g>
  );
}
function arm(x: number, y: number, rotation: number, scale = 1) {
  return (
    <g
      transform={`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`}
      stroke={edge}
    >
      <path
        d="M-16 -9 L15 -18 Q57 3 98 -7 L142 -16 142 6 96 24Q47 27 -3 13Z"
        fill={steel}
      />
      <path
        d="M0 -9 L16 -18 Q60 -2 98 -8 L134 -17 139 -3 Q85 28 17 7Z"
        fill={face}
      />
      <path d="M24 -10 Q68 4 120 -9 Q90 11 35 3Z" fill="#607189" />
      <path d="M21 0Q78 20 123 -6" stroke={light} fill="none" />
      {ring(4, 0, 22, 0.86, 0.75)}
      <g transform="translate(143 -7)">
        {cylinder(-30, 10, 23)}
        {cylinder(-15, 20, 6, dark)}
        {cylinder(-9, 27, 6, dark)}
        {cylinder(-3, 30, 15)}
        {cylinder(10, 22, 6, dark)}
      </g>
    </g>
  );
}
const shock = (
  <g stroke={edge}>
    {cylinder(-15, 11, 30)}
    {cylinder(-10, 19, 8, dark)}
    {cylinder(0, 59, 9)}
    {[-21, 20].map((x) => (
      <g key={x} transform={`translate(${x} -10)`}>
        {cylinder(0, 6, 9)}
      </g>
    ))}
    {cylinder(9, 50, 12, dark)}
    {cylinder(19, 63, 6)}
    {cylinder(25, 34, 11, dark)}
    {cylinder(35, 13, 70)}
    {Array.from({ length: 6 }, (_, i) => cylinder(38 + i * 5, 25, 5, dark)).map(
      (c, i) => (
        <g key={i}>{c}</g>
      ),
    )}
    {cylinder(96, 32, 115)}
    {cylinder(96, 35, 10, dark)}
    <path d="M-38 123L-17 140Q0 149 17 140L38 123" fill={metal} />
    {cylinder(116, 76, 8)}
    <ellipse cy="116" rx="33" ry="8" fill={dark} />
    {cylinder(108, 32, 12)}
    {cylinder(190, 34, 6, dark)}
    {cylinder(206, 36, 13)}
    <path
      d="M-16 216 L-25 242 -26 265 -14 267 -12 243 0 228 12 243 14 267 26 265 25 242 16 216Z"
      fill={metal}
    />
    {ring(-16, 264, 10)}
    {ring(25, 264, 10)}
  </g>
);
const spring = (
  <g>
    {Array.from({ length: 7 }, (_, i) => (
      <g key={i} transform={`translate(0 ${i * 19})`}>
        <path
          d="M-39 1C-44 -17 37 -23 39 -10"
          fill="none"
          stroke="#64758a"
          strokeWidth="10"
        />
        {pipe("M-39 0C-42 19 43 12 39 9", 12)}
      </g>
    ))}
  </g>
);
const knuckle = (
  <g stroke={edge}>
    <path
      d="M-48 18Q-28 -27 -59 -75L-44 -99 -25 -98 -5 -44 30 -38 50 -58 65 -52 60 -27 40 -13 45 45 22 75 -12 71 -28 40 -72 48 -84 32Z"
      fill={metal}
    />
    <path
      d="M-38 11Q-16 -24 -48 -86L-28 -94 Q-21 -48 14 -33L48 -38 30 -4 40 41 13 69 -8 68 -30 20 -70 42 -72 29Z"
      fill={face}
    />
    <path d="M-38 -78L-11 -28 -23 -25Z M-21 26L-8 54 18 42Z" fill="#526075" />
    {ring(-34, -91, 16, 1, 1.1)}
    {ring(55, -47, 11)}
    {ring(-69, 34, 12)}
    {ring(29, 60, 11)}
    {ring(6, 5, 49, 0.83, 0.33)}
    {ring(15, 6, 39, 0.8, 0.2)}
  </g>
);
const joint = (
  <g>
    {cylinder(-44, 13, 35)}
    {cylinder(-29, 21, 6)}
    {cylinder(-20, 27, 9, dark)}
    {cylinder(-12, 39, 14, dark)}
    {cylinder(0, 53, 8)}
    {cylinder(8, 38, 19)}
    {cylinder(26, 31, 5, dark)}
  </g>
);
const links = (
  <g>
    {[0, 26].map((x) => (
      <g key={x} transform={`translate(${x} ${x * 0.6})`}>
        {cylinder(0, 9, 83)}
        {ring(2, 0, 12)}
        {ring(4, 83, 12)}
      </g>
    ))}
  </g>
);
const rod = (
  <g>
    {cylinder(0, 10, 157)}
    {cylinder(15, 16, 37)}
    {Array.from({ length: 10 }, (_, i) => (
      <g key={i}>{cylinder(53 + i * 4, 25 - i, 4, dark)}</g>
    ))}
    {cylinder(141, 16, 29)}
    {ring(5, 174, 14, 1)}
  </g>
);
const disc = (
  <g transform="scale(.75 1)">
    <circle cx="-16" r="127" fill={steel} stroke={edge} />
    {Array.from({ length: 42 }, (_, i) => (
      <path
        key={i}
        d="M-16 0H0"
        transform={`rotate(${(i * 180) / 42}) translate(-126 0)`}
        stroke={edge}
        strokeWidth="4"
      />
    ))}
    <circle r="127" fill={face} stroke={light} />
    {[121, 116, 76, 72, 65].map((r) => (
      <circle key={r} r={r} fill="none" stroke="#788595" />
    ))}
    {ring(25, 0, 62, 1, 0.5)}
    {Array.from({ length: 5 }, (_, i) => (
      <circle
        key={i}
        r="7"
        cx="25"
        cy="-44"
        transform={`rotate(${i * 72} 25 0)`}
        fill={edge}
        stroke={light}
      />
    ))}
  </g>
);
const fan = (
  <g>
    <circle r="122" fill="none" stroke="#667589" strokeWidth="10" />
    {Array.from({ length: 9 }, (_, i) => (
      <path
        key={i}
        transform={`rotate(${i * 40})`}
        d="M-9 -21Q-52 -91 -17 -112L29 -110Q7 -79 12 -23Z"
        fill={face}
        stroke={edge}
      />
    ))}
    {ring(5, 0, 32, 1)}
  </g>
);
const radiator = (
  <g transform="skewY(-12)" stroke={edge}>
    <rect width="248" height="229" rx="6" fill={dark} />
    {Array.from({ length: 46 }, (_, i) => (
      <path
        key={i}
        d={`M17 ${i * 4.6 + 10}h215`}
        stroke="#92a2b7"
        strokeWidth="2"
      />
    ))}
    {[3, 54, 103, 152, 201, 236].map((x) => (
      <rect key={x} x={x} width="10" height="230" fill={metal} />
    ))}
    {[0, 219].map((y) => (
      <rect key={y} y={y} width="250" height="12" fill={steel} />
    ))}
    {ring(18, 30, 15)}
    {ring(233, 203, 15)}
  </g>
);
interface Illustration {
  x: number;
  y: number;
  rotation: number;
  leader: number[];
  art: ReactNode;
}
function draw(
  x: number,
  y: number,
  rotation: number,
  leader: number[],
  art: ReactNode,
): Illustration {
  return { x, y, rotation, leader, art };
}
export const drawings: Record<string, Illustration> = {
  "front-shock": draw(316, 42, 12, [383, 38, 354, 38, 301, 92], shock),
  "front-spring": draw(185, 91, 12, [70, 91, 102, 91, 147, 132], spring),
  "front-upper": draw(
    0,
    0,
    0,
    [618, 70, 575, 70, 530, 103],
    <>
      {arm(450, 73, 25)}
      {arm(405, 142, 24, 0.94)}
    </>,
  ),
  "front-knuckle": draw(401, 298, -8, [616, 207, 519, 207, 446, 260], knuckle),
  "front-bearing": draw(
    555,
    309,
    0,
    [643, 277, 622, 277, 584, 307],
    <>
      {ring(-4, 0, 52, 0.73, 0.85)}
      {ring(14, 0, 44, 0.73, 0.6)}
      {ring(21, 0, 32, 0.73, 0.3)}
    </>,
  ),
  "front-joint": draw(505, 420, 14, [615, 428, 560, 428, 523, 416], joint),
  "front-lower": draw(
    0,
    0,
    0,
    [74, 425, 126, 425, 185, 392],
    <>
      {arm(189, 385, 15, 1.15)}
      {arm(224, 458, -2, 1.08)}
    </>,
  ),
  "front-bar": draw(
    0,
    0,
    0,
    [547, 522, 502, 522, 453, 496],
    <>
      {pipe(
        "M123 481L175 509 Q190 518 232 518L396 517Q423 516 436 504L474 477",
        17,
      )}
      {ring(122, 480, 10)}
      {ring(475, 477, 10)}
      {[242, 376].map((x) => (
        <rect
          key={x}
          x={x}
          y="502"
          width="25"
          height="27"
          fill={steel}
          rx="4"
        />
      ))}
    </>,
  ),
  "front-link": draw(93, 201, 12, [42, 174, 69, 174, 92, 205], links),
  "front-rod": draw(106, 346, -93, [47, 326, 71, 326, 112, 345], rod),
  "brakes-disc": draw(277, 292, 10, [153, 142, 198, 142, 245, 196], disc),
  "brakes-caliper": draw(
    533,
    212,
    7,
    [622, 138, 588, 138, 557, 192],
    <g stroke={edge}>
      <path
        d="M-56 -43 Q-7 -91 53 -41L58 57 29 94 -29 87 -42 37 -11 21 -10 -12 -51 6Z"
        fill={metal}
      />
      <path
        d="M-35 -43Q27 -70 46 -20L47 63 18 77 5 54 16 15 1 -21Z"
        fill={face}
      />
      {ring(-28, -26, 20)}
      {ring(9, 63, 16)}
    </g>,
  ),
  "brakes-pads": draw(
    413,
    269,
    0,
    [427, 156, 427, 179, 424, 214],
    <>
      {[0, 42].map((x) => (
        <g key={x} transform={`translate(${x} ${x * 0.5})`}>
          <path
            d="M-18 -54Q23 0 -18 54L6 64 Q54 0 6 -64Z"
            fill={metal}
            stroke={edge}
            strokeWidth="4"
          />
          <path d="M-14 -53Q26 0 -14 53L3 55Q41 0 3 -55Z" fill={dark} />
        </g>
      ))}
    </>,
  ),
  "brakes-carrier": draw(
    103,
    297,
    0,
    [45, 212, 72, 212, 97, 245],
    <>
      {pipe("M52 -68 L-4 -87 Q-42 -12 -18 76 L17 95 51 84", 25)}
      {ring(55, -68, 17)}
      {ring(52, 84, 17)}
    </>,
  ),
  "brakes-hose": draw(
    0,
    0,
    0,
    [461, 40, 412, 40, 361, 72],
    <>
      {pipe("M213 80C296 -24 368 173 510 99", 12)}
      {ring(212, 80, 11)}
      {ring(510, 99, 11)}
    </>,
  ),
  "brakes-sensor": draw(
    0,
    0,
    0,
    [387, 516, 347, 516, 310, 483],
    <>
      {pipe("M130 462 C146 511 269 440 324 497", 8)}
      <rect x="114" y="446" width="37" height="22" fill={metal} />
      {ring(325, 499, 10)}
    </>,
  ),
  "brakes-bolts": draw(
    500,
    399,
    -46,
    [609, 407, 568, 407, 526, 414],
    <>
      {[0, 35, 70].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          {cylinder(0, 12, 65)}
          {cylinder(-6, 27, 14)}
        </g>
      ))}
    </>,
  ),
  "cooling-radiator": draw(86, 176, 0, [64, 91, 115, 91, 164, 162], radiator),
  "cooling-fan": draw(491, 271, -12, [631, 98, 581, 98, 518, 164], fan),
  "cooling-pump": draw(
    208,
    462,
    0,
    [73, 462, 125, 462, 161, 460],
    <>
      {ring(0, 0, 50, 1)}
      {ring(22, 0, 37, 1)}
      {ring(41, 0, 22, 1)}
    </>,
  ),
  "cooling-thermostat": draw(
    372,
    452,
    16,
    [301, 524, 334, 524, 370, 479],
    <>
      {cylinder(-29, 23, 66)}
      {cylinder(-10, 65, 10)}
      {cylinder(3, 36, 34, dark)}
      {cylinder(35, 46, 6)}
    </>,
  ),
  "cooling-tank": draw(
    509,
    464,
    0,
    [623, 478, 584, 478, 551, 464],
    <>
      {cylinder(-38, 99, 71, face)}
      {cylinder(-50, 49, 12, dark)}
      {cylinder(0, 108, 7)}
    </>,
  ),
  "cooling-hoses": draw(
    0,
    0,
    0,
    [252, 36, 310, 36, 335, 64],
    <>
      {pipe("M195 110Q244 69 319 68L432 69Q481 70 495 113", 23)}
      {ring(495, 113, 14)}
      {pipe("M274 106L399 105L432 120", 15)}
    </>,
  ),
};
