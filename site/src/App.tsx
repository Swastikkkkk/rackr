import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { LuPlaneTakeoff, LuGlobe, LuLanguages, LuListChecks, LuBadgeCheck, LuBellRing, LuTag, LuMic, LuArrowRight, LuGithub, LuDownload, LuRoute, LuStamp, LuVolume2, LuVolumeX } from "react-icons/lu";
import { StarsBackground } from "@/components/ui/stars-background";
import { ShootingStars } from "@/components/ui/shooting-stars";
import { Spotlight } from "@/components/ui/spotlight-new";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { InfiniteMovingCards } from "@/components/ui/infinite-moving-cards";
import SplitText from "@/components/SplitText";
import BlurText from "@/components/BlurText";
import CountUp from "@/components/CountUp";
import AlertForm from "@/components/AlertForm";
import ShinyText from "@/components/ShinyText";
import { MovingBorderButton } from "@/components/ui/moving-border";
import SpotlightCard from "@/components/SpotlightCard";

gsap.registerPlugin(ScrollTrigger);

const REPO = "https://github.com/Swastikkkkk/rackr";
const ZIP = "/rackr/rackr.zip";
const N = (n: number) => "₹" + n.toLocaleString("en-IN");

// real results from a Rackr search on skyscanner.co.in, 11 Dec 2026
const CITIES: [string, number][] = [["Guangzhou", 15726], ["Hong Kong", 16807], ["Shanghai", 17558], ["Shenzhen", 18018], ["Kunming", 19098], ["Beijing", 19598], ["Macau", 20405], ["Nanning", 20822], ["Shantou", 21547], ["Chongqing", 21927], ["Nanjing", 21974], ["Hangzhou", 21977]];
const INDIA: [string, string, number][] = [["Purnia", "Shanghai", 8044], ["Kolkata", "Shanghai", 13437], ["Gaya", "Shanghai", 13581], ["Patna", "Shanghai", 13771], ["Chennai", "Hong Kong", 14174], ["Bhubaneswar", "Shanghai", 14405]];

const PROMPTS = [
  { quote: "india to china", name: "Checks all 119 Indian airports, every Chinese city", title: "Skyscanner" },
  { quote: "delhi se goa sabse sasta", name: "Hinglish works", title: "Skyscanner" },
  { quote: "chaina from noida", name: "Reads typos, expands Noida to DEL, HDO and Jewar", title: "Skyscanner" },
  { quote: "delhi to europe and back in may, 2 adults", name: "Ranks 90 cities across Europe", title: "Skyscanner" },
  { quote: "weekend trip bangalore to goa", name: "Leaves Fri or Sat, back in 2 nights", title: "Skyscanner" },
  { quote: "delhi to bangkok in march, then bali, then back to delhi", name: "Cheapest multi-city dates, priced as one ticket", title: "Skyscanner" },
  { quote: "fly into bangkok and out of phuket", name: "Open-jaw trips", title: "Skyscanner" },
  { quote: "between 60 and 90% off, no kids", name: "Real discount range, even where the site only has buckets", title: "Any store" },
  { quote: "under 1500 with max discount", name: "Sorts by the actual saving", title: "Myntra, Ajio, H&M" },
];

