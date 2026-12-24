/**
 * Alamat halaman cek kiriman dan formulir per bahasa, tanpa awalan locale. Seperti /layanan dan /services,
 * tiap bahasa punya folder route sendiri (lihat catatan di services.ts).
 */
export const JALUR = {
  lacak: { id: "/lacak", en: "/track" },
  permintaan: { id: "/permintaan", en: "/request" },
} as const;

export type Bahasa = "id" | "en";

/** Alamat yang sama dalam bahasa lain. Alamat di luar JALUR sama di kedua bahasa. */
export function jalurDalam(bahasa: Bahasa, pathname: string): string {
  return Object.values(JALUR).find((j) => j.id === pathname || j.en === pathname)?.[bahasa] ?? pathname;
}
