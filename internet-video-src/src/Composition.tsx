import React from "react";
import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { Audio } from "@remotion/media";
import { loadFont } from "@remotion/fonts";

export const FPS = 30;
const FONT = "HindHI";
loadFont({ family: FONT, url: staticFile("fonts/Hind-Medium.ttf"), weight: "500" });
loadFont({ family: FONT, url: staticFile("fonts/Hind-Bold.ttf"), weight: "700" });

const C = {
  bg: "#070b1a",
  bg2: "#0f1a3a",
  cyan: "#22d3ee",
  amber: "#fbbf24",
  pink: "#f472b6",
  green: "#4ade80",
  text: "#f1f5f9",
  dim: "#94a3b8",
  panel: "#16213f",
};

// Narration lines and measured audio length (seconds) of each clip.
const LINES = [
  "क्या आपने कभी सोचा है, इंटरनेट असल में कैसे काम करता है?",
  "जब आप कोई वेबसाइट खोलते हैं, आपका फ़ोन एक अनुरोध भेजता है।",
  "डीएनएस नाम को आईपी पते में बदलता है, बिल्कुल फ़ोन की डायरी की तरह।",
  "डेटा छोटे पैकेट में टूटकर राउटरों और समुद्र के नीचे बिछी केबलों से गुज़रता है।",
  "सर्वर पैकेट लौटाता है, और आपकी स्क्रीन पर पेज जुड़ जाता है।",
  "यही है इंटरनेट: दुनिया भर के कंप्यूटरों की आपसी बातचीत।",
];
const AUDIO_SEC = [6.048, 6.888, 6.432, 7.512, 6.432, 5.52];
const LEAD = 8; // frames before narration starts
const TAIL = 0.7; // seconds after narration ends
const SCENE_FRAMES = AUDIO_SEC.map((s) => Math.round((s + TAIL) * FPS) + LEAD);
export const TOTAL_FRAMES = SCENE_FRAMES.reduce((a, b) => a + b, 0);

// ---------- helpers ----------
const ease = Easing.out(Easing.cubic);
const prog = (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

type Pt = readonly [number, number];
const pointOn = (pts: readonly Pt[], t: number): Pt => {
  const lens: number[] = [];
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    lens.push(l);
    total += l;
  }
  let d = Math.min(Math.max(t, 0), 1) * total;
  for (let i = 0; i < lens.length; i++) {
    if (d <= lens[i] || i === lens.length - 1) {
      const k = lens[i] === 0 ? 0 : Math.min(d / lens[i], 1);
      return [
        pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k,
        pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k,
      ];
    }
    d -= lens[i];
  }
  return pts[pts.length - 1];
};
const polyline = (pts: readonly Pt[]) => pts.map((p) => p.join(",")).join(" ");
const polyLength = (pts: readonly Pt[]) =>
  pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);

const T: React.CSSProperties = { fontFamily: FONT, fontWeight: 500 };

