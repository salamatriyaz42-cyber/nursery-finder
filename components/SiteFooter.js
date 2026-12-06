import Link from "next/link";
import { Leaf, MapPin } from "lucide-react";

export default function SiteFooter() {
  return (
    <footer className="mt-10 border-t border-[#e7eee2] bg-[#f7f8f0] py-8">
      <div className="page-shell flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-left">
        <Link className="flex items-center gap-2 font-extrabold" href="/">
          <Leaf size={18} aria-hidden="true" />
          City Plant Nursery Finder
        </Link>
        <p className="m-0 text-sm text-[#718276]">
          <MapPin className="mr-1 inline" size={14} aria-hidden="true" />
          Made for Talagang plant lovers
        </p>
        <Link className="text-sm font-bold text-[#55705c] hover:text-[#1b4332]" href="/owner">
          Add your nursery plants
        </Link>
      </div>
    </footer>
  );
}
