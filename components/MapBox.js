"use client";

import { useEffect, useRef, useState } from "react";
import { Clock3, MapPin, Navigation, Phone, Star, Store } from "lucide-react";
import { importLibrary, setOptions } from "@googlemaps/js-api-loader";
import { isValidCoordinates } from "../lib/geo";

let googleMapsPromise;
const demoLocation = { lat: 32.9319, lng: 72.4197 };

function loadGoogleMaps(apiKey) {
  if (!googleMapsPromise) {
    googleMapsPromise = Promise.resolve().then(() => {
      setOptions({ key: apiKey, v: "weekly" });
      return Promise.all([
        importLibrary("maps"),
        importLibrary("core"),
        importLibrary("marker"),
      ]).then(([mapsLibrary, coreLibrary, markerLibrary]) => ({
        mapsLibrary,
        coreLibrary,
        markerLibrary,
      }));
    });
  }
  return googleMapsPromise;
}

function StaticMapFallback() {
  return (
    <div className="map-canvas relative grid place-items-center p-8 text-center">
      <div className="max-w-xs rounded-[28px] border border-white/80 bg-white/80 p-6 shadow-xl backdrop-blur">
        <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#fce4ec] text-[#a75c75]">
          <MapPin size={23} aria-hidden="true" />
        </span>
        <h3 className="m-0 font-extrabold">Your nursery map will bloom here</h3>
        <p className="mb-0 mt-2 text-sm leading-6 text-[#687e6f]">
          Add <code className="rounded bg-[#edf4e9] px-1.5 py-0.5">NEXT_PUBLIC_GOOGLE_MAPS_API_KEY</code> to
          your <code>.env.local</code> file to enable Google Maps.
        </p>
      </div>
      <span className="absolute left-[17%] top-[20%] grid h-9 w-9 place-items-center rounded-full bg-[#f4c7d4] text-[#80445a] shadow-lg"><MapPin size={17} aria-hidden="true" /></span>
      <span className="absolute bottom-[18%] right-[20%] grid h-9 w-9 place-items-center rounded-full bg-[#c4dfc3] text-[#28583b] shadow-lg"><MapPin size={17} aria-hidden="true" /></span>
    </div>
  );
}

