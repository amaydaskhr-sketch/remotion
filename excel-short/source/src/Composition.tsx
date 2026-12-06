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
  bg: "#06130d",
  bg2: "#0d2a1c",
  green: "#22c55e",
  green2: "#16a34a",
  lime: "#bef264",
  amber: "#fbbf24",
  cyan: "#38bdf8",
  pink: "#f472b6",
  text: "#f0fdf4",
  dim: "#86a496",
  panel: "#12301f",
  line: "#1f5a3a",
};

const LINES = [
  "क्या आप जानते हैं, एक्सेल सिर्फ़ टेबल नहीं, आपका सबसे ताक़तवर काम का टूल है?",
  "दस लाख से ज़्यादा पंक्तियों का डेटा, सेकंडों में सॉर्ट और फ़िल्टर।",
  "सम और एक्सलुकअप जैसे फ़ॉर्मूले, घंटों का हिसाब मिनटों में कर देते हैं।",
  "एक क्लिक में चार्ट बनाइए, और आंकड़ों को कहानी में बदल दीजिए।",
  "पिवट टेबल से बिक्री, ख़र्च और मुनाफ़े का सारांश तुरंत मिल जाता है।",
  "बजट, इनवॉइस, स्टॉक और सैलरी, सब कुछ एक ही फ़ाइल में संभालिए।",
  "मैक्रो और पावर क्वेरी से, रोज़ का दोहराव वाला काम अपने-आप हो जाता है।",
  "नौकरी हो या अपना बिज़नेस, एक्सेल समय बचाता है और फ़ैसले बेहतर बनाता है।",
  "आज ही सीखना शुरू कीजिए, और ऐसे टिप्स के लिए फ़ॉलो करें।",
];
const AUDIO_SEC = [6.624, 5.016, 5.808, 4.848, 5.448, 5.352, 6.024, 6.384, 4.824];
const LEAD = 6;
const TAIL = 0.33;
const SCENE_FRAMES = AUDIO_SEC.map((s) => Math.round((s + TAIL) * FPS) + LEAD);
export const TOTAL_FRAMES = SCENE_FRAMES.reduce((a, b) => a + b, 0);

const ease = Easing.out(Easing.cubic);
const prog = (f: number, start: number, dur: number) =>
  interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
const T: React.CSSProperties = { fontFamily: FONT, fontWeight: 500 };
const B: React.CSSProperties = { fontFamily: FONT, fontWeight: 700 };
const MONO: React.CSSProperties = { fontFamily: "monospace", fontWeight: 700 };

// ---------- shared pieces ----------
const SheetIcon: React.FC<{ x: number; y: number; s?: number; o?: number }> = ({ x, y, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-130} y={-130} width={260} height={260} rx={46} fill={C.green2} />
    <rect x={-96} y={-96} width={192} height={192} rx={14} fill={C.bg} opacity={0.35} />
    {[-32, 32].map((v) => (
      <g key={v}>
        <line x1={-96} y1={v} x2={96} y2={v} stroke={C.text} strokeWidth={6} opacity={0.9} />
        <line x1={v} y1={-96} x2={v} y2={96} stroke={C.text} strokeWidth={6} opacity={0.9} />
      </g>
    ))}
    <rect x={-96} y={-96} width={192} height={64} rx={10} fill={C.lime} opacity={0.9} />
  </g>
);

const Scene: React.FC<{ index: number; children: (f: number) => React.ReactNode }> = ({ index, children }) => {
  const f = useCurrentFrame();
  const total = SCENE_FRAMES[index];
  const opacity = Math.min(
    interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" }),
    interpolate(f, [total - 8, total], [1, 0], { extrapolateLeft: "clamp" }),
  );
  const cap = prog(f, LEAD, 12);
  return (
    <AbsoluteFill style={{ opacity }}>
      <Audio src={staticFile(`audio/s${index + 1}.mp3`)} />
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        {children(f)}
      </svg>
      <div
        style={{
          ...B, position: "absolute", left: 70, right: 70, top: 1230, height: 330,
          display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
          fontSize: 62, lineHeight: 1.38, color: C.text, textWrap: "balance",
          opacity: cap, transform: `translateY(${(1 - cap) * 24}px)`,
          textShadow: "0 4px 24px rgba(0,0,0,0.7)",
        }}
      >
        {LINES[index]}
      </div>
    </AbsoluteFill>
  );
};

