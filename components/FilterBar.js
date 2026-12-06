"use client";

import {
  Flower2,
  Filter,
  Leaf,
  RotateCcw,
  Sprout,
  Sun,
} from "lucide-react";

const types = [
  { name: "All", Icon: Sprout },
  { name: "Indoor", Icon: Leaf },
  { name: "Outdoor", Icon: Sun },
  { name: "Flowering", Icon: Flower2 },
  { name: "Succulent", Icon: Sprout },
];

const colors = [
  { name: "All", value: null },
  { name: "Green", value: "#70a978" },
  { name: "Red", value: "#e87878" },
  { name: "Pink", value: "#e998b5" },
  { name: "Yellow", value: "#e5bd4d" },
  { name: "White", value: "#fff" },
  { name: "Purple", value: "#a68ac8" },
];

export default function FilterBar({ filters, onChange, onReset, nurseries, hasLocation }) {
  return (
    <div className="clay-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#fce4ec] text-[#a75c75]">
            <Filter size={19} aria-hidden="true" />
          </span>
          <div>
            <h3 className="m-0 font-extrabold">Find your kind of green</h3>
            <p className="m-0 mt-0.5 text-xs text-[#718276]">A few little filters go a long way</p>
          </div>
        </div>
        <button className="clay-btn min-h-10 px-4 py-2 text-sm" type="button" onClick={onReset}>
          <RotateCcw size={15} aria-hidden="true" />
          Reset filters
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr_0.9fr]">
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718276]">Plant type</legend>
          <div className="flex flex-wrap gap-2">
            {types.map(({ name, Icon }) => (
              <button
                key={name}
                type="button"
                aria-pressed={filters.type === name}
                onClick={() => onChange({ ...filters, type: name })}
                className={`clay-btn min-h-10 px-3 py-2 text-sm ${filters.type === name ? "clay-btn-primary" : ""}`}
              >
                <Icon size={15} aria-hidden="true" />
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718276]">Flower & foliage color</legend>
          <div className="flex flex-wrap items-center gap-2">
            {colors.map(({ name, value }) => (
              <button
                key={name}
                type="button"
                aria-label={`Filter by ${name} color`}
                aria-pressed={filters.color === name}
                onClick={() => onChange({ ...filters, color: name })}
                className={`flex h-10 items-center gap-2 rounded-full border px-3 text-sm font-bold transition ${filters.color === name ? "border-[#1b4332] bg-[#e8f5e9] ring-2 ring-[#9abc9d]" : "border-white bg-[#f5f7ef] shadow-[inset_2px_2px_5px_#dfe5da,inset_-2px_-2px_5px_white]"}`}
              >
                {value ? <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: value }} /> : <Flower2 size={13} aria-hidden="true" />}
                <span className="sr-only sm:not-sr-only">{name}</span>
              </button>
            ))}
          </div>
        </fieldset>

        <div>
          <label className="mb-3 flex items-center justify-between gap-3 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718276]" htmlFor="max-price">
            <span>Max price</span>
            <span className="rounded-full bg-[#fff1d8] px-3 py-1 text-sm normal-case tracking-normal text-[#805728]">
              Rs. {Number(filters.maxPrice).toLocaleString("en-PK")}
            </span>
          </label>
          <input
            id="max-price"
            className="w-full accent-[#1b4332]"
            type="range"
            min="200"
            max="5000"
            step="100"
            value={filters.maxPrice}
            onChange={(event) => onChange({ ...filters, maxPrice: Number(event.target.value) })}
          />
          <div className="mt-1 flex justify-between text-xs text-[#718276]">
            <span>Rs. 200</span>
            <span>Rs. 5,000</span>
          </div>
        </div>
        </div>
        <div className="mt-6 grid gap-4 border-t border-[#e7eee2] pt-5 sm:grid-cols-2">
          <label className="grid gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718276]" htmlFor="nursery-filter">
            <span>Nursery</span>
            <select
              className="clay-input text-sm normal-case tracking-normal"
              id="nursery-filter"
              value={filters.nurseryId}
              onChange={(event) => onChange({ ...filters, nurseryId: event.target.value })}
            >
              <option value="">All nurseries</option>
              {nurseries.map((nursery) => (
                <option key={nursery.id} value={nursery.id}>
                  {nursery.name}{hasLocation && Number.isFinite(nursery.distance_km) ? ` · ${nursery.distance_km.toFixed(1)} km` : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-2 text-xs font-extrabold uppercase tracking-[0.12em] text-[#718276]" htmlFor="distance-radius">
            <span>Distance from your location</span>
            <select
              className="clay-input text-sm normal-case tracking-normal disabled:opacity-60"
              id="distance-radius"
              value={filters.radiusKm}
              onChange={(event) => onChange({ ...filters, radiusKm: event.target.value })}
              disabled={!hasLocation}
            >
              <option value="">Any distance</option>
              <option value="2">Within 2 km</option>
              <option value="5">Within 5 km</option>
              <option value="10">Within 10 km</option>
              <option value="20">Within 20 km</option>
              <option value="50">Within 50 km</option>
            </select>
            {!hasLocation && <span className="font-medium normal-case tracking-normal">Share your location or use the demo location to filter by distance.</span>}
          </label>
        </div>
    </div>
  );
}
