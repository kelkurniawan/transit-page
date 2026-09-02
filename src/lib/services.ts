/**
 * Halaman layanan, terpisah dari blog.
 *
 * Untuk kata kunci komersial ("jasa ekspedisi jakarta bandung", "sewa truk
 * jakarta bandung"), Google konsisten lebih memilih halaman layanan daripada
 * artikel blog: halaman layanan tidak bertanggal, tidak basi, dan niat
 * halamannya jelas transaksional. Sebelum ini situs tidak punya satu pun
 * halaman semacam itu di luar section #layanan di beranda.
 *
 * Segmen pertama URL sengaja berbeda per locale — /layanan untuk ID dan
 * /services untuk EN — dan itu diwujudkan lewat DUA folder route yang masing
 * masing hanya meng-generate satu locale di generateStaticParams, bukan lewat
 * `pathnames` next-intl. Alasannya: mendefinisikan `pathnames` mewajibkan
 * SELURUH route didaftarkan dan mengubah tipe `href` di setiap <Link> yang
 * sudah ada, sebuah refactor besar untuk keuntungan yang sama.
 */

export type ServiceKey =
  | "jakarta-bandung"
  | "bandung-jakarta"
  | "sewa-truk";

export interface ServiceSection {
  heading: string;
  body?: string[];
  bullets?: string[];
}

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceContent {
  key: ServiceKey;
  slug: string;
  h1: string;
  lead: string;
  metaTitle: string;
  metaDescription: string;
  /** Dipakai sebagai Service.name di JSON-LD. */
  serviceName: string;
  serviceType: string;
  sections: ServiceSection[];
  faq: ServiceFaq[];
  ctaHeading: string;
  ctaBody: string;
  waPrefill: string;
  /** Ditampilkan sebagai kartu tautan ke layanan lain di bagian bawah. */
  relatedHeading: string;
}

/** Segmen pertama URL per locale. */
export const SERVICE_SEGMENT: Record<string, string> = {
  id: "layanan",
  en: "services",
};

const AREA_SERVED = [
  "Jakarta",
  "Tangerang",
  "Serpong",
  "BSD",
  "Bekasi",
  "Kota Bandung",
  "Kabupaten Bandung",
  "Bandung Barat",
  "Cimahi",
];

export const areaServed = AREA_SERVED;

