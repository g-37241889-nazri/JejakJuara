# **App Name**: Jejak Juara

## Core Features:

- **Dashboard Utama**: Paparan utama dengan pautan pantas ke ciri-ciri utama seperti Jadual Acara, Papan Pendahulu, dan Ramalan AI.
- **Paparan Jadual**: Memaparkan jadual semua acara sukan yang akan diadakan, termasuk nama acara, kategori, dan masa.
- **Input Keputusan Balapan**: Borang untuk admin/penjaga masa memasukkan masa penamat bagi peserta dalam acara balapan. Senarai peserta ditapis secara dinamik berdasarkan acara yang dipilih.
- **Input Keputusan Padang**: Borang untuk admin memasukkan keputusan (jarak/ketinggian) untuk acara padang seperti lontar peluru dan lompat jauh, dengan pilihan untuk menandakan percubaan yang batal.
- **Pendaftaran Atlet untuk Acara**: Sistem pendaftaran dua-langkah. Pengguna memilih rumah sukan dahulu, diikuti dengan pemilihan atlet dari rumah tersebut. Sistem menguatkuasakan had pendaftaran: 3 acara individu dan 2 acara berkumpulan bagi setiap atlet.
- **Papan Pendahulu**: Memaparkan kedudukan peserta terbaik untuk setiap acara dalam tab yang berasingan.
- **Paparan Keputusan Penuh**: Halaman khusus untuk melihat keputusan terperinci bagi setiap acara yang telah berlangsung, diisih mengikut pemenang.
- **Pungutan Pingat Rumah Sukan**: Jadual yang mengira dan memaparkan jumlah pingat (emas, perak, gangsa) yang dimenangi oleh setiap rumah sukan, dan menyusun kedudukan berdasarkan pungutan pingat.
- **Calon Olahragawan/Olahragawati**: Menganalisis prestasi keseluruhan atlet berdasarkan pemecahan rekod, pingat yang dimenangi, dan mata merit untuk menentukan atlet terbaik.
- **Pengurusan Acara**: Antara muka admin untuk menambah, mengedit, dan memadam acara sukan.
- **Senarai Atlet Mengikut Rumah Sukan**: Memaparkan senarai atlet untuk setiap rumah sukan dalam tab. Membenarkan pemadaman atlet daripada sistem.
- **Import Data Peserta**: Ciri untuk admin mengimport data peserta secara pukal dari fail CSV. Termasuk templat CSV untuk dimuat turun.
- **Rekod Kejohanan Lepas**: Halaman untuk melihat senarai pemegang rekod kejohanan dari tahun-tahun sebelumnya.
- **Senarai Pemenang untuk Cetakan**: Halaman yang dioptimumkan untuk cetakan yang menyenaraikan pemenang (Top 3) bagi semua acara.
- **Ramalan Prestasi AI**: Menggunakan Genkit AI untuk meramal prestasi atlet dalam acara akan datang berdasarkan data prestasi masa lalu yang dimasukkan oleh pengguna.
- **Paparan Masa & Tarikh Semasa**: Memaparkan tarikh dan masa semasa secara langsung di bahagian atas (header) aplikasi.
- **Footer Hakcipta**: Memaparkan "Hakcipta@Mohd Nazri bin Kamarudin" di bahagian bawah setiap halaman.
- **Akses Admin**: Kebanyakan ciri pengurusan (input keputusan, urus acara, import data) dilindungi oleh kata laluan admin yang mudah.

## Style Guidelines:

- **Warna Utama**: Oren bertenaga (`#FF9500`) digunakan sebagai warna primer untuk butang, ikon utama, dan sorotan. Ditetapkan dalam `globals.css` sebagai `--primary`.
- **Warna Latar Belakang**: Kelabu cerah (`#F0F0F0` atau `hsl(0 0% 94.1%)`) sebagai latar belakang utama untuk reka letak yang bersih. Ditetapkan dalam `globals.css` sebagai `--background`.
- **Warna Penegasan**: Biru terang (`#007AFF` atau `hsl(214 100% 50%)`) digunakan untuk elemen interaktif seperti `ring`. Ditetapkan dalam `globals.css` sebagai `--accent`.
- **Fon**: 'PT Sans' digunakan untuk semua teks (badan dan tajuk) untuk kejelasan. Diimport melalui Google Fonts dalam `layout.tsx`.
- **Ikon**: Menggunakan `lucide-react` untuk ikonografi yang konsisten di seluruh aplikasi.
- **Reka Letak**: Berasaskan kad (`Card`) dari ShadCN untuk memaparkan kandungan dengan kemas dan teratur.
- **Animasi**: Animasi halus digunakan untuk kemasukan elemen dan kemas kini kandungan.

## Tech Stack & Structure:

- **Framework**: Next.js dengan App Router.
- **Bahasa**: TypeScript.
- **UI**: React, ShadCN UI Components, Tailwind CSS.
- **State Management**: React Context API (`src/context/AppContext.tsx`) untuk pengurusan data global (atlet, acara, keputusan).
- **Pangkalan Data**: Firebase Realtime Database untuk menyimpan dan menyegerakkan semua data aplikasi secara langsung. Konfigurasi terdapat dalam `src/lib/firebase.ts`.
- **Logik AI**: Genkit (`src/ai/flows/predict-athlete-performance.ts`) untuk ciri ramalan prestasi.
- **Struktur Projek**:
    - `src/app`: Mengandungi semua laluan (routes) dan halaman aplikasi.
    - `src/components`: Komponen UI yang boleh diguna semula, termasuk komponen `layout` dan komponen `ui` dari ShadCN.
    - `src/context`: Mengandungi `AppContext.tsx` untuk state management.
    - `src/lib`: Mengandungi fail utiliti (`utils.ts`), definisi jenis data (`types.ts`), data awal (`data.ts`), dan konfigurasi Firebase (`firebase.ts`).
    - `src/ai`: Mengandungi konfigurasi Genkit dan `flows` untuk fungsi AI.