const Chip: React.FC<{ x: number; y: number; w: number; t: string; c: string; o?: number; s?: number }> = ({
  x, y, w, t, c, o = 1, s = 1,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-w / 2} y={-44} width={w} height={88} rx={44} fill={C.panel} stroke={c} strokeWidth={4} />
    <text y={16} textAnchor="middle" fontSize={44} fill={c} style={B}>{t}</text>
  </g>
);

// ---------- scene 1: hook ----------
const S1: React.FC = () => (
  <Scene index={0}>
    {(f) => {
      const a = prog(f, 4, 18);
      return (
        <g>
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 4 }, (_, c) => (
              <rect key={`${r}${c}`} x={90 + c * 240} y={140 + r * 70} width={225} height={58} rx={8}
                fill={C.panel} opacity={0.5 * prog(f, r * 2 + c, 14)} />
            )),
          )}
          <g transform={`translate(0 ${(1 - a) * 40})`} opacity={a}>
            <SheetIcon x={540} y={600} s={1.5} />
            <text x={540} y={1000} textAnchor="middle" fontSize={150} fill={C.text} style={B}>एक्सेल</text>
            <text x={540} y={1100} textAnchor="middle" fontSize={56} fill={C.lime} style={T}>कितना काम का?</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 2: rows sorted ----------
