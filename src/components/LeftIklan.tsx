// components/LeftIklan.tsx
import { urlFor } from "@/lib/media";
import Link from "@/components/Link"; // PERBAIKAN: Sudah diperbaiki dari next/next menjadi next/link

interface LeftIklanProps {
  isSticky?: boolean;
  adsData?: any;
}

// UTILITY: Proteksi konversi asset image Sanity agar server tidak crash jika file kosong
function getSanityImageUrl(imageSource: any): string | null {
  if (!imageSource || !imageSource.asset || !imageSource.asset._ref) return null;
  try {
    return urlFor(imageSource).url();
  } catch {
    return null;
  }
}

export default function LeftIklan({ isSticky = false, adsData = null }: LeftIklanProps) {
  const adsImageSrc = getSanityImageUrl(adsData?.image);
  // Admissions is an internal editorial promotion, not a third-party sponsor.
  if (adsImageSrc && adsData?.linkUrl === "/pendaftaran") {
    return (
      <aside className="w-[160px] shrink-0 hidden lg:block">
        <a href="/pendaftaran" className="block rounded-xl overflow-hidden shadow-sm ring-1 ring-gray-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b74b6]" aria-label="Informasi pendaftaran santriwan dan santriwati baru Pondok Pesantren Khoiro Ummah">
          <img src={adsImageSrc} alt={adsData.image?.alt || adsData.title} width={480} height={1800} className="block w-full h-auto" loading="lazy" decoding="async" />
        </a>
      </aside>
    );
  }


  return (
    // Kelas Tailwind mendeteksi apakah isSticky aktif atau tidak saat di-scroll
    <div className={`w-[160px] shrink-0 hidden lg:block ${isSticky ? 'sticky top-4' : 'space-y-4'}`}>
      <div className="border border-gray-200 rounded-xl bg-white p-2 text-center shadow-sm min-h-[600px] flex flex-col justify-between overflow-hidden">
        
        {/* Label Sponsor */}
        <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-2">
          Sponsor
        </div>
        
        {/* Konten Utama Banner Iklan */}
        <div className="w-full flex-1 flex items-center justify-center rounded overflow-hidden relative group">
          {adsData && adsImageSrc ? (
            /* Jika banner iklan dikonfigurasi di Sanity */
            <a href={adsData.linkUrl || "#"} target="_blank" rel="noopener noreferrer" className="block w-full h-full relative">
              <img 
                src={adsImageSrc} 
                alt={adsData.title || "Sponsor Ads"} 
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </a>
          ) : (
            /* Tempat Cadangan (Placeholder) jika data kosong di CMS */
            <div className="w-full h-[520px] bg-gray-50 border border-dashed border-gray-200 rounded flex flex-col items-center justify-center p-2 text-gray-400">
              <span className="text-[11px] font-bold uppercase tracking-wide">Ads Slot</span>
              <span className="text-[9px] text-gray-300 mt-1">
                {isSticky ? "160x600 Sticky" : "160x600 Top"}
              </span>
            </div>
          )}
        </div>
        
        {/* Tombol Indeks hanya muncul di banner atas (ketika tidak dalam posisi sticky) */}
        {!isSticky && (
          <div className="text-left pt-2 mt-2 border-t border-gray-100 space-y-1">
            <Link href="/search" className="text-[11px] font-bold text-[#0b74b6] hover:text-[#0066ad] hover:underline block transition-colors">
              Indeks Berita +
            </Link>
            <Link href="/galeri" className="text-[11px] font-bold text-[#0b74b6] hover:text-[#0066ad] hover:underline block transition-colors">
              Indeks Foto +
            </Link>
          </div>
        )}
        
      </div>
    </div>
  );
}