export default function MapBox({ nurseries, onFilterShop, userLocation }) {
  const mapElement = useRef(null);
  const [mapError, setMapError] = useState("");
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY?.trim() || "";

  useEffect(() => {
    const mapNode = mapElement.current;
    if (!apiKey || !mapNode) return undefined;
    let cancelled = false;
    const currentLocation =
      userLocation &&
      isValidCoordinates(Number(userLocation.lat), Number(userLocation.lng))
        ? { lat: Number(userLocation.lat), lng: Number(userLocation.lng) }
        : null;

    loadGoogleMaps(apiKey)
      .then(({ mapsLibrary, coreLibrary, markerLibrary }) => {
        if (cancelled || !mapNode.isConnected) return;
        const validNurseries = nurseries.filter((nursery) =>
          isValidCoordinates(Number(nursery.lat), Number(nursery.lng)),
        );
        const center = currentLocation || demoLocation;
        const map = new mapsLibrary.Map(mapNode, {
          center,
          zoom: currentLocation ? 12 : 10,
          mapId: "DEMO_MAP_ID",
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: true,
        });
        const bounds = new coreLibrary.LatLngBounds();
        validNurseries.forEach((nursery) => {
          const position = { lat: Number(nursery.lat), lng: Number(nursery.lng) };
          bounds.extend(position);
          const marker = new markerLibrary.AdvancedMarkerElement({
            map,
            position,
            title: Number.isFinite(nursery.distance_km)
              ? `${nursery.name} · ${nursery.distance_km.toFixed(1)} km away`
              : nursery.name,
          });
          const content = document.createElement("div");
          const name = document.createElement("strong");
          name.textContent = nursery.name;
          const details = document.createElement("p");
          details.textContent = [
            nursery.address,
            Number.isFinite(nursery.distance_km)
              ? `${nursery.distance_km.toFixed(1)} km away`
              : "",
          ]
            .filter(Boolean)
            .join(" · ");
          const directions = document.createElement("a");
          directions.href = `https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`;
          directions.target = "_blank";
          directions.rel = "noreferrer";
          directions.textContent = "Get directions";
          content.append(name, details, directions);
          const infoWindow = new mapsLibrary.InfoWindow({ content });
          marker.addListener("click", () => infoWindow.open({ map, anchor: marker }));
        });
        if (currentLocation) {
          const position = currentLocation;
          bounds.extend(position);
          const marker = new markerLibrary.AdvancedMarkerElement({
            map,
            position,
            title: userLocation.source === "demo" ? "Demo location" : "Your location",
            zIndex: 1000,
          });
          const content = document.createElement("div");
          content.textContent =
            userLocation.source === "demo" ? "Demo location · Talagang" : "Your location";
          const infoWindow = new mapsLibrary.InfoWindow({ content });
          marker.addListener("click", () => infoWindow.open({ map, anchor: marker }));
        }
        if (currentLocation) {
          map.setCenter(currentLocation);
        } else if (validNurseries.length > 0) {
          map.fitBounds(bounds, 48);
        }
      })
      .catch((error) => {
        console.error("Google Maps failed to load:", error);
        if (!cancelled) setMapError("The live map could not be loaded. Please check the Maps API key and try again.");
      });

    return () => {
      cancelled = true;
    };
  }, [apiKey, nurseries, userLocation]);

  const directionsUrl = (nursery) =>
    `https://www.google.com/maps/dir/?api=1&destination=${nursery.lat},${nursery.lng}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="grid gap-3">
        {nurseries.map((nursery) => (
          <article className="clay-card p-5" key={nursery.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#e8f5e9] text-[#397247]">
                  <Store size={20} aria-hidden="true" />
                </span>
                <div>
                  <h3 className="m-0 text-base font-extrabold">{nursery.name}</h3>
                  <p className="m-0 mt-1 flex items-center gap-1 text-sm text-[#718276]">
                    <MapPin size={14} aria-hidden="true" /> {nursery.area}
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded-full bg-[#fff1d8] px-2.5 py-1 text-xs font-extrabold text-[#805728]">
                <Star size={13} fill="currentColor" aria-hidden="true" /> {Number(nursery.rating).toFixed(1)}
              </span>
            </div>
            {Number.isFinite(nursery.distance_km) && (
              <p className="mb-0 mt-3 inline-flex rounded-full bg-[#e8f5e9] px-3 py-1.5 text-xs font-extrabold text-[#315940]">
                {nursery.distance_km.toFixed(1)} km away
              </p>
            )}
            <p className="mb-2 mt-4 text-sm leading-5 text-[#627a68]">{nursery.address}</p>
            <div className="grid gap-2 text-sm text-[#627a68] sm:grid-cols-2">
              <a className="flex items-center gap-2 hover:text-[#1b4332]" href={`tel:${nursery.phone}`}>
                <Phone size={15} aria-hidden="true" /> {nursery.phone}
              </a>
              <p className="m-0 flex items-center gap-2">
                <Clock3 size={15} aria-hidden="true" /> {nursery.open_hours}
              </p>
            </div>
            <button className="clay-btn mt-4 w-full text-sm" type="button" onClick={() => onFilterShop(nursery.id)}>
              <MapPin size={15} aria-hidden="true" /> Filter by this shop
            </button>
            <a className="clay-btn mt-2 w-full text-sm" href={directionsUrl(nursery)} target="_blank" rel="noreferrer">
              <Navigation size={15} aria-hidden="true" /> Get directions
            </a>
          </article>
        ))}
        {nurseries.length === 0 && (
          <div className="clay-card grid min-h-56 place-items-center p-6 text-center text-[#718276]">
            No nurseries match this search or distance. Try clearing a filter.
          </div>
        )}
      </div>

      <div className="clay-card min-h-[430px] p-3">
        {apiKey ? (
          <div className="relative h-full min-h-[400px]">
            <div className="map-canvas" ref={mapElement} aria-label="Map showing city plant nurseries" />
            {mapError && <p className="absolute inset-x-4 bottom-4 rounded-2xl bg-white/95 p-4 text-sm text-[#8b3c48] shadow-lg">{mapError}</p>}
          </div>
        ) : (
          <StaticMapFallback />
        )}
      </div>
    </div>
  );
}
