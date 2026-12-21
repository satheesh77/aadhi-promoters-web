"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Building2,
  ChevronDown,
  ChevronRight,
  FolderKanban,
  Home,
  Mail,
  MapPin,
  Menu,
  Phone,
  ShieldCheck,
  Sparkles,
  Trees,
  X,
} from "lucide-react";
import { AadhiLogo } from "@/components/AadhiLogo";
import { EnquireModal } from "@/components/EnquireModal";
import { BRAND_CONTACT, HEADER_NAV_ITEMS } from "@/lib/brand";
import { PROPERTY_MENU_CATEGORIES } from "@/lib/property-categories";

export interface HeaderProjectItem {
  id: string;
  title: string;
  slug: string | null;
  location: string;
  category: string;
  status: string;
}

const CATEGORY_ICONS: Record<string, typeof Home> = {
  residential: Home,
  commercial: Building2,
  more: Trees,
};

export function SiteHeader({ projects = [] }: { projects?: HeaderProjectItem[] }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobilePropsOpen, setMobilePropsOpen] = useState(false);
  const [propertiesMenuOpen, setPropertiesMenuOpen] = useState(false);
  const [activeCategorySlug, setActiveCategorySlug] = useState<string>("residential");
  const [enquireOpen, setEnquireOpen] = useState(false);
  const [fetchedProjects, setFetchedProjects] = useState<HeaderProjectItem[] | null>(null);
  const liveProjects = fetchedProjects ?? projects;

  useEffect(() => {
    const refreshProjects = async () => {
      try {
        const res = await fetch("/api/properties", { cache: "no-store" });
        if (!res.ok) return;
        const json = await res.json();
        if (Array.isArray(json.data)) {
          setFetchedProjects(
            json.data.map((p: HeaderProjectItem) => ({
              id: p.id,
              title: p.title,
              slug: p.slug,
              location: p.location,
              category: p.category,
              status: p.status,
            }))
          );
        }
      } catch {
        // Ignore transient network errors during background sync
      }
    };

    const handler = () => {
      void refreshProjects();
    };
    window.addEventListener("aadhi-properties-updated", handler);
    return () => window.removeEventListener("aadhi-properties-updated", handler);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const activeCategory =
    PROPERTY_MENU_CATEGORIES.find((c) => c.slug === activeCategorySlug) ??
    PROPERTY_MENU_CATEGORIES[0];

  return (
    <>
      <header className="sticky top-0 z-40 w-full shadow-sm">
        {/* Top Blue Corporate Utility Bar */}
        <div className="bg-[#086FB3] text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-medium text-white">
                <MapPin className="h-3.5 w-3.5 text-[#FDE68A]" />
                Coimbatore &middot; Tamil Nadu
              </span>
              <span className="hidden items-center gap-1.5 text-sky-100 md:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-[#FDE68A]" />
                {BRAND_CONTACT.tagline}
              </span>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                className="inline-flex items-center gap-1.5 font-medium text-white transition-colors hover:text-sky-100"
              >
                <Phone className="h-3.5 w-3.5 text-[#FDE68A]" />
                {BRAND_CONTACT.phone}
              </a>
              <a
                href={`mailto:${BRAND_CONTACT.email}`}
                className="hidden items-center gap-1.5 text-sky-100 transition-colors hover:text-white sm:inline-flex"
              >
                <Mail className="h-3.5 w-3.5 text-sky-200" />
                {BRAND_CONTACT.email}
              </a>
              <a
                href={BRAND_CONTACT.website}
                target="_blank"
                rel="noreferrer"
                className="hidden text-sky-100/90 transition-colors hover:text-white lg:inline"
              >
                aadhipromotors.com
              </a>
            </div>
          </div>
        </div>

        {/* Main White Corporate Navigation Bar */}
        <div className="border-b border-slate-200/90 bg-white shadow-xs">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:px-8">
            <Link
              href="/"
              aria-label="Aadhi Promoters Home"
              className="flex items-center focus:outline-none"
            >
              <AadhiLogo variant="dark" size="md" />
            </Link>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-1 lg:flex"
            >
              {HEADER_NAV_ITEMS.map((item) => {
                const active = isActive(item.href);

                if (item.href === "/properties") {
                  return (
                    <div
                      key={item.href}
                      className="relative"
                      onMouseEnter={() => setPropertiesMenuOpen(true)}
                      onMouseLeave={() => setPropertiesMenuOpen(false)}
                    >
                      <Link
                        href={item.href}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors ${
                          active || propertiesMenuOpen
                            ? "bg-sky-50 font-semibold text-[#086FB3]"
                            : "text-slate-700 hover:bg-slate-50 hover:text-[#086FB3]"
                        }`}
                      >
                        {item.label}
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            propertiesMenuOpen ? "rotate-180 text-[#086FB3]" : ""
                          }`}
                        />
                      </Link>

                      {/* Unified Rounded Three-Column Properties Mega Dropdown */}
                      {propertiesMenuOpen && (
                        <div className="absolute -left-24 top-full w-[760px] max-w-[calc(100vw-2rem)] pt-2.5 xl:-left-12">
                          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-[#0F2942]/15">
                            {/* Top Brand Accent Bar */}
                            <div className="h-1 w-full bg-gradient-to-r from-[#0F2942] via-[#086FB3] to-[#E58B24]" />

                            <div className="grid grid-cols-12">
                              {/* Left Category Rail */}
                              <div className="col-span-4 border-r border-slate-100 bg-slate-50/80 p-2.5">
                                <p className="px-3 pb-2 pt-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                  Categories
                                </p>
                                <div className="space-y-1">
                                  {PROPERTY_MENU_CATEGORIES.map((category) => {
                                    const isCatActive =
                                      activeCategory.slug === category.slug;
                                    const Icon =
                                      CATEGORY_ICONS[category.slug] ?? Building2;
                                    return (
                                      <Link
                                        key={category.slug}
                                        href={category.href}
                                        onMouseEnter={() =>
                                          setActiveCategorySlug(category.slug)
                                        }
                                        onFocus={() =>
                                          setActiveCategorySlug(category.slug)
                                        }
                                        onClick={() => setPropertiesMenuOpen(false)}
                                        className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition-all ${
                                          isCatActive
                                            ? "bg-white text-[#086FB3] shadow-xs ring-1 ring-slate-200/80"
                                            : "text-[#0F2942] hover:bg-white/70"
                                        }`}
                                      >
                                        <div className="flex items-center gap-2.5">
                                          <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                              isCatActive
                                                ? "bg-[#086FB3]/10 text-[#086FB3]"
                                                : "bg-slate-200/60 text-slate-600"
                                            }`}
                                          >
                                            <Icon className="h-4 w-4" />
                                          </span>
                                          <div>
                                            <span className="block text-[13px] font-semibold leading-tight">
                                              {category.label}
                                            </span>
                                            <span className="block text-[11px] font-normal text-slate-500">
                                              {category.subtitle}
                                            </span>
                                          </div>
                                        </div>
                                        <ChevronRight
                                          className={`h-4 w-4 shrink-0 transition-transform ${
                                            isCatActive
                                              ? "translate-x-0.5 text-[#086FB3]"
                                              : "text-slate-400"
                                          }`}
                                        />
                                      </Link>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Middle Subcategory Panel */}
                              <div className="col-span-4 flex flex-col justify-between p-3">
                                <div>
                                  <p className="px-3 pb-2 pt-0.5 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
                                    {activeCategory.label} Options
                                  </p>
                                  <div className="space-y-1">
                                    {activeCategory.items.map((sub) => (
                                      <Link
                                        key={sub.slug}
                                        href={sub.href}
                                        onClick={() => setPropertiesMenuOpen(false)}
                                        className="group flex items-center justify-between rounded-xl px-3 py-2 transition-colors hover:bg-sky-50/70"
                                      >
                                        <div>
                                          <span className="block text-[13px] font-semibold text-[#0F2942] group-hover:text-[#086FB3]">
                                            {sub.label}
                                          </span>
                                          <span className="block text-[11px] text-slate-500">
                                            {sub.subtitle}
                                          </span>
                                        </div>
                                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-[#086FB3] group-hover:opacity-100" />
                                      </Link>
                                    ))}
                                  </div>
                                </div>

                                <div className="mt-3 border-t border-slate-100 px-2 pt-2.5">
                                  <Link
                                    href="/properties"
                                    onClick={() => setPropertiesMenuOpen(false)}
                                    className="inline-flex w-full items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-[#086FB3] transition-colors hover:bg-[#086FB3] hover:text-white"
                                  >
                                    <span>View All Properties</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              </div>

                              {/* Right Projects Panel */}
                              <div className="col-span-4 flex flex-col justify-between border-l border-slate-100 bg-[#F8FAFC]/80 p-3">
                                <div>
                                  <div className="flex items-center justify-between px-3 pb-2 pt-0.5">
                                    <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#086FB3] uppercase">
                                      <FolderKanban className="h-3 w-3 text-[#E58B24]" />
                                      Projects
                                    </p>
                                    <span className="rounded-full bg-[#086FB3]/10 px-2 py-0.5 text-[10px] font-bold text-[#086FB3]">
                                      {liveProjects.length}
                                    </span>
                                  </div>

                                  {liveProjects.length === 0 ? (
                                    <p className="px-3 py-4 text-xs text-slate-500">
                                      New projects coming soon.
                                    </p>
                                  ) : (
                                    <div className="max-h-[230px] space-y-1 overflow-y-auto pr-0.5">
                                      {liveProjects.map((project) => (
                                        <Link
                                          key={project.id}
                                          href={`/properties/${project.slug || project.id}`}
                                          onClick={() => setPropertiesMenuOpen(false)}
                                          className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 transition-colors hover:bg-white hover:shadow-xs"
                                        >
                                          <div className="min-w-0">
                                            <span className="block truncate text-[13px] font-semibold text-[#0F2942] group-hover:text-[#086FB3]">
                                              {project.title}
                                            </span>
                                            <span className="block truncate text-[11px] text-slate-500">
                                              {project.location} &middot;{" "}
                                              {project.category || "Project"}
                                            </span>
                                          </div>
                                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:text-[#086FB3] group-hover:opacity-100" />
                                        </Link>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                <div className="mt-3 border-t border-slate-200/70 px-2 pt-2.5">
                                  <Link
                                    href="/properties"
                                    onClick={() => setPropertiesMenuOpen(false)}
                                    className="inline-flex w-full items-center justify-between rounded-xl bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#086FB3]"
                                  >
                                    <span>View All Projects</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`rounded-lg px-3.5 py-2 text-[14px] font-medium transition-colors ${
                      active
                        ? "bg-sky-50 font-semibold text-[#086FB3]"
                        : "text-slate-700 hover:bg-slate-50 hover:text-[#086FB3]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Buttons: Call Office + Admin Portal + Enquire Now CTA */}
            <div className="hidden items-center gap-2 lg:flex">
              <a
                href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                aria-label={`Call office at ${BRAND_CONTACT.phone}`}
                title={`Call Office: ${BRAND_CONTACT.phone}`}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:border-emerald-300 hover:bg-emerald-100"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                <span>{BRAND_CONTACT.phone}</span>
              </a>

              <Link
                href="/admin"
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive("/admin")
                    ? "border-[#0F2942] bg-[#0F2942] text-white"
                    : "border-slate-200 bg-slate-50 text-[#0F2942] hover:border-[#0F2942]/30 hover:bg-slate-100"
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#E58B24]" />
                Admin
              </Link>

              <button
                type="button"
                onClick={() => setEnquireOpen(true)}
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-[#086FB3] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#086FB3]/20 transition-all hover:bg-[#065A93] active:scale-[0.99]"
              >
                Enquire Now
              </button>
            </div>

            {/* Mobile Controls */}
            <div className="flex items-center gap-2 lg:hidden">
              <a
                href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                aria-label={`Call office at ${BRAND_CONTACT.phone}`}
                title={`Call Office: ${BRAND_CONTACT.phone}`}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <Phone className="h-3.5 w-3.5 text-emerald-600" />
                <span className="hidden sm:inline">{BRAND_CONTACT.phone}</span>
                <span className="sm:hidden">Call</span>
              </a>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-[#0F2942]"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#E58B24]" />
                Admin
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                className="rounded-xl border border-slate-200 p-2 text-[#0F2942] hover:bg-slate-50"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          {mobileOpen && (
            <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 lg:hidden">
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {HEADER_NAV_ITEMS.map((item) => {
                  const active = isActive(item.href);

                  if (item.href === "/properties") {
                    return (
                      <div key={item.href} className="space-y-1">
                        <div className="flex items-center justify-between rounded-xl px-3.5 py-2.5">
                          <Link
                            href="/properties"
                            onClick={() => setMobileOpen(false)}
                            className={`text-sm font-semibold ${
                              active ? "text-[#086FB3]" : "text-[#0F2942]"
                            }`}
                          >
                            Properties
                          </Link>
                          <button
                            type="button"
                            onClick={() => setMobilePropsOpen((prev) => !prev)}
                            aria-label="Toggle property categories"
                            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                          >
                            <ChevronDown
                              className={`h-4 w-4 transition-transform ${
                                mobilePropsOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        </div>

                        {mobilePropsOpen && (
                          <div className="ml-4 space-y-3 border-l-2 border-[#086FB3] pl-3 pb-2">
                            {PROPERTY_MENU_CATEGORIES.map((category) => (
                              <div key={category.slug} className="space-y-1">
                                <Link
                                  href={category.href}
                                  onClick={() => setMobileOpen(false)}
                                  className="block text-xs font-bold tracking-wider text-[#086FB3] uppercase"
                                >
                                  {category.label}
                                </Link>
                                <div className="space-y-1 pl-2">
                                  {category.items.map((sub) => (
                                    <Link
                                      key={sub.slug}
                                      href={sub.href}
                                      onClick={() => setMobileOpen(false)}
                                      className="block py-1 text-xs font-medium text-slate-700 hover:text-[#086FB3]"
                                    >
                                      {sub.label}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            ))}
                            {liveProjects.length > 0 && (
                              <div className="space-y-1 pt-1">
                                <Link
                                  href="/properties"
                                  onClick={() => setMobileOpen(false)}
                                  className="block text-xs font-bold tracking-wider text-[#E58B24] uppercase"
                                >
                                  Projects
                                </Link>
                                <div className="space-y-1 pl-2">
                                  {liveProjects.map((project) => (
                                    <Link
                                      key={project.id}
                                      href={`/properties/${project.slug || project.id}`}
                                      onClick={() => setMobileOpen(false)}
                                      className="block py-1 text-xs font-medium text-slate-700 hover:text-[#086FB3]"
                                    >
                                      {project.title}
                                    </Link>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  }

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#086FB3]/10 text-[#086FB3]"
                          : "text-[#0F2942] hover:bg-slate-50"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[11px] font-normal text-slate-400">
                        {item.href}
                      </span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setEnquireOpen(true);
                  }}
                  className="w-full rounded-xl bg-[#086FB3] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#065A93]"
                >
                  Enquire Now / Book Site Visit
                </button>
                <a
                  href={`tel:${BRAND_CONTACT.phone.replace(/\s+/g, "")}`}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-[#0F2942]"
                >
                  <Phone className="h-3.5 w-3.5 text-[#086FB3]" />
                  Call {BRAND_CONTACT.phone}
                </a>
              </div>
            </div>
          )}
        </div>
      </header>

      <EnquireModal open={enquireOpen} onClose={() => setEnquireOpen(false)} />
    </>
  );
}
