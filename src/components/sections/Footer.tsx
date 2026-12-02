import Link from "next/link";
import { CubeIcon } from "@/components/brand/CubeIcon";
import { ConCiencia } from "@/components/brand/ConCiencia";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-12 text-center text-xs text-slate-500">
      <div className="mx-auto max-w-6xl px-6 flex flex-col items-center justify-center gap-3">
        <CubeIcon className="w-7 h-7" />
        <p className="font-display font-bold text-indigo-950 text-sm">{SITE_CONFIG.name}</p>
        <p className="text-slate-500 font-mono text-[11px]">
          Manufactura de precisión en Tarímbaro, Michoacán · © 2026 {SITE_CONFIG.name}
        </p>
        <div className="mt-2">
          <ConCiencia mode="inline" className="text-xs" />
        </div>

        {/* Enlaces legales y redes sociales del taller. */}
        <nav className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium">
          <Link href="/aviso-de-privacidad" className="text-slate-600 hover:text-indigo-950 hover:underline">
            Aviso de privacidad
          </Link>
          <Link href="/devoluciones" className="text-slate-600 hover:text-indigo-950 hover:underline">
            Devoluciones
          </Link>
          <a href="https://www.instagram.com/saberenpiezas/" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-indigo-950 hover:underline">
            Instagram
          </a>
          <a href="https://www.facebook.com/profile.php?id=61596129035983" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-indigo-950 hover:underline">
            Facebook
          </a>
          <a href="https://www.youtube.com/@SaberenPiezas" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-indigo-950 hover:underline">
            YouTube
          </a>
          <a href="https://www.tiktok.com/@saberenpiezas" target="_blank" rel="noopener noreferrer" className="text-slate-600 hover:text-indigo-950 hover:underline">
            TikTok
          </a>
        </nav>
      </div>
    </footer>
  );
}
