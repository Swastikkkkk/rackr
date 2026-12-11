import React from "react";
import { AbsoluteFill, Composition, Easing, Img, interpolate, random, Sequence, staticFile, useCurrentFrame } from "remotion";
import { AIRPORTS } from "./airports";

// Instagram-safe 9:16 layout: top 230 empty, product 230-1310, captions 1310-1450, decoration 1450-1920
const W = 1080, H = 1920, FPS = 60;
const TOP = 230, PROD_H = 1080, CAP_Y = 1310, CAP_H = 140;
const S = (s: number) => Math.round(s * FPS);
const FONT = 'Inter, -apple-system, "SF Pro Display", system-ui, sans-serif';
const N = (n: number) => "₹" + n.toLocaleString("en-IN");
const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = (f: number, a: number, b: number, from: number, to: number) => interpolate(f, [a, b], [from, to], { ...clamp, easing: ease });

// scene timing (seconds)
const SCENES = [
  { from: 0, dur: 4.2, cap: "finding the cheapest flight usually means searching one city at a time" },
  { from: 4.2, dur: 4.3, cap: "or you just ask rackr, in plain words" },
  { from: 8.5, dur: 4.5, cap: "it shows how it read you before it searches" },
  { from: 13, dur: 5, cap: "then it checks all 119 airports in india" },
  { from: 18, dur: 5.2, cap: "the cheapest was purnia, a small airport in bihar" },
  { from: 23.2, dur: 4.6, cap: "and every city in china, ranked by price" },
  { from: 27.8, dur: 3.7, cap: "rackr. free for edge and chrome" },
];
export const TOTAL = S(31.5);

const Stars: React.FC<{ count: number; h: number; seed: string; drift?: number }> = ({ count, h, seed, drift = 0.15 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const x = random(seed + "x" + i) * W, y0 = random(seed + "y" + i) * h, r = 1 + random(seed + "r" + i) * 1.8;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(f / (40 + random(seed + "t" + i) * 60) + i));
        const y = (y0 + f * drift * (0.3 + random(seed + "s" + i))) % h;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: r, height: r, borderRadius: r, background: "#fff", opacity: tw * 0.7 }} />;
      })}
    </>
  );
};

// a card that slides up and fades in at `at` frames
const In: React.FC<{ at: number; children: React.ReactNode; dy?: number; style?: React.CSSProperties }> = ({ at, children, dy = 40, style }) => {
  const f = useCurrentFrame();
  return <div style={{ opacity: io(f, at, at + 24, 0, 1), translate: `0px ${io(f, at, at + 30, dy, 0)}px`, ...style }}>{children}</div>;
};

const Panel: React.FC<{ children: React.ReactNode; title?: string; sub?: string }> = ({ children, title = "Rackr", sub }) => (
  <div style={{ width: 860, background: "#f5f5f7", color: "#1d1d1f", borderRadius: 48, padding: 44, boxShadow: "0 60px 140px -30px rgba(0,0,0,.9)" }}>
    <div style={{ fontSize: 54, fontWeight: 700, letterSpacing: -1.5 }}>{title}</div>
    {sub && <div style={{ fontSize: 26, color: "#86868b", marginTop: 4 }}>{sub}</div>}
    {children}
  </div>
);

const AskBox: React.FC<{ text: string; cursor?: boolean }> = ({ text, cursor }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ marginTop: 26, display: "flex", alignItems: "center", gap: 16, background: "#fff", border: "2px solid #e3e3e8", borderRadius: 30, padding: 12 }}>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: "#f0f0f3", display: "grid", placeItems: "center" }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1d1d1f" strokeWidth="2" strokeLinecap="round"><rect x="9" y="2" width="6" height="12" rx="3" /><path d="M5 10a7 7 0 0 0 14 0M12 17v5" /></svg>
      </div>
      <div style={{ flex: 1, fontSize: 36 }}>{text}<span style={{ opacity: cursor && Math.floor(f / 18) % 2 === 0 ? 1 : 0 }}>|</span></div>
      <div style={{ width: 64, height: 64, borderRadius: 20, background: "#1d1d1f", display: "grid", placeItems: "center" }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
      </div>
    </div>
  );
};