const id: ServiceContent[] = [
  {
    key: "jakarta-bandung",
    slug: "ekspedisi-jakarta-bandung",
    h1: "Jasa Ekspedisi Jakarta ke Bandung untuk Kebutuhan Bisnis",
    lead:
      "Angkutan barang darat dari Jakarta, Tangerang, Serpong, BSD, dan Bekasi menuju Bandung Raya. Jadwal harian, pickup dari gudang Anda, antar sampai alamat penerima.",
    metaTitle: "Jasa Ekspedisi Jakarta Bandung — Angkutan Barang B2B",
    metaDescription:
      "Jasa ekspedisi dan angkutan barang Jakarta ke Bandung untuk pabrik dan distributor. Layanan reguler, ekspres, dan kontrak. Pickup dari Jakarta, Tangerang, Serpong, BSD, dan Bekasi.",
    serviceName: "Jasa Ekspedisi Jakarta ke Bandung",
    serviceType: "Jasa angkutan barang darat",
    sections: [
      {
        heading: "Untuk Siapa Layanan Ini",
        body: [
          "Kami menangani pengiriman barang antar bisnis, bukan paket satuan. Pelanggan kami umumnya pabrik yang mengirim produk jadi ke distributor Bandung, distributor yang memasok toko dan reseller di Bandung Raya, serta perusahaan yang memindahkan bahan baku dan komponen antar lokasi produksi.",
          "Kalau volume kiriman Anda dihitung dalam koli, palet, atau truk — bukan dalam butir kiriman — layanan ini memang dirancang untuk itu.",
        ],
      },
      {
        heading: "Area Pickup di Sisi Jakarta",
        body: [
          "Pengambilan barang dilakukan dari pool kami di Jakarta Pusat dan menjangkau seluruh Jabodetabek bagian barat dan timur.",
        ],
        bullets: [
          "**Jakarta:** seluruh wilayah DKI",
          "**Tangerang, Serpong, dan BSD:** kawasan pergudangan dan area bisnis",
          "**Bekasi:** Kota Bekasi, Cikarang, Cibitung, Tambun, termasuk kawasan industri Jababeka, MM2100, EJIP, dan Delta Silicon",
        ],
      },
      {
        heading: "Area Pengantaran di Bandung Raya",
        bullets: [
          "**Kota Bandung:** seluruh kecamatan",
          "**Kabupaten Bandung:** Dayeuhkolot, Banjaran, Soreang, Majalaya, Rancaekek, Cicalengka",
          "**Bandung Barat:** Padalarang, Ngamprah, Cihampelas, Batujajar",
          "**Cimahi:** Cimahi Selatan, Tengah, dan Utara",
        ],
      },
      {
        heading: "Pilihan Layanan",
        bullets: [
          "**Reguler** — jadwal harian, estimasi 1–2 hari kerja. Untuk pengiriman rutin dengan tenggat yang tidak ketat.",
          "**Ekspres** — same day, pickup pagi tiba sore atau malam. Untuk kiriman mendesak.",
          "**Kontrak** — jadwal pickup tetap, armada dialokasikan, tarif dinegosiasikan berdasarkan komitmen volume, plus rekap bulanan.",
        ],
      },
      {
        heading: "Cara Kerjanya",
        body: [
          "Anda kirimkan detail kiriman lewat WhatsApp: titik pickup, alamat tujuan, jenis barang, jumlah koli, dan perkiraan berat serta dimensinya. Kami balas dengan penawaran beserta rincian komponennya.",
          "Setelah disepakati, kami jadwalkan pickup sesuai jam operasional gudang Anda. Barang diangkut lewat jalur utama Jakarta–Bandung, lalu diantar ke alamat penerima dari pool Bandung. Anda dapat kabar saat barang berangkat dan saat serah terima.",
        ],
      },
    ],
    faq: [
      {
        q: "Berapa lama pengiriman Jakarta ke Bandung?",
        a: "Layanan reguler 1–2 hari kerja. Ekspres bisa same day, dengan pickup pagi dan tiba sore atau malam. Waktu tempuh murni di jalan sekitar 3–4 jam, sisanya adalah proses pickup, muat, dan bongkar di tujuan.",
      },
      {
        q: "Apakah bisa pickup dari kawasan industri di Bekasi dan Cikarang?",
        a: "Bisa. Kami rutin masuk ke Jababeka, MM2100, EJIP, Delta Silicon, dan kawasan industri Cibitung. Tim kami sudah terbiasa dengan prosedur gerbang dan dokumen yang biasanya diminta di kawasan industri.",
      },
      {
        q: "Berapa tarifnya?",
        a: "Tarif dihitung per kiriman karena bergantung pada jenis barang, berat, volume, titik pickup, titik bongkar, dan tingkat layanan yang Anda pilih. Kirimkan detailnya lewat WhatsApp dan kami hitungkan beserta rincian komponennya.",
      },
      {
        q: "Ada minimum pengiriman?",
        a: "Kami melayani mulai dari beberapa koli sampai satu truk penuh. Untuk volume kecil biasanya lebih hemat digabung dengan kiriman lain, dan untuk volume yang mengisi 60–70% kapasitas kendaraan biasanya lebih hemat sewa truk penuh.",
      },
    ],
    ctaHeading: "Butuh penawaran untuk kiriman Jakarta ke Bandung?",
    ctaBody:
      "Sebutkan titik pickup, alamat tujuan, jenis barang, dan perkiraan volumenya. Tim kami akan menghitungkan penawarannya beserta rincian komponen biayanya.",
    waPrefill:
      "Halo, saya ingin menanyakan jasa ekspedisi dari Jakarta ke Bandung untuk kebutuhan bisnis.",
    relatedHeading: "Layanan lainnya",
  },
  {
    key: "bandung-jakarta",
    slug: "ekspedisi-bandung-jakarta",
    h1: "Jasa Ekspedisi Bandung ke Jakarta",
    lead:
      "Jalur utama kami berjalan dua arah setiap hari. Keberangkatan dari Bandung punya jadwal tetap dan armada yang sudah dialokasikan, bukan sekadar muatan balik.",
    metaTitle: "Jasa Ekspedisi Bandung Jakarta — Cargo Dua Arah",
    metaDescription:
      "Jasa ekspedisi dan cargo dari Bandung ke Jakarta dengan jadwal harian. Pickup dari Kota Bandung, Kabupaten Bandung, Bandung Barat, dan Cimahi. Antar sampai Jakarta, Tangerang, BSD, dan Bekasi.",
    serviceName: "Jasa Ekspedisi Bandung ke Jakarta",
    serviceType: "Jasa angkutan barang darat",
    sections: [
      {
        heading: "Arah Balik yang Diperlakukan Serius",
        body: [
          "Keluhan yang paling sering kami dengar dari pengirim di Bandung selalu sama: ekspedisi memperlakukan arah ini sebagai muatan balik. Jadwalnya menyusul, armadanya sisa, dan kepastian berangkatnya rendah.",
          "Jalur utama Jakarta ⇄ Bandung kami berjalan dua arah setiap hari. Keberangkatan dari Bandung tidak menunggu terkumpulnya muatan balik lebih dulu.",
        ],
      },
      {
        heading: "Area Pickup di Bandung Raya",
        body: [
          "Pengambilan dilakukan dari pool kami di Jl. Caringin, Kota Bandung.",
        ],
        bullets: [
          "**Kota Bandung:** seluruh kecamatan, termasuk Cigondewah, Kopo, Astanaanyar, dan Ujung Berung",
          "**Kabupaten Bandung:** Dayeuhkolot, Banjaran, Majalaya, Soreang, Katapang, Rancaekek, Cicalengka",
          "**Bandung Barat:** Padalarang, Ngamprah, Cihampelas, Batujajar",
          "**Cimahi:** Cimahi Selatan, Tengah, dan Utara",
        ],
      },
      {
        heading: "Pengantaran di Sisi Jakarta",
        body: [
          "Untuk alamat di dalam Jakarta, barang diantar langsung dari pool Jakarta.",
          "Untuk tujuan Tangerang, Serpong, BSD, atau Bekasi, perlu kami jelaskan apa adanya: kami tidak menjalankan truk langsung dari Bandung ke kota-kota tersebut. Barang ikut jalur utama Bandung–Jakarta sampai pool Jakarta, lalu diantar ke alamat tujuan dari sisi Jakarta. Pengiriman tetap sampai alamat penerima, hanya saja umumnya perlu tambahan setengah sampai satu hari kerja dan ada komponen pengantaran lanjutan yang dihitung terpisah.",
        ],
      },
      {
        heading: "Cocok untuk Bisnis Seperti Ini",
        bullets: [
          "Pabrik tekstil dan garmen di Majalaya, Dayeuhkolot, dan Banjaran yang mengirim ke konveksi dan buyer Jakarta",
          "Produsen makanan dan minuman yang memasok distributor Jabodetabek",
          "Supplier komponen yang mengirim ke pabrik perakitan di Bekasi dan Cikarang",
          "Distributor yang mengembalikan stok atau retur ke pusat di Jakarta",
        ],
      },
    ],
    faq: [
      {
        q: "Apakah jadwal dari Bandung sama andalnya dengan dari Jakarta?",
        a: "Ya. Kedua arah adalah jalur utama harian dengan armada yang sudah dialokasikan masing-masing, bukan satu arah utama plus muatan balik.",
      },
      {
        q: "Bisa kirim langsung dari Bandung ke Bekasi atau BSD?",
        a: "Barangnya sampai ke sana, tapi bukan lewat truk langsung. Kiriman ikut jalur utama Bandung–Jakarta sampai pool Jakarta, lalu diantar ke Bekasi atau BSD dari sisi Jakarta. Tambahan waktunya umumnya setengah sampai satu hari kerja.",
      },
      {
        q: "Berapa lama dari Bandung ke Jakarta?",
        a: "Reguler 1–2 hari kerja. Ekspres bisa same day. Waktu tempuh di jalan sekitar 2,5–3,5 jam lewat Cipularang dalam kondisi normal.",
      },
    ],
    ctaHeading: "Kirim rutin dari Bandung?",
    ctaBody:
      "Ceritakan titik pickup, tujuan, dan frekuensi kiriman Anda. Untuk volume rutin, kami bisa susun jadwal pickup tetap dengan tarif kontrak.",
    waPrefill:
      "Halo, saya ingin menanyakan jasa ekspedisi dari Bandung ke Jakarta untuk kebutuhan bisnis.",
    relatedHeading: "Layanan lainnya",
  },
  {
    key: "sewa-truk",
    slug: "sewa-truk-jakarta-bandung",
    h1: "Sewa Truk Jakarta-Bandung",
    lead:
      "Satu truk penuh untuk kiriman Anda sendiri, tanpa dicampur muatan pihak lain. Tersedia berbagai kelas kendaraan, dua arah Jakarta ⇄ Bandung.",
    metaTitle: "Sewa Truk Jakarta Bandung — CDE, CDD, Fuso, Tronton",
    metaDescription:
      "Sewa truk untuk pengiriman Jakarta-Bandung dua arah. Pilihan CDE, CDD, Fuso, tronton, dan wingbox. Muatan tidak dicampur, jadwal pasti, langsung gudang ke gudang.",
    serviceName: "Sewa Truk Jakarta-Bandung",
    serviceType: "Sewa kendaraan angkutan barang",
    sections: [
      {
        heading: "Kapan Sewa Truk Penuh Lebih Masuk Akal",
        body: [
          "Menyewa satu truk penuh belum tentu lebih mahal daripada mengirim per satuan. Begitu volume Anda mengisi sekitar 60–70% kapasitas kendaraan, biaya per kilogramnya biasanya sudah turun di bawah tarif satuan.",
        ],
        bullets: [
          "Barang tidak boleh dicampur dengan muatan pihak lain",
          "Waktu tiba harus pasti, tanpa singgah mengambil muatan lain di jalan",
          "Bongkar muat perlu berjalan langsung dari gudang ke gudang",
          "Muatan Anda memerlukan penanganan atau penataan khusus",
        ],
      },
      {
        heading: "Kelas Kendaraan",
        body: [
          "Angka di bawah ini kisaran yang lazim di industri. Dimensi bak berbeda antar karoseri dan antar tahun pembuatan, jadi konfirmasikan angka pastinya saat memesan.",
        ],
        bullets: [
          "**CDE (engkel)** — sekitar 2–2,5 ton. Paling gesit untuk gang sempit dan alamat yang sulit dijangkau.",
          "**CDD** — sekitar 4–5 ton. Titik temu antara kapasitas dan akses, paling sering dipakai untuk kiriman B2B rutin.",
          "**Fuso** — sekitar 7–8 ton. Sudah masuk kategori truk besar, pastikan area bongkar di tujuan memadai.",
          "**Tronton** — sekitar 12–15 ton. Untuk muatan besar sekali angkut, perlu ruang manuver di kedua lokasi.",
          "**Wingbox** — bukan kelas kapasitas melainkan jenis bak, terbuka penuh di kedua sisi. Menghemat waktu kalau bongkar muat pakai forklift dari samping.",
        ],
      },
      {
        heading: "Yang Perlu Anda Sebutkan Saat Memesan",
        body: [
          "Semakin lengkap informasi awalnya, semakin akurat penawarannya, dan semakin kecil kemungkinan muncul biaya tambahan belakangan.",
        ],
        bullets: [
          "Alamat pickup dan alamat tujuan yang spesifik",
          "Jenis barang dan perkiraan berat total",
          "Jumlah koli beserta dimensi terbesarnya",
          "Berpalet atau tidak",
          "Ada forklift atau tidak, di kedua lokasi",
          "Tanggal dan jam pickup yang diinginkan",
        ],
      },
    ],
    faq: [
      {
        q: "Ukuran truk mana yang saya butuhkan?",
        a: "Hitung volumenya dulu, jangan hanya beratnya — truk lebih sering penuh secara volume sebelum mencapai batas beratnya. Ukur panjang × lebar × tinggi tiap jenis koli, kalikan jumlahnya, lalu tambahkan 15–20% untuk celah antar tumpukan. Kirimkan angkanya ke kami dan tim kami bantu menentukan kelas yang paling efisien.",
      },
      {
        q: "Apakah tarifnya sudah termasuk sopir dan BBM?",
        a: "Ya, penawaran kami adalah harga antar sampai tujuan, bukan sewa kendaraan kosong. Yang perlu dipastikan terpisah adalah batas waktu tunggu bongkar muat di lokasi, karena kelebihannya ditagih tersendiri.",
      },
      {
        q: "Bisa sewa untuk arah Bandung ke Jakarta juga?",
        a: "Bisa. Jalur utama kami berjalan dua arah setiap hari, jadi sewa truk tersedia untuk kedua arah.",
      },
    ],
    ctaHeading: "Perlu satu truk penuh?",
    ctaBody:
      "Sebutkan jenis barang, perkiraan volume, dan alamat kedua ujungnya. Kami bantu tentukan kelas kendaraan yang paling efisien sebelum memberikan penawaran.",
    waPrefill:
      "Halo, saya ingin menanyakan sewa truk untuk rute Jakarta-Bandung.",
    relatedHeading: "Layanan lainnya",
  },
];