function Panel() {
  return (
    <div className="panel mx-auto w-full max-w-[440px] rounded-[28px] border border-white/10 bg-[#09090b] p-5 text-[#f4f4f5] shadow-[0_40px_120px_-20px_rgba(0,0,0,.9),0_0_0_1px_rgba(255,255,255,.04)_inset]">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[24px] font-semibold tracking-tight">Rackr</div>
          <div className="text-[12.5px] text-[#a1a1aa]">Cheapest one-way fares, Dec 2026 to Nov 2027</div>
        </div>
      </div>
      <div className="mt-3 flex items-center gap-2 rounded-2xl border border-white/[0.14] bg-[#141417] p-1.5">
        <span className="grid size-8 place-items-center rounded-xl bg-[#1c1c20] text-[#a1a1aa]"><LuMic className="size-4" /></span>
        <span className="flex-1 text-[14px]">india to china</span>
        <span className="grid size-8 place-items-center rounded-xl bg-white text-black"><LuArrowRight className="size-4" /></span>
      </div>
      <div className="mt-3 text-[12px] text-[#a1a1aa]">Cheapest of 393 dates checked</div>
      <div className="mt-3 flex items-baseline gap-2 text-[19px] font-semibold tracking-tight">Delhi → China <span className="text-[12px] font-medium text-[#a1a1aa]">from {N(15726)}</span></div>
      <div className="mt-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-[#09090b]">
        <div>
          <div className="text-[10px] font-semibold tracking-wider text-[#16a34a] uppercase">Cheapest date · live price</div>
          <div className="text-[15px] font-semibold">Delhi → Guangzhou</div>
          <div className="text-[11.5px] text-[#52525b]">Sat, 6 Feb · Direct</div>
        </div>
        <div className="text-[19px] font-semibold">{N(15726)}</div>
      </div>
      <div className="mt-3 flex justify-between text-[12px] font-semibold">All 72 destinations in China <span className="font-medium text-[#a1a1aa]">tap for dates</span></div>
      <div className="mt-2 grid grid-cols-3 gap-1.5">
        {CITIES.map(([c, p], i) => (
          <div key={c} className={`tile rounded-xl border px-2.5 py-2 ${i === 0 ? "border-white bg-white text-[#09090b]" : "border-white/[0.08] bg-[#141417]"}`}>
            <div className="truncate text-[12.5px] font-semibold">{c}</div>
            <div className={`text-[11.5px] ${i === 0 ? "text-[#52525b]" : "text-[#d4d4d8]"}`}>{N(p)}</div>
            <div className={`mt-1.5 h-[3px] rounded ${i === 0 ? "bg-[#e4e4e7]" : "bg-[#232327]"}`}>
              <div className={`h-full rounded ${i === 0 ? "bg-[#09090b]" : "bg-white"}`} style={{ width: `${Math.round(100 - ((p - 15726) / (21977 - 15726)) * 85)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const Mini = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-[7rem] w-full flex-1 flex-col justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[12.5px] text-neutral-300">{children}</div>
);
const Row = ({ a, b, hi }: { a: string; b: string; hi?: boolean }) => (
  <div className={`flex justify-between rounded-lg px-2.5 py-1.5 ${hi ? "bg-white text-black" : "bg-white/[0.04]"}`}><span>{a}</span><span className="font-semibold">{b}</span></div>
);

export default function App() {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    gsap.from(".panel", { y: 80, opacity: 0, rotateX: 12, duration: 1.3, ease: "power3.out", delay: 0.5 });
    gsap.from(".panel .tile", { opacity: 0, y: 10, stagger: 0.04, duration: 0.5, delay: 1.2, ease: "power2.out" });
    gsap.utils.toArray<HTMLElement>(".reveal").forEach((el) => {
      gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } });
    });
    gsap.from(".india-row", { x: -30, opacity: 0, stagger: 0.12, duration: 0.7, ease: "power2.out", scrollTrigger: { trigger: ".india", start: "top 75%" } });
  }, { scope: root });

  return (
    <div ref={root} className="relative overflow-x-hidden bg-black font-sans text-[#f5f5f7]">
      {/* nav */}
      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-black/60 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <a href="#" className="flex items-center gap-2 text-[17px] font-semibold tracking-tight"><img src="/rackr/icon.png" alt="" className="size-6 rounded-md" />Rackr</a>
          <div className="hidden items-center gap-7 text-[13px] text-neutral-400 md:flex">
            <a href="#how" className="hover:text-white">How it works</a>
            <a href="#video" className="hover:text-white">Video</a>
            <a href="#features" className="hover:text-white">Features</a>
            <a href="#install" className="hover:text-white">Install</a>
            <a href={REPO} className="hover:text-white">GitHub</a>
          </div>
          <a href="#install" className="rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-black hover:bg-neutral-200">Get Rackr</a>
        </div>
      </nav>

      {/* hero */}
      <section className="relative isolate min-h-screen overflow-hidden px-5 pt-32 pb-24">
        <StarsBackground className="-z-10" starDensity={0.00018} />
        <ShootingStars className="-z-10" starColor="#ffffff" trailColor="#8e8e93" minDelay={2400} maxDelay={6000} />
        <Spotlight
          gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(0,0%,100%,.07) 0, hsla(0,0%,100%,.02) 50%, hsla(0,0%,100%,0) 80%)"
          gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(0,0%,100%,.05) 0, hsla(0,0%,100%,.015) 80%, transparent 100%)"
          gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(0,0%,100%,.03) 0, hsla(0,0%,100%,.01) 80%, transparent 100%)"
        />
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[12px] text-neutral-400">
              <span className="size-1.5 rounded-full bg-white" /> <ShinyText text="Free browser extension · Edge, Chrome and Firefox" />
            </div>
            <SplitText
              text="Tell any website what you want."
              tag="h1"
              className="text-[44px] leading-[1.02] font-semibold tracking-[-0.035em] text-white sm:text-[64px]"
              splitType="words"
              effect="rise"
              trigger="load"
              delay={60}
              textAlign="left"
            />
            <BlurText
              text="Type or say it. Rackr finds the cheapest flight from every airport in a country to every city in another, on every day of the year, anywhere in the world. And the real discounts on any store."
              className="mt-6 max-w-[34rem] text-[18px] leading-relaxed text-neutral-400"
              delay={25}
              animateBy="words"
              direction="bottom"
            />
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <MovingBorderButton href="#install"><LuDownload className="size-4" />Get Rackr free</MovingBorderButton>
              <a href={REPO} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-[15px] font-semibold text-white transition hover:border-white/40"><LuGithub className="size-4" />Source on GitHub</a>
            </div>
            <p className="mt-5 text-[12.5px] text-neutral-500">No account. No tracking. Works on Skyscanner and most shopping sites.</p>
          </div>
          <div className="[perspective:1400px]">
            <Panel />
            <p className="mt-4 text-center text-[12px] text-neutral-500">A real Rackr search on Skyscanner, 11 Dec 2026. Prices change.</p>
          </div>
        </div>
      </section>

      {/* video */}
      <section id="video" className="px-5 py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_auto]">
          <div className="reveal">
            <p className="text-[13px] font-semibold tracking-wider text-neutral-500 uppercase">See it in 30 seconds</p>
            <h2 className="mt-3 text-[38px] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-[48px]">One question. 4,008 airports. One answer.</h2>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-neutral-400">Searching city by city takes an evening. Rackr reads your request, shows what it understood, checks every airport and every destination, and puts the cheapest on top.</p>
          </div>
          <LaunchVideo />
        </div>
      </section>

      {/* stats */}
      <section className="border-y border-white/5 px-5 py-16">
        <div className="reveal mx-auto grid max-w-5xl grid-cols-2 gap-10 text-center md:grid-cols-4">
          {[[4008, "airports in 233 countries, small ones too"], [72, "cities in China from one search"], [393, "dates checked in about 25 seconds"], [90, "cities ranked for “delhi to europe”"]].map(([n, l]) => (
            <div key={l as string}>
              <CountUp to={n as number} duration={1.6} separator="," className="text-[44px] font-semibold tracking-tight text-white" />
              <div className="mt-1 text-[13px] text-neutral-500">{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* the India story */}
      <section className="india px-5 py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
          <div className="reveal">
            <p className="text-[13px] font-semibold tracking-wider text-neutral-500 uppercase">Every airport, not just the big ones</p>
            <h2 className="mt-3 text-[38px] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-[48px]">The cheapest way to China left from Purnia.</h2>
            <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-neutral-400">
              Ask for "india to china" and Rackr checks all 119 airports in India against every city in China. The winner was a small airport in Bihar,
              {" "}{N(13437 - 8044)} cheaper than the next best from Kolkata. You'd never have searched it yourself.
            </p>
          </div>
          <div className="reveal flex flex-col gap-2">
            {INDIA.map(([a, b, p], i) => (
              <div key={a} className={`india-row flex items-center justify-between rounded-2xl border px-5 py-4 ${i === 0 ? "border-white bg-white text-black" : "border-white/10 bg-white/[0.03]"}`}>
                <div className="flex items-center gap-4">
                  <span className={`w-5 text-[13px] font-semibold ${i === 0 ? "text-neutral-500" : "text-neutral-600"}`}>{i + 1}</span>
                  <span className="text-[16px] font-semibold">{a} → {b}</span>
                </div>
                <span className="text-[17px] font-semibold">{N(p)}</span>
              </div>
            ))}
            <p className="mt-2 text-[12px] text-neutral-500">One-way, any date. Recent fares from Skyscanner, 11 Dec 2026.</p>
          </div>
        </div>
      </section>

      {/* features */}
      <section id="features" className="px-5 py-24">
        <div className="reveal mx-auto mb-12 max-w-6xl">
          <p className="text-[13px] font-semibold tracking-wider text-neutral-500 uppercase">What it does</p>
          <h2 className="mt-3 max-w-2xl text-[38px] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-[48px]">Built for how people actually search.</h2>
        </div>
        <BentoGrid className="reveal max-w-6xl md:auto-rows-[20rem]">
          <BentoGridItem
            className="md:col-span-2"
            icon={<LuGlobe className="size-5 text-white" />}
            title="Countries and whole continents"
            description="Say a country, Europe, the Gulf or Southeast Asia. Rackr explores every city with fares and shows them all, cheapest first."
            header={<Mini><Row a="Istanbul" b={N(12955)} hi /><Row a="Helsinki" b={N(19673)} /><Row a="Milan" b={N(20687)} /><Row a="Athens" b={N(20836)} /></Mini>}
          />
          <BentoGridItem
            icon={<LuLanguages className="size-5 text-white" />}
            title="Speaks like you do"
            description="Hinglish, typos, any word order, arrows. Kal, parso and this weekend all work."
            header={<Mini><span className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">"mujhe delhi se goa jana hai"</span><span className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">"chaina from noida"</span><span className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">"delhi → tokyo kal"</span></Mini>}
          />
          <BentoGridItem
            icon={<LuListChecks className="size-5 text-white" />}
            title="No hidden assumptions"
            description="Before every search Rackr shows what it understood and every default it filled in, so you can fix it first."
            header={<Mini><div className="text-[10.5px] font-semibold tracking-wider text-neutral-500 uppercase">Understood</div><div>To: China, every city with fares</div><div>Spelling: read "chaina" as China</div><div className="mt-1 text-[10.5px] font-semibold tracking-wider text-neutral-500 uppercase">Not said, so Rackr will use</div><div>One-way, any day in the next 12 months</div></Mini>}
          />
          <BentoGridItem
            icon={<LuBadgeCheck className="size-5 text-white" />}
            title="Live-checked prices"
            description="Cached fares can be stale. Rackr runs the same live search as Skyscanner's results page, so the price matches what you'll see there."
            header={<Mini><div className="text-[11px] text-neutral-500">Delhi → Dhaka, 17 Feb, one way</div><Row a="Rackr, live" b={N(7260)} hi /><Row a="Skyscanner's Cheapest tab" b={N(7260)} /><div className="text-[11px] text-neutral-500">Cheapest of 64 booking sites, with layovers and flight numbers.</div></Mini>}
          />
          <BentoGridItem
            icon={<LuBellRing className="size-5 text-white" />}
            title="Alerts, even on your phone"
            description="Watch a route and get told when it really drops: every alert is checked live first. Visa deadlines and arrival-form reminders too, in the browser or on your phone."
            header={<Mini><div className="flex flex-wrap gap-1.5">{["Price drop", "Apply by 21 Jan", "Fill TDAC now"].map((x) => <span key={x} className="rounded-full border border-white/15 px-3 py-1 text-[12px] font-semibold text-white">{x}</span>)}</div><div className="text-[11px] text-neutral-500">Free phone alerts with the ntfy app. No account.</div></Mini>}
          />
          <BentoGridItem
            className="md:col-span-2"
            icon={<LuStamp className="size-5 text-white" />}
            title="Visas sorted, forms filled"
            description="For every trip abroad: what an Indian passport needs, the official government site only, the free arrival card, an apply-by date and a document list. Then Rackr fills the dates, airports, flight number and hotel on the official form. You add your passport details."
            header={<Mini><Row a="Thailand" b="Visa-free, 30 days" hi /><Row a="Japan" b="Apply by 21 Jan" /><Row a="Transit via London" b="UK transit visa needed" /></Mini>}
          />
          <BentoGridItem
            icon={<LuRoute className="size-5 text-white" />}
            title="Multi-city and layovers"
            description="Delhi to Bangkok, then Bali, then home: Rackr picks the cheapest dates in order. Long layovers, overnight stops and separate tickets are flagged."
            header={<Mini><Row a="DEL → BKK → DPS → DEL" b={N(41372)} hi /><div className="text-[11px] text-neutral-500">16h layover in Singapore · overnight</div></Mini>}
          />
          <BentoGridItem
            className="md:col-span-3"
            icon={<LuTag className="size-5 text-white" />}
            title="Real discount filters on any store"
            description="Rackr started at an H&M sale where the site's 40 to 70% bucket hid the 70% items. Set any range, sort by the actual saving, include or exclude words. Works on Myntra, Ajio, Amazon, Flipkart, H&M, Zara and most other shops."
            header={<Mini><div className="flex flex-wrap gap-1.5">{["60% to 100% off", "under 1500", "sort: biggest saving", "no kids"].map((x) => <span key={x} className="rounded-full bg-white/[0.07] px-3 py-1 text-[12px]">{x}</span>)}</div></Mini>}
          />
        </BentoGrid>
      </section>

      {/* prompts */}
      <section className="px-5 py-20">
        <div className="reveal mx-auto mb-6 max-w-6xl">
          <p className="text-[13px] font-semibold tracking-wider text-neutral-500 uppercase">Just ask</p>
          <h2 className="mt-3 text-[34px] font-semibold tracking-[-0.03em] text-white">Things people type into Rackr.</h2>
        </div>
        <div className="flex justify-center"><InfiniteMovingCards items={PROMPTS} speed="slow" className="max-w-6xl" /></div>
      </section>

      {/* how */}
      <section id="how" className="px-5 py-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="reveal text-[38px] leading-[1.08] font-semibold tracking-[-0.03em] text-white sm:text-[48px]">How it works.</h2>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              [LuMic, "Ask", "Open Rackr on Skyscanner or any store and type or say what you want. Rackr shows how it read your request before it searches."],
              [LuPlaneTakeoff, "It searches everything", "Every origin airport, every destination city, every day. It uses the same data Skyscanner's own pages use, with a 30-minute cache so repeat searches are instant."],
              [LuBadgeCheck, "You get the real answer", "The cheapest find on top, every destination in a grid, dates ranked by live price. Tap anything to book on Skyscanner."],
            ].map(([I, t, d], i) => {
              const Icon = I as typeof LuMic;
              return (
                <SpotlightCard key={t as string} className="reveal rounded-3xl p-7" spotlightColor="rgba(255,255,255,0.14)">
                  <div className="flex items-center gap-3 text-neutral-500"><span className="text-[13px] font-semibold">0{i + 1}</span><Icon className="size-5 text-white" /></div>
                  <div className="mt-5 text-[21px] font-semibold tracking-tight text-white">{t as string}</div>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-neutral-400">{d as string}</p>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* fare alerts without the extension */}
      <section id="alerts" className="px-5 py-24">
        <div className="reveal mx-auto mb-10 max-w-3xl text-center">
          <p className="text-[13px] font-semibold tracking-wider text-neutral-500 uppercase">Fare alerts</p>
          <h2 className="mt-3 text-[34px] leading-[1.1] font-semibold tracking-[-0.03em] text-white sm:text-[44px]">Pick a route. Get told when it drops.</h2>
          <p className="mx-auto mt-4 max-w-xl text-[16px] text-neutral-400">No install needed. Rackr checks the fares and messages you by email or WhatsApp. Free, and every message has a one-tap unsubscribe.</p>
        </div>
        <AlertForm />
      </section>

      {/* install */}
      <section id="install" className="px-5 py-28">
        <div className="reveal mx-auto max-w-3xl rounded-[32px] border border-white/10 bg-white/[0.03] p-8 sm:p-12">
          <h2 className="text-[34px] font-semibold tracking-[-0.03em] text-white sm:text-[42px]">Get Rackr. It's free.</h2>
          <p className="mt-3 text-[16px] text-neutral-400">Works in Microsoft Edge and Google Chrome. Takes about a minute.</p>
          <ol className="mt-8 space-y-4 text-[15px] text-neutral-300">
            {[
              <>Download Rackr and unzip it.</>,
              <>Open <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px]">edge://extensions</code> (or <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px]">chrome://extensions</code>) and turn on Developer mode.</>,
              <>Click Load unpacked and pick the unzipped folder.</>,
              <>Click the Rackr icon on any tab and ask. Flights open Skyscanner for you; on a shop it filters the sale.</>,
            ].map((x, i) => (
              <li key={i} className="flex gap-4"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-[13px] font-semibold text-black">{i + 1}</span><span className="pt-0.5">{x}</span></li>
            ))}
          </ol>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href={ZIP} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[15px] font-semibold text-black transition hover:bg-neutral-200"><LuDownload className="size-4" />Download for Chrome / Edge</a>
            <a href="/rackr/rackr-firefox.zip" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-[15px] font-semibold text-white transition hover:border-white/40"><LuDownload className="size-4" />Firefox</a>
            <a href={REPO} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-[15px] font-semibold text-white transition hover:border-white/40"><LuGithub className="size-4" />View source</a>
          </div>
          <p className="mt-6 text-[12.5px] text-neutral-500">Permissions: the tab you open it on, saved presets, and alarms plus notifications for price watches. No account, no tracking.</p>
        </div>
      </section>

      <footer className="border-t border-white/5 px-5 py-10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 text-[13px] text-neutral-500">
          <span className="flex items-center gap-2"><img src="/rackr/icon.png" alt="" className="size-5 rounded" />Rackr, built by <a href="https://github.com/Swastikkkkk" className="text-neutral-300 hover:text-white">Swastik Dutt</a></span>
          <span>Not affiliated with Skyscanner. Prices come from Skyscanner and change often. <a href="/rackr/privacy.html" className="text-neutral-300 hover:text-white">Privacy</a></span>
        </div>
      </footer>
    </div>
  );
}

function LaunchVideo() {
  const v = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const toggle = () => {
    const el = v.current; if (!el) return;
    if (muted) { el.currentTime = 0; el.muted = false; el.volume = 0.8; el.play(); } else el.muted = true;
    setMuted(!muted);
  };
  return (
    <div className="reveal relative mx-auto w-[300px] rounded-[44px] border border-white/10 bg-neutral-950 p-2.5 shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)] sm:w-[340px]">
      <video ref={v} className="aspect-[9/16] w-full rounded-[36px] bg-black" src="/rackr/rackr-launch.mp4" poster="/rackr/rackr-launch-poster.jpg" autoPlay muted loop playsInline preload="metadata" onVolumeChange={(e) => setMuted(e.currentTarget.muted)} onClick={toggle} />
      <button type="button" onClick={toggle} className="absolute right-6 bottom-6 inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2 text-[13px] font-semibold text-neutral-900 shadow-lg backdrop-blur transition hover:bg-white">
        {muted ? <LuVolumeX className="size-4" /> : <LuVolume2 className="size-4" />}{muted ? "Sound on" : "Mute"}
      </button>
    </div>
  );
}
