# Dexie.js IndexedDB Adapter (Fase 2)

Direktori ini disiapkan untuk implementasi persisten IndexedDB menggunakan **Dexie.js** pada **Fase 2 – Manajemen Keuangan**.

Seluruh repository di sini akan mengimplementasikan interface kontrak dari `src/domain/repositories/` sehingga `src/infrastructure/container.ts` cukup mengganti driver dari `'memory'` menjadi `'indexeddb'` tanpa mengubah komponen UI maupun service layer.