// ---------- icons (SVG, centred on x,y) ----------
const Phone: React.FC<{ x: number; y: number; scale?: number; glow?: boolean }> = ({
  x, y, scale = 1, glow,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    {glow && <circle r={150} fill={C.cyan} opacity={0.08} />}
    <rect x={-60} y={-110} width={120} height={220} rx={22} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
    <rect x={-48} y={-90} width={96} height={170} rx={8} fill={C.bg} />
    <rect x={-20} y={-103} width={40} height={6} rx={3} fill={C.cyan} opacity={0.6} />
    <circle cy={95} r={6} fill={C.cyan} opacity={0.6} />
  </g>
);
const Server: React.FC<{ x: number; y: number; scale?: number; label?: string; o?: number }> = ({
  x, y, scale = 1, label, o = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={o}>
    {[-80, 0, 80].map((dy, i) => (
      <g key={i}>
        <rect x={-95} y={dy - 33} width={190} height={66} rx={12} fill={C.panel} stroke={C.amber} strokeWidth={4} />
        <circle cx={-62} cy={dy} r={7} fill={C.green} />
        <circle cx={-38} cy={dy} r={7} fill={C.amber} />
        <rect x={10} y={dy - 6} width={65} height={12} rx={6} fill={C.amber} opacity={0.35} />
      </g>
    ))}
    {label && (
      <text y={175} textAnchor="middle" fontSize={40} fill={C.text} style={T}>{label}</text>
    )}
  </g>
);
const Router: React.FC<{ x: number; y: number; o?: number }> = ({ x, y, o = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={o}>
    <line x1={-28} y1={-18} x2={-40} y2={-62} stroke={C.pink} strokeWidth={5} strokeLinecap="round" />
    <line x1={28} y1={-18} x2={40} y2={-62} stroke={C.pink} strokeWidth={5} strokeLinecap="round" />
    <rect x={-62} y={-20} width={124} height={44} rx={12} fill={C.panel} stroke={C.pink} strokeWidth={4} />
    <circle cx={-34} cy={2} r={5} fill={C.green} />
    <circle cx={-16} cy={2} r={5} fill={C.amber} />
  </g>
);
const Packet: React.FC<{ x: number; y: number; color?: string; s?: number; o?: number }> = ({
  x, y, color = C.cyan, s = 1, o = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-17} y={-17} width={34} height={34} rx={8} fill={color} />
    <rect x={-9} y={-3} width={18} height={6} rx={3} fill={C.bg} opacity={0.55} />
  </g>
);
const Label: React.FC<{ x: number; y: number; t: string; color?: string; size?: number; o?: number }> = ({
  x, y, t, color = C.text, size = 40, o = 1,
}) => (
  <text x={x} y={y} textAnchor="middle" fontSize={size} fill={color} opacity={o} style={{ ...T, fontWeight: 700 }}>
    {t}
  </text>
);

// ---------- scene shell ----------
const Scene: React.FC<{
  index: number;
  children: (f: number) => React.ReactNode;
}> = ({ index, children }) => {
  const f = useCurrentFrame();
  const total = SCENE_FRAMES[index];
  const fadeIn = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(f, [total - 10, total], [1, 0], { extrapolateLeft: "clamp" });
  const opacity = Math.min(fadeIn, fadeOut);
  const cap = prog(f, LEAD, 14);
  const drift = interpolate(f, [0, total], [0, -40]);
  return (
    <AbsoluteFill style={{ opacity }}>
      <Audio src={staticFile(`audio/s${index + 1}.mp3`)} />
      <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(0 ${drift * 0.15})`}>{children(f)}</g>
      </svg>
      {/* step chip */}
      <div
        style={{
          ...T, position: "absolute", left: 120, top: 70, fontSize: 34, color: C.cyan,
          letterSpacing: 1, opacity: prog(f, 0, 12),
        }}
      >
        {index === 0 ? "इंटरनेट की कहानी" : index === 5 ? "निष्कर्ष" : `चरण ${index} / 4`}
      </div>
      {/* caption */}
      <div
        style={{
          ...T, position: "absolute", left: 90, right: 90, bottom: 118, textAlign: "center",
          fontSize: 54, lineHeight: 1.35, color: C.text, fontWeight: 700,
          opacity: cap, transform: `translateY(${(1 - cap) * 24}px)`,
          textShadow: "0 4px 24px rgba(0,0,0,0.6)",
        }}
      >
        {LINES[index]}
      </div>
    </AbsoluteFill>
  );
};

// ---------- shared decorative network ----------
const NET: Pt[] = [
  [960, 330], [760, 250], [1160, 250], [620, 400], [1300, 400], [800, 520],
  [1120, 520], [960, 180], [520, 260], [1400, 260], [460, 480], [1460, 480],
];
const EDGES: [number, number][] = [
  [0, 1], [0, 2], [1, 3], [2, 4], [0, 5], [0, 6], [5, 3], [6, 4], [7, 1],
  [7, 2], [8, 1], [9, 2], [8, 10], [9, 11], [3, 10], [4, 11], [5, 6],
];
const Network: React.FC<{ f: number; start?: number; pulse?: boolean }> = ({ f, start = 0, pulse }) => (
  <g>
    {EDGES.map(([a, b], i) => {
      const p = prog(f, start + i * 3, 18);
      const A = NET[a], B = NET[b];
      return (
        <line key={i} x1={A[0]} y1={A[1]} x2={A[0] + (B[0] - A[0]) * p} y2={A[1] + (B[1] - A[1]) * p}
          stroke={C.cyan} strokeOpacity={0.45} strokeWidth={3} />
      );
    })}
    {pulse &&
      EDGES.map(([a, b], i) => {
        const t = (((f - start) / 50 + i * 0.37) % 1 + 1) % 1;
        const A = NET[a], B = NET[b];
        return <circle key={i} cx={A[0] + (B[0] - A[0]) * t} cy={A[1] + (B[1] - A[1]) * t} r={7} fill={C.amber} />;
      })}
    {NET.map((n, i) => {
      const s = prog(f, start + i * 3, 14);
      return (
        <g key={i} transform={`translate(${n[0]} ${n[1]}) scale(${s})`}>
          <circle r={26} fill={C.panel} stroke={i % 3 === 0 ? C.amber : C.cyan} strokeWidth={4} />
          <circle r={9} fill={i % 3 === 0 ? C.amber : C.cyan} />
        </g>
      );
    })}
  </g>
);

// ---------- scene 1: the question ----------
const Scene1: React.FC = () => (
  <Scene index={0}>
    {(f) => (
      <g>
        <Network f={f} start={6} pulse />
        <g opacity={prog(f, 16, 20)} transform={`translate(0 ${(1 - prog(f, 16, 20)) * 30})`}>
          <text x={960} y={690} textAnchor="middle" fontSize={150} fill={C.text} style={{ ...T, fontWeight: 700 }}>
            इंटरनेट
          </text>
          <text x={960} y={760} textAnchor="middle" fontSize={44} fill={C.amber} style={T}>
            कैसे काम करता है?
          </text>
        </g>
      </g>
    )}
  </Scene>
);

// ---------- scene 2: request ----------
const Scene2: React.FC = () => (
  <Scene index={1}>
    {(f) => {
      const PH: Pt = [340, 420], SV: Pt = [1580, 420];
      const url = "example.com";
      const typed = Math.floor(prog(f, 14, 40) * url.length);
      const t = prog(f, 60, 70);
      const x = PH[0] + 100 + (SV[0] - PH[0] - 200) * t;
      const y = PH[1] - 10 - Math.sin(t * Math.PI) * 140;
      return (
        <g>
          <Phone x={PH[0]} y={PH[1]} scale={1.5} glow />
          <g transform={`translate(${PH[0]} ${PH[1] - 20})`}>
            <rect x={-62} y={-92} width={124} height={34} rx={17} fill={C.panel} stroke={C.cyan} strokeWidth={2} />
            <text x={0} y={-68} textAnchor="middle" fontSize={20} fill={C.cyan} style={{ ...T, fontFamily: "monospace" }}>
              {url.slice(0, typed)}
            </text>
          </g>
          <Server x={SV[0]} y={SV[1]} scale={1.2} label="वेबसाइट सर्वर" o={prog(f, 6, 16)} />
          <path
            d={`M ${PH[0] + 100} ${PH[1] - 10} Q ${(PH[0] + SV[0]) / 2} ${PH[1] - 290} ${SV[0] - 100} ${PH[1] - 10}`}
            stroke={C.cyan} strokeWidth={3} strokeDasharray="4 14" fill="none" strokeLinecap="round"
            opacity={prog(f, 54, 14) * 0.7}
          />
          {f >= 60 && f <= 135 && <Packet x={x} y={y} s={1.6} />}
          <Label x={PH[0]} y={PH[1] + 230} t="आपका फ़ोन" o={prog(f, 6, 16)} />
          <Label x={960} y={PH[1] - 230 + 0} t="अनुरोध" color={C.cyan} size={54} o={prog(f, 70, 16)} />
          {f > 130 && (
            <g opacity={prog(f, 130, 10)}>
              <circle cx={SV[0]} cy={SV[1]} r={prog(f, 130, 30) * 170} fill="none" stroke={C.amber} strokeWidth={4} opacity={1 - prog(f, 130, 30)} />
            </g>
          )}
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 3: DNS ----------
const ROWS: [string, string][] = [
  ["wikipedia.org", "208.80.154.224"],
  ["example.com", "93.184.216.34"],
  ["openai.com", "104.18.33.45"],
];
const Scene3: React.FC = () => (
  <Scene index={2}>
    {(f) => {
      const hi = prog(f, 70, 14);
      return (
        <g>
          <g opacity={prog(f, 6, 14)}>
            <rect x={150} y={330} width={420} height={110} rx={55} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
            <text x={360} y={402} textAnchor="middle" fontSize={50} fill={C.text} style={{ ...T, fontFamily: "monospace" }}>
              example.com
            </text>
            <Label x={360} y={500} t="नाम" color={C.cyan} size={40} />
          </g>
          <path d="M 590 385 L 690 385" stroke={C.cyan} strokeWidth={6} strokeLinecap="round" opacity={prog(f, 24, 10)} />
          <path d="M 670 360 L 700 385 L 670 410" stroke={C.cyan} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={prog(f, 28, 10)} />
          {/* phone-book card */}
          <g transform={`translate(0 ${(1 - prog(f, 30, 18)) * 30})`} opacity={prog(f, 30, 18)}>
            <rect x={720} y={230} width={560} height={430} rx={26} fill={C.panel} stroke={C.amber} strokeWidth={4} />
            <rect x={720} y={230} width={560} height={78} rx={26} fill={C.amber} />
            <text x={1000} y={285} textAnchor="middle" fontSize={44} fill={C.bg} style={{ ...T, fontWeight: 700 }}>
              DNS डायरी
            </text>
            {ROWS.map(([n, ip], i) => {
              const y = 360 + i * 105;
              const on = i === 1;
              return (
                <g key={n}>
                  {on && <rect x={738} y={y - 48} width={524} height={88} rx={14} fill={C.cyan} opacity={0.18 * hi} />}
                  <text x={760} y={y - 6} fontSize={32} fill={on ? C.text : C.dim} style={{ ...T, fontFamily: "monospace" }}>{n}</text>
                  <text x={760} y={y + 26} fontSize={26} fill={on ? C.amber : C.dim} style={{ ...T, fontFamily: "monospace" }}>{ip}</text>
                </g>
              );
            })}
          </g>
          <path d="M 1300 445 L 1400 445" stroke={C.amber} strokeWidth={6} strokeLinecap="round" opacity={prog(f, 84, 10)} />
          <path d="M 1380 420 L 1410 445 L 1380 470" stroke={C.amber} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={prog(f, 88, 10)} />
          <g opacity={prog(f, 92, 16)} transform={`translate(0 ${(1 - prog(f, 92, 16)) * 20})`}>
            <rect x={1430} y={375} width={380} height={110} rx={55} fill={C.panel} stroke={C.amber} strokeWidth={4} />
            <text x={1620} y={445} textAnchor="middle" fontSize={44} fill={C.amber} style={{ ...T, fontFamily: "monospace", fontWeight: 700 }}>
              93.184.216.34
            </text>
            <Label x={1620} y={545} t="आईपी पता" color={C.amber} size={40} />
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 4: packets across routers and undersea cable ----------
const ROUTE: Pt[] = [
  [330, 330], [620, 250], [900, 470], [980, 640], [1300, 640], [1380, 470], [1560, 250], [1700, 330],
];
const Scene4: React.FC = () => (
  <Scene index={3}>
    {(f) => {
      const draw = prog(f, 6, 30);
      const len = polyLength(ROUTE);
      const N = 6;
      return (
        <g>
          {/* ocean */}
          <rect x={0} y={520} width={1920} height={330} fill="#0b2a55" opacity={0.7 * prog(f, 0, 20)} />
          <path
            d={`M 0 520 ${Array.from({ length: 16 }, (_, i) => `Q ${60 + i * 120} ${500 + (i % 2) * -0 + (i % 2 ? 18 : -18)} ${120 + i * 120} 520`).join(" ")}`}
            stroke={C.cyan} strokeWidth={3} fill="none" opacity={0.5 * prog(f, 0, 20)}
          />
          <text x={1140} y={780} textAnchor="middle" fontSize={40} fill={C.cyan} opacity={prog(f, 70, 18)} style={T}>
            समुद्र के नीचे केबल
          </text>
          {/* cable / route */}
          <polyline points={polyline(ROUTE)} fill="none" stroke={C.cyan} strokeOpacity={0.35} strokeWidth={8}
            strokeLinejoin="round" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
          <Phone x={ROUTE[0][0]} y={ROUTE[0][1]} scale={0.8} />
          <Server x={ROUTE[7][0]} y={ROUTE[7][1]} scale={0.7} />
          <Router x={ROUTE[1][0]} y={ROUTE[1][1]} o={prog(f, 14, 14)} />
          <Router x={ROUTE[6][0]} y={ROUTE[6][1]} o={prog(f, 22, 14)} />
          <Label x={ROUTE[1][0]} y={ROUTE[1][1] + 70} t="राउटर" color={C.pink} size={36} o={prog(f, 30, 14)} />
          <Label x={ROUTE[6][0]} y={ROUTE[6][1] + 70} t="राउटर" color={C.pink} size={36} o={prog(f, 34, 14)} />
          {/* one big block splits into packets */}
          {f < 40 && <Packet x={ROUTE[0][0] + 110} y={ROUTE[0][1]} s={2.2 * (1 - prog(f, 30, 10))} color={C.amber} />}
          {Array.from({ length: N }, (_, i) => {
            const start = 38 + i * 9;
            const t = ((f - start) / 120);
            if (t < 0 || t > 1) return null;
            const [px, py] = pointOn(ROUTE, t);
            return <Packet key={i} x={px} y={py} s={1.1} color={i % 2 ? C.amber : C.cyan} o={Math.min(1, t * 12)} />;
          })}
          <Label x={ROUTE[0][0] + 120} y={ROUTE[0][1] + 110} t="पैकेट" color={C.amber} size={44} o={prog(f, 44, 14)} />
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 5: reply, page assembles ----------
const Scene5: React.FC = () => (
  <Scene index={4}>
    {(f) => {
      const SV: Pt = [1560, 400];
      const BLOCKS = [
        { x: 330, y: 250, w: 640, h: 56, c: C.cyan },
        { x: 330, y: 330, w: 300, h: 190, c: C.pink },
        { x: 650, y: 330, w: 320, h: 28, c: C.dim },
        { x: 650, y: 380, w: 320, h: 28, c: C.dim },
        { x: 650, y: 430, w: 240, h: 28, c: C.dim },
        { x: 330, y: 550, w: 640, h: 28, c: C.amber },
        { x: 330, y: 600, w: 460, h: 28, c: C.dim },
      ];
      return (
        <g>
          {/* browser window */}
          <g opacity={prog(f, 4, 14)}>
            <rect x={290} y={160} width={720} height={540} rx={22} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
            <rect x={290} y={160} width={720} height={62} rx={22} fill={C.bg2} />
            {[0, 1, 2].map((i) => <circle key={i} cx={330 + i * 30} cy={191} r={8} fill={[C.pink, C.amber, C.green][i]} />)}
          </g>
          <Server x={SV[0]} y={SV[1]} scale={1.2} label="सर्वर" o={prog(f, 4, 14)} />
          {BLOCKS.map((b, i) => {
            const flight = 40;
            const start = 20 + i * 14;
            const t = prog(f, start, flight);
            const arrived = f >= start + flight;
            const bx = SV[0] - 130 + (b.x + b.w / 2 - (SV[0] - 130)) * t;
            const by = SV[1] - 10 + (b.y + b.h / 2 - (SV[1] - 10)) * t - Math.sin(t * Math.PI) * 120;
            return (
              <g key={i}>
                {f >= start && !arrived && <Packet x={bx} y={by} color={b.c} s={1.1} />}
                <rect x={b.x} y={b.y} width={b.w} height={b.h} rx={Math.min(14, b.h / 2)} fill={b.c}
                  opacity={arrived ? 0.9 * prog(f, start + flight, 8) : 0} />
              </g>
            );
          })}
          <Label x={650} y={770} t="आपकी स्क्रीन" color={C.cyan} size={40} o={prog(f, 10, 14)} />
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 6: conclusion ----------
const Scene6: React.FC = () => (
  <Scene index={5}>
    {(f) => (
      <g>
        <Network f={f} start={0} pulse />
        <g opacity={prog(f, 18, 20)} transform={`translate(0 ${(1 - prog(f, 18, 20)) * 24})`}>
          <text x={960} y={690} textAnchor="middle" fontSize={96} fill={C.text} style={{ ...T, fontWeight: 700 }}>
            इंटरनेट = कंप्यूटरों की बातचीत
          </text>
        </g>
      </g>
    )}
  </Scene>
);

// ---------- root ----------
const SCENES = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6];

export const HowInternetWorks: React.FC = () => {
  const f = useCurrentFrame();
  let from = 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${C.bg2}, ${C.bg} 70%)` }}>
      {SCENES.map((S, i) => {
        const el = (
          <Sequence key={i} name={`Scene ${i + 1}`} from={from} durationInFrames={SCENE_FRAMES[i]}>
            <S />
          </Sequence>
        );
        from += SCENE_FRAMES[i];
        return el;
      })}
      <div
        style={{
          position: "absolute", left: 120, right: 120, bottom: 54, height: 6, borderRadius: 3,
          background: "rgba(148,163,184,0.2)",
        }}
      >
        <div
          style={{
            width: `${(f / TOTAL_FRAMES) * 100}%`, height: "100%", borderRadius: 3,
            background: `linear-gradient(90deg, ${C.cyan}, ${C.amber})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
