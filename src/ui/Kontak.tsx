// app/kontak/page.tsx
import React from 'react';
import { FaEnvelope, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';

export default function KontakPage() {
  return (
    // Mengubah pembungkus utama menggunakan max-w-[1200px] mx-auto agar seluruh halaman terkunci rapi sejajar navbar
    <div className="w-full max-w-[1200px] mx-auto px-4 font-sans text-gray-800 mt-6">
      
      {/* =========================================================
         HERO HEADER: DIBUAT PAS DI DALAM BATAS KORIDOR WEB
         ========================================================= */}
      {/* PERBAIKAN: Ditambahkan rounded-xl agar terlihat modern, elegan, dan profesional di dalam batas web */}
      <div className="w-full bg-gradient-to-r from-[#0066ad] to-[#004b80] py-12 text-white text-center rounded-xl shadow-xs">
        <div className="w-full px-4">
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Hubungi Kami</h1>
          <p className="text-xs md:text-sm text-gray-200 mt-2 max-w-[600px] mx-auto font-medium">
            Ada pertanyaan atau butuh informasi lebih lanjut? Informasi lokasi dan kontak resmi pesantren.
          </p>
        </div>
      </div>

      {/* AREA KONTEN UTAMA */}
      <div className="w-full py-10 grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Info Detail */}
        <div className="md:col-span-5 space-y-6">
          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-50 text-[#0066ad] rounded-lg text-lg shrink-0"><FaMapMarkerAlt /></div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm md:text-base">Alamat Pesantren</h4>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5 leading-relaxed">
                Desa Bentar, Kecamatan Salem, Kabupaten Brebes, Jawa Tengah.
              </p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-50 text-[#0066ad] rounded-lg text-lg shrink-0"><FaEnvelope /></div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm md:text-base">Email Resmi</h4>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5 font-semibold">Email resmi belum dicantumkan.</p>
            </div>
          </div>

          <div className="flex gap-4 items-start">
            <div className="p-3 bg-blue-50 text-[#0066ad] rounded-lg text-lg shrink-0"><FaPhoneAlt /></div>
            <div>
              <h4 className="font-bold text-gray-900 text-sm md:text-base">WhatsApp pendaftaran santri baru</h4>
              <p className="text-xs md:text-sm text-gray-500 mt-0.5 font-semibold">Ustadz Razif Abdullah</p><a className="text-[#0066ad] underline text-sm font-semibold" href="https://wa.me/62818559719" target="_blank" rel="noopener noreferrer">+62 818-559-719</a>
            </div>
          </div>
        </div>

        {/* Peta Google Maps Terintegrasi */}
        <div className="md:col-span-7 h-[300px] md:h-[350px] bg-gray-100 rounded-xl overflow-hidden border border-gray-200 shadow-2xs">
          <div className="h-full grid place-content-center text-center p-8"><FaMapMarkerAlt className="mx-auto text-4xl text-[#0066ad] mb-3"/><p className="font-bold">Pondok Pesantren Khoiro Ummah</p><p className="text-sm text-gray-500">Bentar, Salem, Brebes</p><a className="mt-4 text-[#0066ad] font-bold underline" href="https://www.google.com/maps/search/?api=1&query=Pondok+Pesantren+Khoiro+Ummah+Bentar+Salem+Brebes" target="_blank" rel="noopener noreferrer">Lihat pencarian lokasi di Google Maps</a></div>
        </div>

      </div>
    </div>
  );
}