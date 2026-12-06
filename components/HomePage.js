"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  Crosshair,
  Flower2,
  Leaf,
  MapPin,
  Navigation,
  Search,
  Sparkles,
  Store,
} from "lucide-react";
import FilterBar from "./FilterBar";
import MapBox from "./MapBox";
import PlantCard from "./PlantCard";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import { isValidCoordinates } from "../lib/geo";

const initialFilters = { type: "All", color: "All", maxPrice: 5000, nurseryId: "", radiusKm: "" };
const demoLocation = { lat: 32.9319, lng: 72.4197, source: "demo" };

async function readCollection(response, collectionName) {
  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response. Please try again.");
  }
  if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
  if (!result || !Array.isArray(result[collectionName])) {
    throw new Error(`The server returned an invalid ${collectionName} response.`);
  }
  return result;
}

export default function HomePage() {
  const [filters, setFilters] = useState(initialFilters);
  const [searchText, setSearchText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [plants, setPlants] = useState([]);
  const [nurseries, setNurseries] = useState([]);
  const [plantTotal, setPlantTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [plantError, setPlantError] = useState("");
  const [nurseryError, setNurseryError] = useState("");
  const [userLocation, setUserLocation] = useState(null);
  const [isLocating, setIsLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState("");

  const filterQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    if (filters.type !== "All") params.set("type", filters.type);
    if (filters.color !== "All") params.set("color", filters.color);
    params.set("maxPrice", String(filters.maxPrice));
    if (filters.nurseryId) params.set("nurseryId", String(filters.nurseryId));
    if (userLocation) {
      params.set("lat", String(userLocation.lat));
      params.set("lng", String(userLocation.lng));
      if (filters.radiusKm) params.set("radiusKm", filters.radiusKm);
    }
    return params.toString();
  }, [filters, searchQuery, userLocation]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setIsLoading(true);
      setPlantError("");
      try {
        const result = await readCollection(
          await fetch(`/api/plants?${filterQuery}`, { signal: controller.signal }),
          "plants",
        );
        setPlants(result.plants);
        setPlantTotal(Number.isFinite(result.total) ? result.total : result.plants.length);
      } catch (error) {
        if (error.name !== "AbortError") setPlantError(error.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [filterQuery]);

  useEffect(() => {
    const controller = new AbortController();
    async function loadNurseries() {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set("search", searchQuery);
        if (filters.type !== "All") params.set("type", filters.type);
        if (filters.color !== "All") params.set("color", filters.color);
        params.set("maxPrice", String(filters.maxPrice));
        if (userLocation) {
          params.set("lat", String(userLocation.lat));
          params.set("lng", String(userLocation.lng));
          if (filters.radiusKm) params.set("radiusKm", filters.radiusKm);
        }
        const result = await readCollection(
          await fetch(`/api/nurseries?${params}`, { signal: controller.signal }),
          "nurseries",
        );
        setNurseries(result.nurseries);
        setNurseryError("");
      } catch (error) {
        if (error.name !== "AbortError") setNurseryError(error.message);
      }
    }
    loadNurseries();
    return () => controller.abort();
  }, [userLocation, filters.radiusKm, filters.type, filters.color, filters.maxPrice, searchQuery]);

  function applyLocation(location) {
    setUserLocation(location);
    setLocationMessage(
      location.source === "demo"
        ? "Demo location active: Talagang. Nurseries are sorted by distance."
        : "Your live location is active. Nurseries are sorted by distance.",
    );
    try {
      window.sessionStorage.setItem("nursery-finder-location", JSON.stringify(location));
    } catch {
      setLocationMessage("Location is active, but could not be saved for plant details in this browser session.");
    }
    document.getElementById("nurseries")?.scrollIntoView({ behavior: "smooth" });
  }

  function locateMe() {
    setLocationMessage("");
    if (!navigator.geolocation) {
      setLocationMessage("Location is not supported by this browser. You can try the demo location instead.");
      return;
    }

    setIsLocating(true);
    try {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          if (!isValidCoordinates(coords.latitude, coords.longitude)) {
            setLocationMessage("Your browser returned an invalid location. You can try the demo location instead.");
            setIsLocating(false);
            return;
          }
          applyLocation({ lat: coords.latitude, lng: coords.longitude, source: "live" });
          setIsLocating(false);
        },
        (error) => {
          const message =
            error.code === error.PERMISSION_DENIED
              ? "Location permission was blocked. Allow location access in your browser, or use the demo location to try the finder."
              : error.code === error.POSITION_UNAVAILABLE
                ? "Your location could not be determined right now. You can try again or use the demo location."
                : "Location took too long to respond. Please try again or use the demo location.";
          setLocationMessage(message);
          setIsLocating(false);
        },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
      );
    } catch {
      setLocationMessage("Location could not be started. You can try again or use the demo location.");
      setIsLocating(false);
    }
  }

  function useDemoLocation() {
    applyLocation(demoLocation);
  }

  function submitSearch(event) {
    event.preventDefault();
    setSearchQuery(searchText.trim());
  }

  function resetFilters() {
    setFilters(initialFilters);
    setSearchText("");
    setSearchQuery("");
  }

  function filterByNursery(nurseryId) {
    setFilters((current) => ({ ...current, nurseryId: String(nurseryId) }));
    document.getElementById("plants")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <>
      <SiteHeader onNearMe={locateMe} />
      <main>
        <section className="overflow-hidden bg-[radial-gradient(ellipse_at_75%_5%,#fce4ec_0,transparent_31%),radial-gradient(ellipse_at_8%_50%,#e1f5fe_0,transparent_34%),#fffdf7]">
          <div className="page-shell grid min-h-[550px] items-center gap-10 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div className="relative z-10">
              <span className="clay-badge mb-5 bg-white/80">
                <Sparkles size={14} aria-hidden="true" />
                A little more green, right around the corner
              </span>
              <h1 className="m-0 max-w-[650px] text-[clamp(2.8rem,6.1vw,5.25rem)] font-black leading-[0.98] tracking-[-0.065em] text-[#1b4332]">
                Find your next <span className="text-[#65966b]">happy</span> plant.
              </h1>
              <p className="mt-6 max-w-[530px] text-lg leading-8 text-[#647b69]">
                Meet Talagang&apos;s lovely local nurseries and bring home a plant that feels like you.
              </p>
              <form className="clay-card mt-7 flex flex-col gap-2 p-2.5 sm:flex-row" onSubmit={submitSearch}>
                <label className="flex min-h-[50px] flex-1 items-center gap-3 px-3">
                  <Search className="shrink-0 text-[#65806b]" size={20} aria-hidden="true" />
                  <span className="sr-only">Search plants or Talagang areas</span>
                  <input
                    className="w-full border-0 bg-transparent text-sm outline-none placeholder:text-[#87968c]"
                    placeholder="Try monstera, Talagang, or Chakwal..."
                    value={searchText}
                    onChange={(event) => setSearchText(event.target.value)}
                  />
                </label>
                <button className="clay-btn clay-btn-primary px-6" type="submit">
                  <Search size={17} aria-hidden="true" />
                  Search
                </button>
              </form>
              <div className="mt-6 flex flex-wrap gap-3">
                <a className="clay-btn clay-btn-primary" href="#plants">Explore plants <ArrowDown size={16} aria-hidden="true" /></a>
                <a className="clay-btn" href="#nurseries"><MapPin size={16} aria-hidden="true" /> Find a nursery</a>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <button className="clay-btn clay-btn-primary" type="button" onClick={locateMe} disabled={isLocating}>
                  <Navigation size={17} aria-hidden="true" />
                  {isLocating ? "Finding your location…" : "Find Nearest Nurseries (Live Location)"}
                </button>
                <button className="clay-btn" type="button" onClick={useDemoLocation}>
                  <Crosshair size={16} aria-hidden="true" /> Use Demo Location
                </button>
              </div>
              {locationMessage && (
                <p className="mt-3 max-w-xl rounded-2xl bg-white/80 px-4 py-3 text-sm font-semibold text-[#55705c]" role="status">
                  {locationMessage}
                </p>
              )}
            </div>
            <div className="relative mx-auto w-full max-w-[470px]">
              <div className="absolute -left-3 top-8 h-28 w-28 rounded-full bg-[#fce4ec] blur-2xl" />
              <div className="absolute -right-5 bottom-8 h-36 w-36 rounded-full bg-[#d9efe1] blur-2xl" />
              <div className="clay-card relative rotate-2 bg-[#eef6e9] p-5 sm:p-8">
                <div className="absolute right-8 top-8 rotate-[-8deg] rounded-[20px] bg-white/90 p-3 shadow-lg">
                  <span className="block text-[10px] font-black uppercase tracking-widest text-[#7b927e]">Grow good days</span>
                  <span className="mt-1 flex items-center gap-1 text-sm font-extrabold text-[#315940]"><Leaf size={15} /> one leaf at a time</span>
                </div>
                <div className="grid min-h-[315px] place-items-center rounded-[25px] bg-[radial-gradient(circle_at_50%_42%,#fffdf7_0,#e6f3e4_64%)]">
                  <HeroPlant />
                </div>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <span className="clay-badge bg-[#fce4ec]"><Flower2 size={14} /> Fresh finds</span>
                  <span className="clay-badge bg-[#e1f5fe]"><MapPin size={14} /> Local shops</span>
                </div>
              </div>
              <div className="clay-card absolute -bottom-5 -left-2 flex items-center gap-3 bg-[#fffdf7] p-4 sm:-left-9">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#fce4ec] text-[#a75c75]"><Sparkles size={20} /></span>
                <div><p className="m-0 text-lg font-black">{plantTotal || "10"}+</p><p className="m-0 text-xs text-[#718276]">plants to love</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="page-shell -mt-2 grid gap-3 sm:grid-cols-3">
          <StatCard icon={<Leaf size={19} />} value={plantTotal || "10"} label="plants to discover" tone="mint" />
          <StatCard icon={<Store size={19} />} value={nurseries.length || "4"} label="neighborhood nurseries" tone="pink" />
          <StatCard icon={<MapPin size={19} />} value="Talagang" label="your city, a little greener" tone="blue" />
        </section>

        <section className="page-shell section-space" id="plants">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Good things are growing</p>
              <h2 className="section-title">Plants with personality</h2>
            </div>
            <p className="m-0 max-w-sm text-sm leading-6 text-[#718276]">
              Handpicked from independent neighborhood nurseries, ready to find a place in your home.
            </p>
          </div>
          <FilterBar filters={filters} onChange={setFilters} onReset={resetFilters} nurseries={nurseries} hasLocation={Boolean(userLocation)} />
          {filters.nurseryId && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#e8f5e9] px-4 py-3 text-sm font-semibold text-[#315940]">
              Showing plants from {nurseries.find((nursery) => String(nursery.id) === filters.nurseryId)?.name || "selected nursery"}
              <button className="underline underline-offset-2" onClick={() => setFilters({ ...filters, nurseryId: "" })} type="button">Clear shop filter</button>
            </div>
          )}
          {plantError && <p className="mt-6 rounded-2xl bg-[#fff0f0] p-4 text-sm font-semibold text-[#8b3c48]" role="alert">{plantError}</p>}
          {isLoading ? (
            <div className="grid gap-5 pt-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 4 }, (_, index) => <div key={index} className="clay-card h-[390px] animate-pulse bg-[#f4f5ee]" />)}
            </div>
          ) : plants.length ? (
            <div className="grid gap-5 pt-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {plants.map((plant) => <PlantCard key={plant.id} plant={plant} />)}
            </div>
          ) : !plantError ? (
            <div className="clay-card mt-7 grid min-h-64 place-items-center p-8 text-center">
              <div>
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#e8f5e9] text-[#42734e]"><Leaf size={24} /></span>
                <h3 className="mb-2 mt-4 text-xl font-extrabold">No plants found just yet</h3>
                <p className="mb-4 text-sm text-[#718276]">Try a different search or reset your filters for more leafy options.</p>
                <button className="clay-btn" type="button" onClick={resetFilters}>Reset and explore</button>
              </div>
            </div>
          ) : null}
          <div className="mt-7 text-center">
            <span className="clay-badge bg-white"><Sparkles size={14} /> {plants.length} {plants.length === 1 ? "lovely plant" : "lovely plants"} to browse</span>
          </div>
        </section>

        <section className="bg-[#f3f7ef] py-16" id="nurseries">
          <div className="page-shell">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow">Rooted in your neighborhood</p>
                <h2 className="section-title">Meet your local nurseries</h2>
              </div>
              <span className="clay-badge bg-white"><MapPin size={15} /> Talagang, Pakistan</span>
            </div>
            {nurseryError && <p className="mb-5 rounded-2xl bg-[#fff0f0] p-4 text-sm font-semibold text-[#8b3c48]" role="alert">{nurseryError}</p>}
            <MapBox nurseries={nurseries} onFilterShop={filterByNursery} userLocation={userLocation} />
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <p className="m-0 text-sm text-[#718276]">Call ahead to confirm availability and seasonal opening times.</p>
              <a className="clay-btn" href="/owner">Own a nursery? Join the garden <ArrowRight size={16} /></a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

function StatCard({ icon, value, label, tone }) {
  const tones = { mint: "bg-[#e8f5e9]", pink: "bg-[#fce4ec]", blue: "bg-[#e1f5fe]" };
  return (
    <div className="clay-card flex items-center gap-4 p-4">
      <span className={`grid h-12 w-12 place-items-center rounded-[18px] ${tones[tone]}`}>{icon}</span>
      <div>
        <p className="m-0 text-lg font-black leading-tight">{value}</p>
        <p className="m-0 mt-1 text-xs font-semibold text-[#718276]">{label}</p>
      </div>
    </div>
  );
}

function HeroPlant() {
  return (
    <svg aria-hidden="true" className="h-[270px] w-[270px] max-w-full" viewBox="0 0 280 280" fill="none">
      <ellipse cx="142" cy="252" rx="72" ry="12" fill="#afc7aa" opacity=".38" />
      <path d="M96 174h92l-13 65c-1 6-7 10-13 10h-40c-6 0-12-4-13-10l-13-65Z" fill="#e99d8d" />
      <path d="M91 170c0-6 4-10 10-10h82c6 0 10 4 10 10v12H91v-12Z" fill="#f3b4a1" />
      <path d="M140 160c-4-49 2-88 4-124" stroke="#487e55" strokeWidth="9" strokeLinecap="round" />
      <path d="M141 112c-42 2-68-15-72-49 37-6 65 10 72 49Z" fill="#7cac70" />
      <path d="M145 92c7-37 30-58 67-58 1 36-22 56-67 58Z" fill="#a8cc94" />
      <path d="M140 143c-38 0-59-15-63-45 33-4 57 10 63 45Z" fill="#b9d8a7" />
      <path d="M146 133c9-31 31-46 64-41-6 31-27 46-64 41Z" fill="#669b68" />
      <path d="M75 64c19 15 39 29 64 43M206 37c-18 20-37 36-60 51M80 99c22 12 41 25 57 42M210 92c-24 10-45 25-62 42" stroke="#edf7e9" strokeWidth="3" strokeLinecap="round" opacity=".8" />
      <g transform="translate(145 36)">
        <path d="M0-19c-13-18-28-6-17 7-19-4-22 14-2 17-9 16 4 25 16 9 10 16 25 6 16-9 19-4 15-21-3-18 11-12-5-23-10-6Z" fill="#f3a5bd" stroke="white" strokeWidth="3" />
        <circle r="7" fill="#f5c955" />
      </g>
      <path d="M115 200h51" stroke="#f8d7c8" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