// 1. searching by hand
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const tabs: [string, number][] = [["Delhi → Shanghai", 17558], ["Delhi → Guangzhou", 15726], ["Chennai → Hong Kong", 14174], ["Kolkata → Shanghai", 13437], ["Mumbai → Beijing", 0], ["Bengaluru → Shenzhen", 0]];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 4, color: "#86868b", textTransform: "uppercase", opacity: io(f, 0, 20, 0, 1), marginBottom: 40 }}>Cheapest flight to China?</div>
      <div style={{ position: "relative", width: 860, height: 720 }}>
        {tabs.map(([r, p], i) => {
          const at = 12 + i * 26;
          return (
            <div key={r} style={{ position: "absolute", left: 0, right: 0, top: i * 104, opacity: io(f, at, at + 16, 0, 1), translate: `${io(f, at, at + 22, 120, 0)}px 0px`, rotate: `${io(f, at, at + 22, 3, 0)}deg` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "26px 34px", borderRadius: 28, background: "rgba(255,255,255,.05)", border: "2px solid rgba(255,255,255,.1)", fontSize: 38, color: "#f5f5f7" }}>
                <span style={{ fontWeight: 600 }}>{r}</span>
                <span style={{ color: p ? "#f5f5f7" : "#6e6e73", fontWeight: 600 }}>{p ? N(p) : "loading…"}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 34, color: "#6e6e73", opacity: io(f, 170, 195, 0, 1) }}>…and 113 more airports to try</div>
    </AbsoluteFill>
  );
};

// 2. ask
const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const q = "india to china";
  const n = Math.floor(interpolate(f, [34, 34 + q.length * 6], [0, q.length], clamp));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ scale: io(f, 0, 30, 0.9, 1), opacity: io(f, 0, 20, 0, 1) }}>
        <Panel sub="Ask any website, by text or voice">
          <AskBox text={q.slice(0, n)} cursor={n < q.length || f < 170} />
          <div style={{ marginTop: 30, display: "flex", gap: 12, flexWrap: "wrap", opacity: io(f, 150, 175, 0, 1) }}>
            {["delhi se goa sabse sasta", "chaina from noida", "weekend trip to goa"].map((x) => (
              <span key={x} style={{ fontSize: 24, padding: "10px 18px", borderRadius: 999, background: "#e8e8ed", color: "#3a3a3c" }}>{x}</span>
            ))}
          </div>
        </Panel>
      </div>
    </AbsoluteFill>
  );
};

// 3. understood vs assumed
const Explain: React.FC = () => {
  const rows: [string, string][] = [["From", "India: all 119 airports"], ["To", "China: every city with fares"]];
  const as: [string, string][] = [["When", "any day, next 12 months"], ["Trip", "one-way"], ["People", "1 adult"]];
  const Row = ({ k, v, at }: { k: string; v: string; at: number }) => (
    <In at={at} dy={20}><div style={{ display: "grid", gridTemplateColumns: "170px 1fr", fontSize: 34, padding: "12px 0" }}><span style={{ color: "#86868b" }}>{k}</span><b style={{ fontWeight: 600 }}>{v}</b></div></In>
  );
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Panel sub="Before searching">
        <div style={{ marginTop: 30, background: "#fff", borderRadius: 30, border: "2px solid #e3e3e8", padding: "26px 34px" }}>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: "#86868b" }}>UNDERSTOOD</div>
          {rows.map(([k, v], i) => <Row key={k} k={k} v={v} at={14 + i * 18} />)}
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: 2, color: "#b25000", marginTop: 16 }}>NOT SAID, SO RACKR WILL USE</div>
          {as.map(([k, v], i) => <Row key={k} k={k} v={v} at={70 + i * 18} />)}
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

