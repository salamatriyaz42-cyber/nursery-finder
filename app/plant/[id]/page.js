"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  Clock3,
  Droplets,
  MapPin,
  Navigation,
  Phone,
  Sun,
  Tag,
} from "lucide-react";
import PlantIllustration from "../../../components/PlantIllustration";
import SiteFooter from "../../../components/SiteFooter";
import SiteHeader from "../../../components/SiteHeader";
import { isValidCoordinates } from "../../../lib/geo";

export default function PlantDetailPage() {
  return (
    <Suspense fallback={<PlantPageFallback />}>
      <PlantDetailContent />
    </Suspense>
  );
}

function PlantDetailContent() {
  const { id } = useParams();
  const [plant, setPlant] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadPlant() {
      setIsLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({ id: String(id) });
        const savedLocation = window.sessionStorage.getItem("nursery-finder-location");
        if (savedLocation) {
          try {
            const location = JSON.parse(savedLocation);
            const lat = Number(location.lat);
            const lng = Number(location.lng);
            if (isValidCoordinates(lat, lng)) {
              params.set("lat", String(lat));
              params.set("lng", String(lng));
            }
          } catch {
            window.sessionStorage.removeItem("nursery-finder-location");
          }
        }
        const response = await fetch(`/api/plants?${params}`, { signal: controller.signal });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || "Unable to load this plant.");
        if (!result.plants[0]) throw new Error("We couldn't find that plant. It may have been removed.");
        setPlant(result.plants[0]);
      } catch (loadError) {
        if (loadError.name !== "AbortError") setError(loadError.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    if (id) loadPlant();
    return () => controller.abort();
  }, [id]);

  const directionsUrl = plant
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${plant.nursery_lat},${plant.nursery_lng}`)}`
    : "#";

  return (
    <>
      <SiteHeader />
      <main className="page-shell min-h-[75vh] py-10 sm:py-14">
        <Link className="clay-btn mb-7" href="/">
          <ArrowLeft size={17} aria-hidden="true" /> Back to all plants
        </Link>

        {isLoading ? (
          <div className="clay-card grid min-h-[420px] animate-pulse place-items-center bg-[#f3f5ed] p-8 text-[#718276]">Finding your plant details…</div>
        ) : error ? (
          <div className="clay-card mx-auto grid min-h-[360px] max-w-2xl place-items-center p-8 text-center">
            <div>
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#fce4ec] text-[#a75c75]"><Tag size={23} /></span>
              <h1 className="mb-2 mt-4 text-2xl font-black">Plant details unavailable</h1>
              <p className="mb-5 text-[#718276]" role="alert">{error}</p>
              <Link className="clay-btn clay-btn-primary" href="/">Explore other plants</Link>
            </div>
          </div>
        ) : plant ? (
          <div className="grid items-start gap-7 lg:grid-cols-[0.93fr_1.07fr]">
            <div className="clay-card p-4 sm:p-6">
              <div className="plant-art min-h-[390px] bg-[radial-gradient(circle_at_50%_42%,#fffdf7_0,#e7f2e4_68%)]">
                <PlantIllustration color={plant.color} flowering={plant.type === "Flowering"} large />
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="clay-badge bg-[#e8f5e9]"><CheckCircle size={14} /> In stock</span>
                <span className="clay-badge bg-[#fce4ec]"><Tag size={14} /> {plant.type}</span>
                <span className="clay-badge bg-[#e1f5fe]"><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: plant.color.toLowerCase() }} /> {plant.color}</span>
              </div>
            </div>

            <div>
              <p className="eyebrow">{plant.botanical_name || "A local nursery favorite"}</p>
              <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
                <h1 className="m-0 text-[clamp(2.2rem,4vw,3.8rem)] font-black leading-[1.02] tracking-[-0.06em]">{plant.name}</h1>
                <span className="clay-badge bg-[#fff1d8] px-4 py-2 text-base text-[#805728]">
                  Rs. {Number(plant.price).toLocaleString("en-PK")}
                </span>
              </div>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#627a68]">{plant.description || "A lovely plant, ready to bring a little more green into your space."}</p>

              <div className="mt-7">
                <p className="eyebrow">A little care goes a long way</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <CareCard icon={<Sun size={19} />} title="Sunlight" text={plant.sunlight || "Ask the nursery for its favorite spot."} tone="bg-[#fff1d8]" />
                  <CareCard icon={<Droplets size={19} />} title="Watering" text={plant.water || "Check the soil before watering."} tone="bg-[#e1f5fe]" />
                  <CareCard icon={<CheckCircle size={19} />} title="Care tips" text={plant.care_tips || "Give it a little attention and room to grow."} tone="bg-[#e8f5e9]" />
                </div>
              </div>

              <section className="clay-card mt-7 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-[18px] bg-[#fce4ec] text-[#a75c75]"><MapPin size={21} /></span>
                    <div>
                      <p className="eyebrow">Find this plant at</p>
                      <h2 className="mb-0 mt-1 text-xl font-black">{plant.nursery_name}</h2>
                    </div>
                  </div>
                  <span className="clay-badge"><MapPin size={14} /> {plant.area}</span>
                </div>
                {Number.isFinite(plant.distance_km) && (
                  <p className="mb-0 mt-3 inline-flex rounded-full bg-[#e8f5e9] px-3 py-1.5 text-xs font-extrabold text-[#315940]">
                    {plant.distance_km.toFixed(1)} km from your location
                  </p>
                )}
                <p className="mb-4 mt-4 flex gap-2 text-sm leading-6 text-[#627a68]"><MapPin className="mt-0.5 shrink-0" size={16} /> {plant.nursery_address}</p>
                <div className="grid gap-3 border-t border-[#e7eee2] pt-4 text-sm text-[#627a68] sm:grid-cols-2">
                  <a className="flex items-center gap-2 font-semibold hover:text-[#1b4332]" href={`tel:${plant.nursery_phone}`}><Phone size={16} /> {plant.nursery_phone}</a>
                  <p className="m-0 flex items-center gap-2"><Clock3 size={16} /> {plant.nursery_open_hours}</p>
                </div>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a className="clay-btn clay-btn-primary" href={directionsUrl} target="_blank" rel="noreferrer">
                    <Navigation size={16} /> Get directions
                  </a>
                  <Link className="clay-btn" href="/#nurseries"><MapPin size={16} /> View all nurseries</Link>
                </div>
              </section>
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter />
    </>
  );
}

function PlantPageFallback() {
  return (
    <>
      <SiteHeader />
      <main className="page-shell min-h-[75vh] py-10 sm:py-14">
        <div className="clay-card grid min-h-[420px] animate-pulse place-items-center bg-[#f3f5ed] p-8 text-[#718276]">
          Finding your plant details…
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

function CareCard({ icon, title, text, tone }) {
  return (
    <article className="clay-card rounded-[22px] p-4">
      <span className={`mb-3 grid h-10 w-10 place-items-center rounded-2xl ${tone}`}>{icon}</span>
      <h3 className="m-0 text-sm font-extrabold">{title}</h3>
      <p className="mb-0 mt-2 text-sm leading-5 text-[#718276]">{text}</p>
    </article>
  );
}