const NAMES = ["अमित", "ज़ोया", "रवि", "सीमा", "नेहा", "कबीर"];
const VALS = [42, 87, 15, 63, 98, 31];
const S2: React.FC = () => (
  <Scene index={1}>
    {(f) => {
      const sorted = prog(f, 50, 40);
      const order = [...VALS.keys()].sort((a, b) => VALS[b] - VALS[a]);
      return (
        <g>
          <text x={540} y={200} textAnchor="middle" fontSize={92} fill={C.lime} style={{ ...MONO }} opacity={prog(f, 2, 14)}>
            10,48,576
          </text>
          <text x={540} y={270} textAnchor="middle" fontSize={44} fill={C.dim} style={T} opacity={prog(f, 8, 14)}>
            पंक्तियाँ एक शीट में
          </text>
          <g opacity={prog(f, 12, 14)}>
            <rect x={110} y={340} width={860} height={90} rx={14} fill={C.green2} />
            <text x={200} y={400} fontSize={44} fill={C.text} style={B}>नाम</text>
            <text x={640} y={400} fontSize={44} fill={C.text} style={B}>अंक ↓</text>
            <g opacity={prog(f, 40, 10)}>
              <rect x={760} y={355} width={190} height={60} rx={30} fill={C.bg} stroke={C.amber} strokeWidth={3} />
              <text x={855} y={398} textAnchor="middle" fontSize={34} fill={C.amber} style={B}>फ़िल्टर</text>
            </g>
          </g>
          {NAMES.map((n, i) => {
            const target = order.indexOf(i);
            const pos = i + (target - i) * sorted;
            const y = 450 + pos * 104;
            const top = target === 0 && sorted > 0.9;
            return (
              <g key={n} opacity={prog(f, 16 + i * 3, 12)}>
                <rect x={110} y={y} width={860} height={92} rx={12} fill={top ? C.green2 : C.panel} opacity={top ? 0.55 : 1} />
                <text x={200} y={y + 62} fontSize={44} fill={C.text} style={T}>{n}</text>
                <rect x={560} y={y + 30} width={VALS[i] * 3.4} height={30} rx={15} fill={C.lime} />
                <text x={560 + VALS[i] * 3.4 + 20} y={y + 60} fontSize={36} fill={C.text} style={MONO}>{VALS[i]}</text>
              </g>
            );
          })}
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 3: formulas ----------
const S3: React.FC = () => (
  <Scene index={2}>
    {(f) => {
      const f1 = "=SUM(B2:B6)";
      const typed1 = Math.floor(prog(f, 8, 36) * f1.length);
      const f2 = "=XLOOKUP(E2,A:A,C:C)";
      const typed2 = Math.floor(prog(f, 90, 44) * f2.length);
      const nums = [1200, 850, 2300, 640, 1710];
      const total = nums.reduce((a, b) => a + b, 0);
      return (
        <g>
          <rect x={80} y={150} width={920} height={96} rx={16} fill={C.panel} stroke={C.green} strokeWidth={4} />
          <text x={125} y={216} fontSize={36} fill={C.lime} style={{ ...B, fontStyle: "italic" }}>fx</text>
          <text x={215} y={216} fontSize={50} fill={C.text} style={MONO}>
            {f < 86 ? f1.slice(0, typed1) : f2.slice(0, typed2)}
            <tspan fill={C.amber}>{Math.floor(f / 8) % 2 ? "|" : " "}</tspan>
          </text>
          {nums.map((n, i) => (
            <g key={i} opacity={prog(f, 4 + i * 4, 12)}>
              <rect x={110} y={300 + i * 96} width={380} height={84} rx={10} fill={C.panel} stroke={f > 44 && f < 90 ? C.lime : C.line} strokeWidth={3} />
              <text x={470} y={358 + i * 96} textAnchor="end" fontSize={46} fill={C.text} style={MONO}>{n}</text>
            </g>
          ))}
          <g opacity={prog(f, 46, 12)} transform={`translate(0 ${(1 - prog(f, 46, 12)) * 20})`}>
            <rect x={560} y={300} width={400} height={110} rx={14} fill={C.green2} />
            <text x={760} y={375} textAnchor="middle" fontSize={62} fill={C.text} style={MONO}>{total}</text>
            <text x={760} y={460} textAnchor="middle" fontSize={40} fill={C.lime} style={T}>कुल योग</text>
          </g>
          <g opacity={prog(f, 110, 16)}>
            <rect x={560} y={560} width={400} height={110} rx={14} fill={C.panel} stroke={C.amber} strokeWidth={4} />
            <text x={760} y={634} textAnchor="middle" fontSize={44} fill={C.amber} style={B}>रवि → 15</text>
            <text x={760} y={720} textAnchor="middle" fontSize={40} fill={C.amber} style={T}>सही मान मिला</text>
          </g>
          <g opacity={prog(f, 120, 20)}>
            <text x={540} y={1010} textAnchor="middle" fontSize={64} fill={C.lime} style={B}>घंटे → मिनट ⏱</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 4: chart ----------
const S4: React.FC = () => (
  <Scene index={3}>
    {(f) => {
      const bars = [0.35, 0.5, 0.42, 0.7, 0.85, 1];
      const labels = ["ज.", "फ़.", "मा.", "अ.", "मई", "जू."];
      const base = 1020;
      return (
        <g>
          <rect x={80} y={160} width={920} height={920} rx={28} fill={C.panel} opacity={prog(f, 0, 12)} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={150} y1={base - i * 220} x2={950} y2={base - i * 220} stroke={C.line} strokeWidth={2} opacity={prog(f, 4, 12)} />
          ))}
          {bars.map((b, i) => {
            const h = b * 660 * prog(f, 14 + i * 7, 22);
            return (
              <g key={i}>
                <rect x={170 + i * 130} y={base - h} width={86} height={h} rx={12} fill={i === 5 ? C.lime : C.green} />
                <text x={213 + i * 130} y={base + 50} textAnchor="middle" fontSize={34} fill={C.dim} style={T} opacity={prog(f, 10 + i * 3, 10)}>
                  {labels[i]}
                </text>
              </g>
            );
          })}
          {(() => {
            const pts = bars.map((b, i) => [213 + i * 130, base - b * 660 - 40] as const);
            const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0]} ${p[1]}`).join(" ");
            return (
              <path d={d} fill="none" stroke={C.amber} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round"
                pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog(f, 50, 50)} />
            );
          })()}
          <g opacity={prog(f, 80, 14)} transform={`translate(0 ${(1 - prog(f, 80, 14)) * 16})`}>
            <rect x={640} y={190} width={310} height={80} rx={40} fill={C.bg} stroke={C.lime} strokeWidth={4} />
            <text x={795} y={246} textAnchor="middle" fontSize={44} fill={C.lime} style={B}>↗ बढ़त</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 5: pivot table ----------
const S5: React.FC = () => (
  <Scene index={4}>
    {(f) => {
      const rows = [
        { t: "बिक्री", v: 0.92, c: C.green },
        { t: "ख़र्च", v: 0.55, c: C.amber },
        { t: "मुनाफ़ा", v: 0.37, c: C.lime },
      ];
      const raw = Array.from({ length: 8 }, (_, i) => i);
      const merge = prog(f, 40, 36);
      return (
        <g>
          {/* raw rows collapse into summary */}
          {raw.map((i) => (
            <rect key={i} x={110} y={160 + i * 50 + (300 - (160 + i * 50)) * merge * 0.6} width={860} height={38} rx={8}
              fill={C.panel} stroke={C.line} strokeWidth={2} opacity={(1 - merge) * prog(f, i * 2, 10)} />
          ))}
          <g opacity={prog(f, 38, 16)} transform={`translate(0 ${(1 - prog(f, 38, 16)) * 30})`}>
            <rect x={110} y={250} width={860} height={90} rx={16} fill={C.green2} />
            <text x={210} y={312} fontSize={46} fill={C.text} style={B}>पिवट सारांश</text>
            {rows.map((r, i) => {
              const y = 370 + i * 190;
              return (
                <g key={r.t}>
                  <rect x={110} y={y} width={860} height={160} rx={16} fill={C.panel} />
                  <text x={150} y={y + 70} fontSize={48} fill={C.text} style={B}>{r.t}</text>
                  <rect x={150} y={y + 96} width={780} height={26} rx={13} fill={C.bg} />
                  <rect x={150} y={y + 96} width={780 * r.v * prog(f, 56 + i * 10, 28)} height={26} rx={13} fill={r.c} />
                </g>
              );
            })}
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 6: everything in one file ----------
const S6: React.FC = () => (
  <Scene index={5}>
    {(f) => {
      const items = [
        { t: "बजट", c: C.green },
        { t: "इनवॉइस", c: C.cyan },
        { t: "स्टॉक", c: C.amber },
        { t: "सैलरी", c: C.pink },
      ];
      return (
        <g>
          <SheetIcon x={540} y={430} s={1.3} o={prog(f, 2, 14)} />
          {items.map((it, i) => {
            const a = prog(f, 22 + i * 16, 16);
            const px = [200, 880, 200, 880][i];
            const py = [250, 250, 760, 760][i];
            const x = 540 + (px - 540) * a;
            const y = 430 + (py - 430) * a;
            return (
              <g key={it.t}>
                <line x1={540} y1={430} x2={x} y2={y} stroke={it.c} strokeWidth={4} strokeDasharray="6 12" opacity={a * 0.6} />
                <Chip x={x} y={y} w={it.t.length * 36 + 90} t={it.t} c={it.c} o={a} s={0.6 + 0.4 * a} />
              </g>
            );
          })}
          <g opacity={prog(f, 92, 18)}>
            <rect x={240} y={940} width={600} height={90} rx={45} fill={C.bg} stroke={C.lime} strokeWidth={4} />
            <text x={540} y={1002} textAnchor="middle" fontSize={44} fill={C.lime} style={B}>एक ही फ़ाइल</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 7: automation ----------
const S7: React.FC = () => (
  <Scene index={6}>
    {(f) => {
      const gearPts = Array.from({ length: 8 }, (_, i) => i);
      const rot = f * 3;
      return (
        <g>
          <g transform={`translate(540 360) rotate(${rot})`}>
            {gearPts.map((i) => (
              <rect key={i} x={-26} y={-190} width={52} height={64} rx={10} fill={C.green} transform={`rotate(${i * 45})`} />
            ))}
            <circle r={150} fill={C.green2} />
            <circle r={70} fill={C.bg} />
          </g>
          <g transform="translate(700 560) rotate(0)">
            <g transform={`rotate(${-rot * 1.5})`}>
              {gearPts.slice(0, 6).map((i) => (
                <rect key={i} x={-14} y={-92} width={28} height={36} rx={6} fill={C.amber} transform={`rotate(${i * 60})`} />
              ))}
              <circle r={70} fill="#b45309" />
              <circle r={32} fill={C.bg} />
            </g>
          </g>
          {Array.from({ length: 5 }, (_, i) => {
            const y = 680 + i * 98;
            const done = prog(f, 20 + i * 18, 12);
            return (
              <g key={i} opacity={prog(f, 10 + i * 4, 10)}>
                <rect x={160} y={y} width={760} height={78} rx={14} fill={C.panel} stroke={C.line} strokeWidth={3} />
                <rect x={190} y={y + 28} width={380 * (0.6 + (i % 3) * 0.12)} height={22} rx={11} fill={C.line} />
                <g opacity={done} transform={`translate(${860} ${y + 39}) scale(${0.5 + 0.5 * done})`}>
                  <circle r={28} fill={C.green} />
                  <path d="M -13 1 L -4 11 L 14 -9" stroke={C.bg} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
            );
          })}
          <text x={540} y={1190} textAnchor="middle" fontSize={44} fill={C.lime} style={B} opacity={prog(f, 96, 14)}>
            अपने-आप ⚙
          </text>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 8: time saved ----------
const S8: React.FC = () => (
  <Scene index={7}>
    {(f) => {
      const a = prog(f, 4, 14);
      const hand = prog(f, 10, 70) * 360 * 3;
      const done = prog(f, 84, 16);
      return (
        <g>
          <g transform={`translate(540 520)`} opacity={a}>
            <circle r={260} fill={C.panel} stroke={C.green} strokeWidth={10} />
            {Array.from({ length: 12 }, (_, i) => (
              <line key={i} x1={0} y1={-230} x2={0} y2={-205} stroke={C.dim} strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 30})`} />
            ))}
            <line x1={0} y1={0} x2={0} y2={-190} stroke={C.lime} strokeWidth={12} strokeLinecap="round" transform={`rotate(${hand})`} />
            <line x1={0} y1={0} x2={0} y2={-120} stroke={C.text} strokeWidth={14} strokeLinecap="round" transform={`rotate(${hand / 12})`} />
            <circle r={18} fill={C.amber} />
          </g>
          <g opacity={done} transform={`translate(540 ${960 + (1 - done) * 20})`}>
            <rect x={-300} y={-60} width={600} height={120} rx={60} fill={C.green2} />
            <text y={22} textAnchor="middle" fontSize={56} fill={C.text} style={B}>✓ समय बचा</text>
          </g>
          <g opacity={prog(f, 112, 14)}>
            <text x={540} y={1130} textAnchor="middle" fontSize={44} fill={C.amber} style={T}>बेहतर फ़ैसले</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

// ---------- scene 9: CTA ----------
const S9: React.FC = () => (
  <Scene index={8}>
    {(f) => {
      const a = prog(f, 2, 18);
      const pulse = 1 + Math.sin(f / 5) * 0.03;
      return (
        <g>
          <g transform={`translate(0 ${(1 - a) * 40})`} opacity={a}>
            <SheetIcon x={540} y={560} s={1.5 * pulse} />
            <text x={540} y={920} textAnchor="middle" fontSize={110} fill={C.text} style={B}>आज ही सीखिए</text>
          </g>
          <g opacity={prog(f, 36, 16)} transform={`translate(540 1060) scale(${0.9 + 0.1 * prog(f, 36, 16)})`}>
            <rect x={-250} y={-58} width={500} height={116} rx={58} fill={C.lime} />
            <text y={22} textAnchor="middle" fontSize={56} fill={C.bg} style={B}>फ़ॉलो करें ＋</text>
          </g>
        </g>
      );
    }}
  </Scene>
);

const SCENES = [S1, S2, S3, S4, S5, S6, S7, S8, S9];

export const ExcelShort: React.FC = () => {
  const f = useCurrentFrame();
  let from = 0;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, ${C.bg2}, ${C.bg} 75%)` }}>
      {SCENES.map((S, i) => {
        const el = (
          <Sequence key={i} name={`Scene ${i + 1}`} from={from} durationInFrames={SCENE_FRAMES[i]}>
            <S />
          </Sequence>
        );
        from += SCENE_FRAMES[i];
        return el;
      })}
      <div style={{ position: "absolute", left: 90, right: 90, top: 1640, height: 8, borderRadius: 4, background: "rgba(134,164,150,0.25)" }}>
        <div style={{ width: `${(f / TOTAL_FRAMES) * 100}%`, height: "100%", borderRadius: 4, background: `linear-gradient(90deg, ${C.green}, ${C.lime})` }} />
      </div>
    </AbsoluteFill>
  );
};
