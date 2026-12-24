# Karsa — Personal Finance & Life Management PWA

Aplikasi pengelolaan keuangan pribadi dan aktivitas harian berbasis Progressive Web App (PWA) dengan standar desain SaaS modern, penyimpanan offline persisten lokal via **Dexie.js (IndexedDB)**, dan arsitektur **Repository Pattern** yang siap diintegrasikan ke backend **Node.js REST API + PostgreSQL**.

## Fitur Lengkap (Fase 1 – Fase 5)

- **Dashboard**: Ringkasan Total Saldo, Pemasukan, Pengeluaran, Tabungan Bersih (IDR), grafik arus kas interaktif, transaksi terbaru, checklist tugas hari ini, dan check-in kebiasaan dengan streak.
- **Manajemen Keuangan**:
  - Pencatatan Pemasukan, Pengeluaran, Transfer Antar-Akun, dan Transaksi Berulang.
  - Multi-akun (Bank, E-Wallet, Tunai, Investasi) dengan sinkronisasi saldo otomatis.
  - Anggaran bulanan per kategori dengan pemantauan pemakaian real-time.
  - Target keuangan & tabungan lengkap dengan fitur setor dana.
- **Manajemen Aktivitas & Produktivitas**:
  - Tugas harian & mingguan dengan prioritas, status, tenggat waktu, dan label.
  - Kalender bulanan interaktif dengan panel agenda harian (tugas + transaksi).
  - Habit tracker 7 hari dengan kalkulasi streak akurat & Target Pribadi beserta milestone.
- **Laporan & Analitik**:
  - Komparasi pemasukan vs pengeluaran multi-periode (`3B`, `6B`, `12B`).
  - Distribusi pengeluaran berdasarkan kategori (Donut Chart + peringkat).
  - Tren tabungan & rasio surplus bulanan serta performa anggaran.
  - Statistik penyelesaian tugas, konsistensi kebiasaan 14 hari, dan progres target pribadi.
- **Pengaturan & PWA Offline**:
  - Profil pengguna, preferensi ruang kerja, tema Terang/Gelap/Sistem, dan mata uang Rupiah (IDR).
  - Ekspor & impor backup penuh **JSON** serta ekspor & impor transaksi **CSV** (kompatibel Excel).
  - Pengelolaan data lokal IndexedDB (statistik rekaman, muat data contoh, hapus semua data).
  - Instalasi desktop & mobile (`manifest.webmanifest`, ikon PNG 192/512/Apple Touch), Service Worker Workbox, dan dukungan offline penuh.

## Arsitektur Aplikasi (Repository Pattern)

```
src/
├── app/                     # Router (dengan lazy code-splitting), AppProviders, ThemeSync
├── domain/
│   ├── models/              # Interface entitas TypeScript (finance, productivity, settings)
│   ├── repositories/        # Kontrak async Repository (storage-agnostic)
│   └── utils/               # Utilitas domain murni (kalkulasi streak)
├── infrastructure/
│   ├── storage/
│   │   ├── dexie/           # Implementasi aktif IndexedDB (Dexie.js)
│   │   ├── memory/          # Adapter in-memory & data seed
│   │   └── api/             # Kontrak HTTP client siap Node.js REST API + PostgreSQL
│   └── container.ts         # Dependency Injection container (1 titik penukaran driver)
├── services/                # Business logic murni (Dashboard, Finance, Productivity, Analytics, Settings)
├── store/                   # Zustand stores (UI, PWA, Dashboard, Finance, Productivity, Analytics, Settings)
├── components/              # Design system UI primitives, AppShell, Sidebar, Topbar, MobileBottomNav, CommandMenu
├── features/                # Modul halaman (dashboard, finance, productivity, analytics, settings)
└── lib/                     # Formatter Rupiah (IDR), tanggal, konstanta, utilitas
```

## Menjalankan Proyek

```bash
npm install
npm run dev      # Mode pengembangan (http://localhost:5173)
npm run lint     # Pengecekan oxlint
npm run build    # TypeScript check + production build + PWA Service Worker
npm run preview  # Pratinjau build produksi & pengujian PWA
```
