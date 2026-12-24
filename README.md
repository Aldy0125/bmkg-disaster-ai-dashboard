# DisasterWatch AI — Informasi gempa dari BMKG

Versi yang tersedia berisi [layanan Node.js dan Express](backend/server.js) untuk membaca informasi gempa terbaru dari BMKG. Axios mengambil data dengan batas waktu tunggu sepuluh detik.

## Menjalankan layanan

Dari folder utama, jalankan perintah berikut dengan Node.js dan npm.

```sh
cd backend
npm ci
node server.js
```

- Buka [halaman layanan](http://localhost:5000/) untuk melihat informasi API.
- Buka [rute gempa terbaru](http://localhost:5000/api/earthquake/latest) untuk meminta data gempa. Rute ini memerlukan koneksi ke BMKG.

## Cara membaca hasil

Program menggunakan aturan yang ditulis di fungsi `classifyEarthquakeRisk` dan `detectEarthquakeAnomaly`. Masukannya meliputi magnitudo, kedalaman, dan keterangan potensi tsunami. Kategori yang dihitung aplikasi merupakan bagian dari latihan pemrograman. Untuk informasi kebencanaan resmi, ikuti [BMKG](https://www.bmkg.go.id/).

## Rencana pengembangan

Folder antarmuka dan model masih berupa kerangka. Tampilan cuaca, peta Leaflet, grafik Chart.js, dan model pembelajaran mesin belum tersedia pada versi ini.