// 4. every airport
const Sweep: React.FC = () => {
  const f = useCurrentFrame();
  const done = Math.floor(interpolate(f, [20, S(4.2)], [0, AIRPORTS.length], { ...clamp, easing: Easing.inOut(Easing.quad) }));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4, color: "#fff", fontVariantNumeric: "tabular-nums" }}>{done}<span style={{ color: "#48484a" }}> / 119</span></div>
      <div style={{ fontSize: 32, color: "#86868b", marginBottom: 40 }}>airports checked</div>
      <div style={{ width: 900, display: "grid", gridTemplateColumns: "repeat(10, 1fr)", gap: 10 }}>
        {AIRPORTS.map((c, i) => {
          const on = i < done, hot = c === "PXN" && on;
          return (
            <div key={c} style={{ height: 50, borderRadius: 12, display: "grid", placeItems: "center", fontSize: 20, fontWeight: 600, letterSpacing: 0.5, background: hot ? "#fff" : on ? "rgba(255,255,255,.14)" : "rgba(255,255,255,.04)", color: hot ? "#000" : on ? "#f5f5f7" : "#48484a", scale: hot ? 1.12 : 1 }}>{c}</div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 5. the winner
const Winner: React.FC = () => {
  const f = useCurrentFrame();
  const list: [string, string, number][] = [["Purnia", "Shanghai", 8044], ["Kolkata", "Shanghai", 13437], ["Gaya", "Shanghai", 13581], ["Patna", "Shanghai", 13771], ["Chennai", "Hong Kong", 14174]];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <In at={4}><div style={{ fontSize: 30, fontWeight: 600, letterSpacing: 4, color: "#86868b", textTransform: "uppercase", textAlign: "center", marginBottom: 30 }}>India → China, cheapest</div></In>
      <div style={{ width: 880, display: "flex", flexDirection: "column", gap: 16 }}>
        {list.map(([a, b, p], i) => (
          <In key={a} at={20 + i * 14} dy={30}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: i === 0 ? "38px 40px" : "26px 40px", borderRadius: 30, background: i === 0 ? "#fff" : "rgba(255,255,255,.05)", border: i === 0 ? "none" : "2px solid rgba(255,255,255,.1)", color: i === 0 ? "#000" : "#f5f5f7", scale: i === 0 ? interpolate(f, [60, 90], [1, 1.03], { ...clamp, easing: ease }) : 1 }}>
              <span style={{ fontSize: i === 0 ? 46 : 36, fontWeight: 600 }}>{a} → {b}</span>
              <span style={{ fontSize: i === 0 ? 52 : 36, fontWeight: 700 }}>{N(p)}</span>
            </div>
          </In>
        ))}
      </div>
      <In at={130}><div style={{ fontSize: 32, color: "#86868b", marginTop: 34, textAlign: "center" }}>{N(13437 - 8044)} less than the next best</div></In>
    </AbsoluteFill>
  );
};

// 6. every city
const Cities: React.FC = () => {
  const c: [string, number][] = [["Guangzhou", 15726], ["Hong Kong", 16807], ["Shanghai", 17558], ["Shenzhen", 18018], ["Kunming", 19098], ["Beijing", 19598], ["Macau", 20405], ["Nanning", 20822], ["Shantou", 21547], ["Chongqing", 21927], ["Nanjing", 21974], ["Hangzhou", 21977]];
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <Panel title="Delhi → China" sub="All 72 destinations, cheapest first">
        <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
          {c.map(([n, p], i) => (
            <In key={n} at={14 + i * 6} dy={20}>
              <div style={{ borderRadius: 22, padding: "18px 20px", background: i === 0 ? "#1d1d1f" : "#fff", color: i === 0 ? "#fff" : "#1d1d1f", border: i === 0 ? "none" : "2px solid #ececf0" }}>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{n}</div>
                <div style={{ fontSize: 24, color: i === 0 ? "#d1d1d6" : "#3a3a3c" }}>{N(p)}</div>
                <div style={{ marginTop: 10, height: 6, borderRadius: 3, background: i === 0 ? "#3a3a3c" : "#ececf0" }}><div style={{ height: 6, borderRadius: 3, width: `${Math.round(100 - ((p - 15726) / (21977 - 15726)) * 85)}%`, background: i === 0 ? "#fff" : "#1d1d1f" }} /></div>
              </div>
            </In>
          ))}
        </div>
      </Panel>
    </AbsoluteFill>
  );
};

