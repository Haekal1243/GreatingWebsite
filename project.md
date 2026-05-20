# 📸 Polaroid Memories: Interactive Valentine Project

**Author:** Kale Alharis
**Konsep:** Kamera Polaroid & Album Foto

## Deskripsi Proyek

Proyek web interaktif bertema romantis yang dirancang khusus untuk orang spesial. Tampilan awal berfokus pada sebuah elemen kamera polaroid. Saat pengguna berinteraksi dengan kamera tersebut, sistem akan memicu efek _flash_ putih yang imersif, dilanjutkan dengan keluarnya sebuah foto polaroid. Polaroid ini memuat gambar memori khusus dan pesan teks yang muncul secara perlahan menggunakan _typing effect_.

## Tech Stack

- **HTML5:** Struktur semantik DOM (wadah kamera, _flash overlay_, dan wadah polaroid).
- **CSS3:** * Flexbox/Grid untuk *centering\* layout.
  - `@keyframes` dan _transitions_ untuk efek _flash_ kamera dan animasi polaroid melayang/jatuh.
  - _Styling_ bayangan (_drop-shadow_) untuk memberikan kesan 3D pada kertas polaroid.
- **Vanilla JavaScript:** * DOM Manipulation (*event listeners\*).
  - Pengendalian _timing_ animasi (`setTimeout`).
  - Logika iterasi teks untuk _typing effect_.

## Struktur Direktori

```text
/polaroid-project
│── index.html
│── style.css
│── script.js
└── /assets
    ├── camera.png (atau .svg gambar kamera utama)
    └── gf.jpg (foto utama yang dimasukkan ke dalam polaroid)
```
