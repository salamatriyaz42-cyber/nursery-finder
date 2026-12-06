"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle,
  Droplets,
  Leaf,
  MapPin,
  PlusCircle,
  Sparkles,
  Sun,
  Tag,
} from "lucide-react";
import PlantIllustration from "../../components/PlantIllustration";
import SiteFooter from "../../components/SiteFooter";
import SiteHeader from "../../components/SiteHeader";

async function readJson(response) {
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Something went wrong. Please try again.");
  return result;
}

export default function OwnerPage() {
  const [nurseries, setNurseries] = useState([]);
  const [plants, setPlants] = useState([]);
  const [selectedNurseryId, setSelectedNurseryId] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadNurseries() {
      setLoadError("");
      try {
        const result = await readJson(await fetch("/api/nurseries", { signal: controller.signal }));
        setNurseries(result.nurseries);
        if (result.nurseries[0]) setSelectedNurseryId(String(result.nurseries[0].id));
      } catch (error) {
        if (error.name !== "AbortError") setLoadError(error.message);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
    loadNurseries();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!selectedNurseryId) {
      return undefined;
    }
    const controller = new AbortController();
    async function loadPlants() {
      try {
        const result = await readJson(await fetch(`/api/plants?nurseryId=${selectedNurseryId}`, { signal: controller.signal }));
        setPlants(result.plants);
      } catch (error) {
        if (error.name !== "AbortError") setLoadError(error.message);
      }
    }
    loadPlants();
    return () => controller.abort();
  }, [selectedNurseryId]);

  async function addPlant(event) {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");
    setIsSaving(true);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    payload.price = Number(payload.price);
    payload.nurseryId = Number(payload.nurseryId);

    try {
      const result = await readJson(await fetch("/api/plants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }));
      setPlants((current) => [result.plant, ...current]);
      setSuccessMessage(`${result.plant.name} is now listed at ${result.plant.nursery_name}.`);
      form.reset();
      form.elements.nurseryId.value = String(result.plant.nursery_id);
      setSelectedNurseryId(String(result.plant.nursery_id));
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main>
        <section className="bg-[radial-gradient(ellipse_at_88%_15%,#fce4ec_0,transparent_30%),#f4f8f0] py-12 sm:py-16">
          <div className="page-shell">
            <span className="clay-badge bg-white"><Sparkles size={14} /> For Talagang&apos;s plant people</span>
            <h1 className="section-title mt-4 max-w-3xl text-[clamp(2.5rem,5vw,4.2rem)]">Let your next plant find its person.</h1>
            <p className="mb-0 mt-4 max-w-2xl text-lg leading-7 text-[#647b69]">
              Add a plant to your nursery&apos;s listing and help your neighbors discover something green to love.
            </p>
          </div>
        </section>

        <div className="page-shell grid items-start gap-7 py-10 lg:grid-cols-[1.08fr_0.92fr]">
          <section className="clay-card p-5 sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-[18px] bg-[#e8f5e9] text-[#397247]"><PlusCircle size={22} /></span>
              <div>
                <p className="eyebrow">Nursery owner portal</p>
                <h2 className="m-0 mt-1 text-2xl font-black">Add a plant</h2>
              </div>
            </div>

            {loadError && <p className="mb-5 rounded-2xl bg-[#fff0f0] p-4 text-sm font-semibold text-[#8b3c48]" role="alert">{loadError}</p>}
            {successMessage && <p className="mb-5 flex items-center gap-2 rounded-2xl bg-[#e8f5e9] p-4 text-sm font-bold text-[#315940]" role="status"><CheckCircle size={18} /> {successMessage}</p>}
            {formError && <p className="mb-5 rounded-2xl bg-[#fff0f0] p-4 text-sm font-semibold text-[#8b3c48]" role="alert">{formError}</p>}

            <form className="grid gap-4 sm:grid-cols-2" onSubmit={addPlant}>
              <label className="grid gap-2 text-sm font-bold sm:col-span-2" htmlFor="nurseryId">
                Your nursery
                <select
                  className="clay-input"
                  id="nurseryId"
                  name="nurseryId"
                  required
                  value={selectedNurseryId}
                  onChange={(event) => setSelectedNurseryId(event.target.value)}
                  disabled={isLoading || nurseries.length === 0}
                >
                  {isLoading && <option value="">Loading nurseries…</option>}
                  {!isLoading && nurseries.length === 0 && <option value="">No nurseries available</option>}
                  {nurseries.map((nursery) => <option key={nursery.id} value={nursery.id}>{nursery.name} · {nursery.area}</option>)}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-bold sm:col-span-2" htmlFor="plant-name">
                Plant name
                <input className="clay-input" id="plant-name" name="name" placeholder="e.g. Monstera Deliciosa" maxLength="100" required />
              </label>

              <label className="grid gap-2 text-sm font-bold" htmlFor="plant-type">
                Plant type
                <select className="clay-input" id="plant-type" name="type" defaultValue="Indoor" required>
                  <option>Indoor</option><option>Outdoor</option><option>Flowering</option><option>Succulent</option>
                </select>
              </label>
              <label className="grid gap-2 text-sm font-bold" htmlFor="plant-color">
                Flower / foliage color
                <select className="clay-input" id="plant-color" name="color" defaultValue="Green" required>
                  <option>Green</option><option>Red</option><option>Pink</option><option>Yellow</option><option>White</option><option>Purple</option>
                </select>
              </label>

              <label className="grid gap-2 text-sm font-bold sm:col-span-2" htmlFor="plant-price">
                Price (PKR)
                <span className="relative">
                  <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-bold text-[#718276]">Rs.</span>
                  <input className="clay-input pl-12" id="plant-price" name="price" type="number" min="0" max="1000000" step="1" placeholder="1200" required />
                </span>
              </label>

              <label className="grid gap-2 text-sm font-bold" htmlFor="plant-sunlight">
                Sunlight
                <span className="relative">
                  <Sun className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#a88745]" size={17} />
                  <input className="clay-input pl-11" id="plant-sunlight" name="sunlight" maxLength="300" placeholder="Bright, indirect light" required />
                </span>
              </label>
              <label className="grid gap-2 text-sm font-bold" htmlFor="plant-water">
                Watering
                <span className="relative">
                  <Droplets className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#5891aa]" size={17} />
                  <input className="clay-input pl-11" id="plant-water" name="water" maxLength="300" placeholder="When the top soil feels dry" required />
                </span>
              </label>

              <label className="grid gap-2 text-sm font-bold sm:col-span-2" htmlFor="plant-description">
                Description
                <textarea className="clay-input min-h-28 resize-y" id="plant-description" name="description" maxLength="1500" placeholder="Tell people what makes this plant special..." required />
              </label>

              <button className="clay-btn clay-btn-primary min-h-12 sm:col-span-2" type="submit" disabled={isSaving || isLoading || nurseries.length === 0}>
                <PlusCircle size={18} />
                {isSaving ? "Adding your plant…" : "Add plant to the garden"}
              </button>
            </form>
          </section>

          <aside className="lg:sticky lg:top-24">
            <div className="mb-5 flex items-end justify-between gap-3">
              <div>
                <p className="eyebrow">A peek at your shelf</p>
                <h2 className="m-0 mt-1 text-2xl font-black">Your listed plants</h2>
              </div>
              <span className="clay-badge bg-white"><Leaf size={14} /> {plants.length}</span>
            </div>
            <div className="grid gap-3">
              {plants.map((plant) => (
                <article className="clay-card flex items-center gap-4 p-4" key={plant.id}>
                  <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-[20px] bg-[#e8f5e9]">
                    <PlantIllustration color={plant.color} flowering={plant.type === "Flowering"} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 truncate font-extrabold">{plant.name}</h3>
                    <p className="mb-0 mt-1 flex items-center gap-1 text-xs text-[#718276]"><MapPin size={13} /> {plant.area}</p>
                    <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#fff1d8] px-2.5 py-1 text-xs font-extrabold text-[#805728]"><Tag size={12} /> Rs. {Number(plant.price).toLocaleString("en-PK")}</span>
                  </div>
                </article>
              ))}
              {!isLoading && plants.length === 0 && !loadError && (
                <div className="clay-card grid min-h-56 place-items-center p-7 text-center">
                  <div>
                    <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#fce4ec] text-[#a75c75]"><Leaf size={20} /></span>
                    <h3 className="mb-1 mt-3 font-extrabold">A fresh little start</h3>
                    <p className="m-0 text-sm leading-6 text-[#718276]">Your new listing will appear here as soon as you add it.</p>
                  </div>
                </div>
              )}
              {isLoading && <div className="clay-card h-24 animate-pulse bg-[#f3f5ed]" />}
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