const en: ServiceContent[] = [
  {
    key: "jakarta-bandung",
    slug: "jakarta-bandung-freight",
    h1: "Jakarta to Bandung Freight Services for Business",
    lead:
      "Road freight from Jakarta, Tangerang, Serpong, BSD, and Bekasi into Greater Bandung. Daily schedule, collection from your warehouse, delivery to the recipient's address.",
    metaTitle: "Jakarta Bandung Freight Service — B2B Road Transport",
    metaDescription:
      "Freight and cargo services from Jakarta to Bandung for factories and distributors. Regular, express, and contract options. Pickup across Jakarta, Tangerang, Serpong, BSD, and Bekasi.",
    serviceName: "Jakarta to Bandung Freight Service",
    serviceType: "Road freight service",
    sections: [
      {
        heading: "Who This Is For",
        body: [
          "We handle business-to-business freight, not individual parcels. Our customers are typically factories sending finished goods to Bandung distributors, distributors supplying shops and resellers across Greater Bandung, and companies moving raw materials and components between production sites.",
          "If your shipments are counted in packages, pallets, or truckloads rather than individual items, this is what the service is built for.",
        ],
      },
      {
        heading: "Pickup Areas on the Jakarta Side",
        body: [
          "Collections run out of our depot in Central Jakarta, covering Greater Jakarta east and west.",
        ],
        bullets: [
          "**Jakarta:** all of DKI",
          "**Tangerang, Serpong, and BSD:** warehousing and business districts",
          "**Bekasi:** Bekasi City, Cikarang, Cibitung, Tambun, including the Jababeka, MM2100, EJIP, and Delta Silicon industrial estates",
        ],
      },
      {
        heading: "Delivery Areas Across Greater Bandung",
        bullets: [
          "**Bandung City:** every district",
          "**Bandung Regency:** Dayeuhkolot, Banjaran, Soreang, Majalaya, Rancaekek, Cicalengka",
          "**West Bandung:** Padalarang, Ngamprah, Cihampelas, Batujajar",
          "**Cimahi:** South, Central, and North Cimahi",
        ],
      },
      {
        heading: "Service Options",
        bullets: [
          "**Regular** — daily schedule, 1–2 business days. For recurring shipments without tight deadlines.",
          "**Express** — same day, morning pickup and afternoon or evening arrival. For urgent consignments.",
          "**Contract** — fixed pickup slots, allocated vehicles, rates negotiated against volume commitment, plus a monthly summary.",
        ],
      },
      {
        heading: "How It Works",
        body: [
          "Send us the shipment details over WhatsApp: pickup point, destination address, type of goods, number of packages, and estimated weight and dimensions. We come back with a quote broken down by component.",
          "Once agreed, we schedule collection around your warehouse hours. Goods travel on the Jakarta–Bandung line-haul and are delivered to the recipient from our Bandung depot. You get an update when the shipment departs and again at handover.",
        ],
      },
    ],
    faq: [
      {
        q: "How long does Jakarta to Bandung shipping take?",
        a: "Regular service runs 1–2 business days. Express can be same day, with a morning pickup and afternoon or evening arrival. Pure driving time is around 3–4 hours; the rest is collection, loading, and unloading at the destination.",
      },
      {
        q: "Can you collect from the industrial estates in Bekasi and Cikarang?",
        a: "Yes. We run regularly into Jababeka, MM2100, EJIP, Delta Silicon, and the Cibitung industrial area. Our team is familiar with the gate procedures and the documentation these estates usually ask for.",
      },
      {
        q: "What does it cost?",
        a: "Rates are quoted per shipment because they depend on the type of goods, weight, volume, pickup point, unloading point, and the service level you choose. Send us the details on WhatsApp and we'll price it with the components itemised.",
      },
      {
        q: "Is there a minimum shipment size?",
        a: "We handle anything from a few packages up to a full truck. Smaller volumes are usually cheaper consolidated with other freight, while anything filling 60–70% of a vehicle is usually cheaper as a full truck hire.",
      },
    ],
    ctaHeading: "Need a quote for a Jakarta to Bandung shipment?",
    ctaBody:
      "Tell us the pickup point, destination address, type of goods, and estimated volume. We'll price it and break down the components for you.",
    waPrefill:
      "Hello, I'd like to ask about freight service from Jakarta to Bandung for my business.",
    relatedHeading: "Other services",
  },
  {
    key: "bandung-jakarta",
    slug: "bandung-jakarta-freight",
    h1: "Bandung to Jakarta Freight Services",
    lead:
      "Our line-haul runs both ways, every day. Departures from Bandung have a fixed schedule and vehicles already allocated to them, rather than being treated as backhaul.",
    metaTitle: "Bandung Jakarta Freight Service — Two-Way Cargo",
    metaDescription:
      "Freight and cargo from Bandung to Jakarta on a daily schedule. Pickup across Bandung City, Bandung Regency, West Bandung, and Cimahi. Delivery to Jakarta, Tangerang, BSD, and Bekasi.",
    serviceName: "Bandung to Jakarta Freight Service",
    serviceType: "Road freight service",
    sections: [
      {
        heading: "The Return Direction, Taken Seriously",
        body: [
          "The complaint we hear most often from shippers in Bandung is always the same: carriers treat this direction as a backhaul. The schedule comes second, the vehicle is whatever is left over, and nothing is certain until the truck turns up.",
          "Our Jakarta ⇄ Bandung line-haul runs both ways daily. Departures from Bandung don't wait for enough return freight to accumulate first.",
        ],
      },
      {
        heading: "Pickup Areas Across Greater Bandung",
        body: ["Collections run out of our depot on Jl. Caringin in Bandung City."],
        bullets: [
          "**Bandung City:** every district, including Cigondewah, Kopo, Astanaanyar, and Ujung Berung",
          "**Bandung Regency:** Dayeuhkolot, Banjaran, Majalaya, Soreang, Katapang, Rancaekek, Cicalengka",
          "**West Bandung:** Padalarang, Ngamprah, Cihampelas, Batujajar",
          "**Cimahi:** South, Central, and North Cimahi",
        ],
      },
      {
        heading: "Delivery on the Jakarta Side",
        body: [
          "For addresses inside Jakarta, goods are delivered straight from our Jakarta depot.",
          "For destinations in Tangerang, Serpong, BSD, or Bekasi, here it is plainly: we don't run direct trucks from Bandung to those cities. Consignments travel on the Bandung–Jakarta line-haul to our Jakarta depot and are then delivered onward from the Jakarta side. Delivery still reaches the recipient's address; it generally needs another half to one business day, and there's an onward-delivery component priced separately.",
        ],
      },
      {
        heading: "A Good Fit For",
        bullets: [
          "Textile and garment factories in Majalaya, Dayeuhkolot, and Banjaran shipping to Jakarta workshops and buyers",
          "Food and beverage producers supplying Greater Jakarta distributors",
          "Component suppliers feeding assembly plants in Bekasi and Cikarang",
          "Distributors returning stock or handling returns back to a Jakarta head office",
        ],
      },
    ],
    faq: [
      {
        q: "Is the schedule out of Bandung as reliable as the one out of Jakarta?",
        a: "Yes. Both directions are daily line-hauls with vehicles allocated to each, rather than one main direction plus whatever backhaul turns up.",
      },
      {
        q: "Can you ship directly from Bandung to Bekasi or BSD?",
        a: "The goods get there, but not on a direct truck. Consignments travel on the Bandung–Jakarta line-haul to our Jakarta depot, then go out to Bekasi or BSD from the Jakarta side. Allow another half to one business day.",
      },
      {
        q: "How long does Bandung to Jakarta take?",
        a: "Regular service is 1–2 business days. Express can be same day. Driving time is around 2.5–3.5 hours via Cipularang under normal conditions.",
      },
    ],
    ctaHeading: "Shipping out of Bandung regularly?",
    ctaBody:
      "Tell us your pickup point, destination, and how often you ship. For recurring volume we can set up fixed pickup slots on contract rates.",
    waPrefill:
      "Hello, I'd like to ask about freight service from Bandung to Jakarta for my business.",
    relatedHeading: "Other services",
  },
  {
    key: "sewa-truk",
    slug: "truck-hire-jakarta-bandung",
    h1: "Truck Hire Jakarta-Bandung",
    lead:
      "A full truck for your shipment alone, not mixed with anyone else's freight. A range of vehicle classes, both directions on the Jakarta ⇄ Bandung route.",
    metaTitle: "Truck Hire Jakarta Bandung — CDE, CDD, Fuso, Tronton",
    metaDescription:
      "Truck hire for Jakarta-Bandung shipments in both directions. CDE, CDD, Fuso, tronton, and wingbox options. Freight kept separate, fixed schedule, warehouse to warehouse.",
    serviceName: "Truck Hire Jakarta-Bandung",
    serviceType: "Freight vehicle hire",
    sections: [
      {
        heading: "When a Full Truck Makes More Sense",
        body: [
          "Hiring a full truck isn't automatically more expensive than shipping per-item. Once your volume fills around 60–70% of a vehicle, the effective cost per kilogram has usually dropped below per-item rates.",
        ],
        bullets: [
          "Your goods can't be mixed with another party's freight",
          "Arrival time has to be certain, with no stops to collect other loads",
          "Loading and unloading need to run warehouse to warehouse",
          "Your load needs particular handling or a specific way of being stowed",
        ],
      },
      {
        heading: "Vehicle Classes",
        body: [
          "The figures below are typical industry ranges. Bed dimensions vary between body builders and model years, so confirm exact numbers when booking.",
        ],
        bullets: [
          "**CDE (single-axle)** — around 2–2.5 tonnes. The nimble option for narrow lanes and awkward addresses.",
          "**CDD** — around 4–5 tonnes. The sweet spot between capacity and access, and the one most used for recurring B2B freight.",
          "**Fuso** — around 7–8 tonnes. Firmly a large truck, so confirm the unloading area at the destination can take it.",
          "**Tronton** — around 12–15 tonnes. For moving a lot in one go; needs manoeuvring room at both ends.",
          "**Wingbox** — not a capacity class but a body type, opening fully on both sides. Saves real time when loading with a forklift from the side.",
        ],
      },
      {
        heading: "What to Tell Us When Booking",
        body: [
          "The more complete the initial information, the more accurate the quote, and the smaller the chance of extra costs turning up later.",
        ],
        bullets: [
          "Specific pickup and delivery addresses",
          "Type of goods and estimated total weight",
          "Number of packages and their largest dimensions",
          "Palletised or not",
          "Forklift available or not, at both locations",
          "Preferred pickup date and time",
        ],
      },
    ],
    faq: [
      {
        q: "Which truck size do I need?",
        a: "Work out the volume first, not just the weight — a truck fills up by volume long before it hits its weight limit. Measure length × width × height for each package type, multiply by quantity, then add 15–20% for gaps between stacks. Send us the numbers and we'll help pick the most efficient class.",
      },
      {
        q: "Does the rate include the driver and fuel?",
        a: "Yes, our quotes are delivered-price, not bare vehicle hire. What to confirm separately is the loading and unloading window included, since time beyond it is billed on its own.",
      },
      {
        q: "Can I hire a truck for the Bandung to Jakarta direction too?",
        a: "Yes. Our line-haul runs both ways daily, so truck hire is available in either direction.",
      },
    ],
    ctaHeading: "Need a full truck?",
    ctaBody:
      "Tell us the type of goods, estimated volume, and the addresses at both ends. We'll help work out the most efficient vehicle class before quoting.",
    waPrefill:
      "Hello, I'd like to ask about truck hire for the Jakarta-Bandung route.",
    relatedHeading: "Other services",
  },
];

const byLocale: Record<string, ServiceContent[]> = { id, en };

export function getAllServices(locale: string): ServiceContent[] {
  return byLocale[locale] ?? [];
}

export function getService(
  locale: string,
  slug: string
): ServiceContent | null {
  return getAllServices(locale).find((s) => s.slug === slug) ?? null;
}

/** Path lengkap tanpa awalan locale — untuk <Link> next-intl. */
export function servicePath(locale: string, key: ServiceKey): string | null {
  const svc = getAllServices(locale).find((s) => s.key === key);
  if (!svc) return null;
  return `/${SERVICE_SEGMENT[locale]}/${svc.slug}`;
}

/** Path absolut termasuk awalan locale — untuk sitemap dan hreflang. */
export function serviceHref(locale: string, key: ServiceKey): string | null {
  const path = servicePath(locale, key);
  if (!path) return null;
  return locale === "id" ? path : `/${locale}${path}`;
}
