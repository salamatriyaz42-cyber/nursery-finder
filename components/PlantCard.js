"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin, Tag } from "lucide-react";

const colorDots = {
  Green: "#70a978",
  Red: "#e87878",
  Pink: "#e998b5",
  Yellow: "#e5bd4d",
  White: "#fff",
  Purple: "#a68ac8",
};

export default function PlantCard({ plant }) {
  const [imageSrc, setImageSrc] = useState(plant.imageUrl);

  return (
    <article className="clay-card overflow-hidden p-4 transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-[#e8f5e9]">
        <Image
          alt={`${plant.name} ${plant.variety}`}
          className="object-cover"
          fill
          onError={() => {
            if (imageSrc !== "/plant-placeholder.svg") setImageSrc("/plant-placeholder.svg");
          }}
          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
          src={imageSrc}
        />
        <span className="clay-badge absolute left-3 top-3">{plant.type}</span>
        <span className="absolute right-4 top-4 h-5 w-5 rounded-full border-2 border-white shadow" style={{ backgroundColor: colorDots[plant.color] || "#70a978" }} title={`${plant.color} plant`} />
      </div>
      <div className="px-1 pb-1 pt-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="m-0 text-lg font-extrabold leading-tight">{plant.name} · {plant.variety}</h3>
            <p className="mb-0 mt-1 text-sm italic text-[#708476]">{plant.botanical_name || "A lovely addition to your home"}</p>
          </div>
          <span className="shrink-0 rounded-2xl bg-[#fff1d8] px-3 py-2 text-sm font-extrabold text-[#805728]">
            Rs. {Number(plant.price).toLocaleString("en-PK")}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5" aria-label={`Available colors: ${plant.colors.join(", ")}`}>
          {plant.colors.map((color) => (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f7ef] px-2.5 py-1 text-xs font-bold text-[#55705c]" key={color}>
              <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: colorDots[color] || "#70a978" }} />
              {color}
            </span>
          ))}
        </div>
        <p className="mb-4 mt-4 flex items-center gap-2 text-sm text-[#627a68]">
          <MapPin size={16} aria-hidden="true" />
          <span>{plant.nursery_name} · {plant.nursery_city}</span>
        </p>
        {Number.isFinite(plant.distance_km) && (
          <p className="mb-4 -mt-2 text-xs font-bold text-[#55705c]">
            {plant.distance_km.toFixed(1)} km away
          </p>
        )}
        <Link className="clay-btn w-full" href={`/plant/${plant.id}`}>
          <Tag size={16} aria-hidden="true" />
          View details
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
