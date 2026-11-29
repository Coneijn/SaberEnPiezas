"use client";

import Link from "next/link";
import { CubeIcon } from "@/components/brand/CubeIcon";
import { SITE_CONFIG } from "@/config/site";
import { useCart } from "@/context/CartContext";

export function Header() {
  const { totalItems, openCart } = useCart();

  const whatsappUrl = `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    SITE_CONFIG.defaultWhatsAppMessage
  )}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <CubeIcon className="w-8 h-8" />
          <div>
            <p className="font-display font-bold leading-none text-indigo-950">
              {SITE_CONFIG.name}
            </p>
            <p className="mt-1 font-mono text-[10px] leading-none text-slate-500">
              {SITE_CONFIG.location}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          <Link href="/#productos" className="transition hover:text-indigo-950">
            Colección
          </Link>
          <Link href="/#cognicion-activa" className="transition hover:text-indigo-950">
            Cognición Activa
          </Link>
          <Link href="/#taller" className="transition hover:text-indigo-950">
            Nuestro Taller
          </Link>
          <Link href="/#contacto" className="transition hover:text-indigo-950">
            Escuelas y Contacto
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-salvia-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-salvia-700"
          >
            <span>Mesa Pedagógica</span>
            <span className="hidden lg:inline font-mono text-[11px] opacity-80">· WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={openCart}
            aria-label="Abrir carrito de compras"
            className="relative inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-indigo-950 shadow-xs transition hover:border-indigo-950 hover:bg-slate-50 cursor-pointer"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4 text-indigo-950"
              aria-hidden="true"
            >
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span className="hidden sm:inline">Carrito</span>
            {totalItems > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-950 px-1.5 font-mono text-[11px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}