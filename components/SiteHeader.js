import Link from "next/link";
import { Leaf, MapPin } from "lucide-react";

export default function SiteHeader({ onNearMe }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e7eee2] bg-[#fffdf7]/90 backdrop-blur-xl">
      <div className="page-shell flex min-h-[76px] items-center justify-between gap-5">
        <Link aria-label="City Plant Nursery Finder home" className="flex shrink-0 items-center gap-2.5" href="/">
          <span className="grid h-11 w-11 place-items-center rounded-[17px] bg-[#e8f5e9] text-[#1b6940] shadow-[inset_2px_2px_5px_white,inset_-2px_-2px_5px_#cfdfd0,3px_3px_9px_#dfe8de]">
            <Leaf size={22} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-black tracking-tight sm:text-base">City Plant</span>
            <span className="block text-xs font-semibold text-[#718276]">Nursery Finder</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="hidden items-center gap-7 text-sm font-bold text-[#55705c] md:flex">
          <Link className="transition hover:text-[#1b4332]" href="/#plants">Explore plants</Link>
          <Link className="transition hover:text-[#1b4332]" href="/#nurseries">City nurseries</Link>
          <Link className="transition hover:text-[#1b4332]" href="/owner">Shop owner portal</Link>
        </nav>
        {onNearMe ? (
          <button className="clay-btn min-h-10 px-4 py-2 text-sm" type="button" onClick={onNearMe}>
            <MapPin size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Near me</span>
          </button>
        ) : (
          <Link className="clay-btn min-h-10 px-4 py-2 text-sm" href="/#nurseries">
            <MapPin size={16} aria-hidden="true" />
            <span className="hidden sm:inline">Near me</span>
          </Link>
        )}
      </div>
    </header>
  );
}