// 7. end card
const End: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: 28 }}>
      <div style={{ scale: io(f, 0, 36, 0.7, 1), opacity: io(f, 0, 24, 0, 1) }}><Img src={staticFile("icon.png")} style={{ width: 200, height: 200, borderRadius: 48 }} /></div>
      <In at={14}><div style={{ fontSize: 120, fontWeight: 700, letterSpacing: -4, color: "#fff", textAlign: "center" }}>Rackr</div></In>
      <In at={28}><div style={{ fontSize: 40, color: "#a1a1a6", textAlign: "center" }}>Tell any website what you want.</div></In>
      <In at={48}><div style={{ marginTop: 20, fontSize: 34, fontWeight: 600, color: "#000", background: "#fff", padding: "20px 40px", borderRadius: 999 }}>swastikkkkk.github.io/rackr</div></In>
    </AbsoluteFill>
  );
};

const PARTS = [Hook, Ask, Explain, Sweep, Winner, Cities, End];

const Caption: React.FC<{ text: string; dur: number }> = ({ text, dur }) => {
  const f = useCurrentFrame();
  const o = Math.min(io(f, 0, 14, 0, 1), interpolate(f, [dur - 12, dur], [1, 0], clamp));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: "0 80px" }}>
      <div style={{ opacity: o, translate: `0px ${io(f, 0, 18, 14, 0)}px`, fontSize: 44, lineHeight: 1.18, fontWeight: 600, color: "#fff", textAlign: "center", letterSpacing: -0.5 }}>{text}</div>
    </AbsoluteFill>
  );
};

export const Launch: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000", fontFamily: FONT, color: "#f5f5f7" }}>
      {/* top 230: kept empty for Instagram's UI, soft blurred stars only */}
      <div style={{ position: "absolute", left: 0, top: 0, width: W, height: TOP, overflow: "hidden", filter: "blur(3px)", opacity: 0.6 }}><Stars count={40} h={TOP} seed="top" /></div>
      {/* product view */}
      <div style={{ position: "absolute", left: 0, top: TOP, width: W, height: PROD_H, overflow: "hidden", background: "radial-gradient(70% 50% at 50% 0%, rgba(255,255,255,.07), transparent 70%)" }}>
        <Stars count={70} h={PROD_H} seed="prod" drift={0.08} />
        {SCENES.map((s, i) => {
          const P = PARTS[i];
          return (
            <Sequence key={i} name={`Scene ${i + 1}`} from={S(s.from)} durationInFrames={S(s.dur)} layout="none">
              <SceneFade dur={S(s.dur)} last={i === SCENES.length - 1}><P /></SceneFade>
            </Sequence>
          );
        })}
      </div>
      {/* caption band */}
      <div style={{ position: "absolute", left: 0, top: CAP_Y, width: W, height: CAP_H, background: "#000" }}>
        {SCENES.map((s, i) => (
          <Sequence key={i} name={`Caption ${i + 1}`} from={S(s.from)} durationInFrames={S(s.dur)} layout="none">
            <Caption text={s.cap} dur={S(s.dur)} />
          </Sequence>
        ))}
      </div>
      {/* bottom: covered by Instagram UI, decoration only */}
      <div style={{ position: "absolute", left: 0, top: 1450, width: W, height: H - 1450, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 80, right: 80, top: 0, height: 2, background: "linear-gradient(90deg, transparent, rgba(255,255,255,.18), transparent)" }} />
        <Stars count={60} h={H - 1450} seed="bot" drift={0.12} />
      </div>
    </AbsoluteFill>
  );
};

const SceneFade: React.FC<{ dur: number; last?: boolean; children: React.ReactNode }> = ({ dur, last, children }) => {
  const f = useCurrentFrame();
  const o = last ? io(f, 0, 16, 0, 1) : Math.min(io(f, 0, 16, 0, 1), interpolate(f, [dur - 14, dur], [1, 0], clamp));
  return <AbsoluteFill style={{ opacity: o, scale: last ? 1 : interpolate(f, [dur - 14, dur], [1, 0.97], clamp) }}>{children}</AbsoluteFill>;
};

export const MyComposition = () => (
  <Composition id="RackrLaunch" component={Launch} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
