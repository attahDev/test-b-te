// Home of our infrastructure: the six infrastructure areas shown as connected parts of one BTE ecosystem.
import Image from "next/image";
import type { CSSProperties } from "react";
import Reveal from "../ui/Reveal";

const pillars = [
  { icon: "/homepage/intellectual-property.png", title: "Intellectual Property", tile: "bg-[#DFEAF2]" },
  { icon: "/homepage/digital-infrastructure.svg", title: "Digital Infrastructure", tile: "bg-[#171516]" },
  { icon: "/homepage/community-infrastructure.svg", title: "Community Infrastructure", tile: "bg-[#F1F0EF]" },
  { icon: "/homepage/partnership-infrastructure.svg", title: "Partnership Infrastructure", tile: "bg-[#F1F0EF]" },
  { icon: "/homepage/recognition-infrastructure.svg", title: "Recognition Infrastructure", tile: "bg-[#DFEAF2]" },
  { icon: "/homepage/knowledge-infrastructure.svg", title: "Knowledge Infrastructure", tile: "bg-[#171516]" },
];

const centre = { x: 50, y: 47 };
const radius = 36;
const spots = pillars.map((_, index) => {
  const angle = ((-90 + index * 60) * Math.PI) / 180;
  return { x: +(centre.x + radius * Math.cos(angle)).toFixed(2), y: +(centre.y + radius * Math.sin(angle)).toFixed(2) };
});
const ring = `M${spots.map((spot) => `${spot.x} ${spot.y}`).join(" L")} Z`;

export default function MoreThanNetworkSection() {
  return (
    <section id="network" className="relative overflow-hidden px-0 py-20 text-[#FAFAF9] md:py-28">
      <Reveal threshold={0.15} className="mx-auto grid w-full max-w-[1200px] gap-6 px-6 md:px-12 lg:grid-cols-[34%_1fr] lg:items-center lg:gap-10">
        <header className="lg:self-center">
          <p className="net-fade mb-5 flex items-center gap-3 text-base">
            <span aria-hidden="true" className="h-px w-8 bg-[#B04333]" />
            Home of our infrastructure
          </p>
          <h2 className="net-fade text-[32px] font-extralight uppercase leading-[1.1] tracking-[0.08em] text-[#FAFAF9] md:text-[38px] lg:text-[36px] xl:text-[38px]">
            <span className="relative block w-fit whitespace-nowrap pb-4">
              ONE
              <Image
                src="/homepage/red-underline.png"
                alt=""
                aria-hidden="true"
                width={100}
                height={24}
                className="net-underline absolute bottom-0 left-[3%] h-3 w-[40%] object-fill"
              />
            </span>
            <span className="block">ECOSYSTEM.</span>
          </h2>
          <p className="net-fade mt-5 max-w-[340px] text-base font-medium leading-snug text-[#FAFAF9]/60" style={{ "--i": 1 } as CSSProperties}>
            Six connected layers of infrastructure, built and brought together at Black Tech Expo.
          </p>
        </header>

        <div className="relative mx-auto aspect-[1/1.02] w-full max-w-[680px]">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
            <path d={ring} pathLength={1} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1} vectorEffect="non-scaling-stroke" className="net-link" />
            {spots.map((spot, index) => (
              <g key={pillars[index].title} style={{ "--i": index } as CSSProperties}>
                <line x1={centre.x} y1={centre.y} x2={spot.x} y2={spot.y} pathLength={1} stroke="rgba(233,120,104,0.7)" strokeWidth={1} vectorEffect="non-scaling-stroke" className="net-link" />
                <line x1={centre.x} y1={centre.y} x2={spot.x} y2={spot.y} pathLength={1} stroke="#E97868" strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="net-flow" />
              </g>
            ))}
          </svg>

          <div className="net-icon absolute flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-[#E97868]/40 bg-[#0b090d] shadow-[0_0_60px_rgba(216,86,67,0.25)]" style={{ left: `${centre.x}%`, top: `${centre.y}%` }}>
            <span aria-hidden="true" className="net-pulse absolute inset-0 rounded-full border border-[#E97868]/40" />
            <Image src="/homepage/bte-logo.png" alt="" aria-hidden="true" width={92} height={53} className="w-[46%] max-w-[80px] object-contain" />
            <span className="mt-2 text-center text-[9px] font-light uppercase leading-tight tracking-[0.22em] text-[#FAFAF9]/75 md:text-[11px]">Black Tech<br />Expo</span>
          </div>

          <ul>
            {pillars.map((pillar, index) => (
              <li
                key={pillar.title}
                style={{ "--i": index, left: `${spots[index].x}%`, top: `${spots[index].y}%` } as CSSProperties}
                className="net-node absolute flex w-[30%] -translate-x-1/2 -translate-y-[38%] flex-col items-center text-center"
              >
                <div className={`net-icon flex aspect-square w-[50%] items-center justify-center rounded-[14px] p-[9%] ring-4 ring-[#0b090d] md:rounded-[18px] ${pillar.tile}`}>
                  <Image src={pillar.icon} alt="" aria-hidden="true" width={156} height={156} className="h-full w-full object-contain" />
                </div>
                <h3 className="net-title mt-2 text-[11px] leading-[1.15] text-[#FAFAF9] md:mt-3 md:text-base">
                  <span className="font-semibold">{pillar.title.split(" ")[0]}</span>
                  <br />
                  <span className="font-extralight tracking-[0.04em] text-[#FAFAF9]/75">{pillar.title.split(" ").slice(1).join(" ")}</span>
                </h3>
              </li>
            ))}
          </ul>
        </div>
      </Reveal>
    </section>
  );
}
