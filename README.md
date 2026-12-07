# Web Debian

Frontend web untuk Linux Web Interface (LWI), dibuat dengan React dan Vite. Antarmukanya menyediakan desktop bergaya Linux dengan file manager, shortcut desktop, code editor, dan terminal yang berkomunikasi dengan backend `web-debian-api`.

## Fitur

- Desktop dengan dock, menu bar, dan shortcut yang dapat diatur
- File manager untuk menjelajah direktori dan mencari file
- Code editor berbasis Monaco untuk membuka dan menyimpan file
- Terminal interaktif menggunakan xterm.js dan WebSocket
- Layout jendela yang dapat dipindah, minimize, dan fullscreen

Fitur yang memerlukan akses filesystem atau terminal membutuhkan backend Linux yang aktif.

## Teknologi

- React 19
- Vite
- Axios
- Monaco Editor
- xterm.js
- Lucide React

## Persyaratan

- Node.js dan npm yang kompatibel dengan versi Vite pada `package.json`
- Backend `web-debian-api` aktif dan dapat dijangkau dari browser
- Browser modern dengan dukungan WebSocket

## Menjalankan Frontend Saja

Masuk ke direktori frontend, lalu instal dependency:

```bash
cd frontend
npm install
```

Jalankan development server:

```bash
npm run dev
```

Buka alamat yang dicetak Vite di terminal (biasanya `http://localhost:5173`).

### Alamat Backend

Saat ini alamat backend ditetapkan langsung di source:

- REST API: `http://laptop07.local/api` pada `src/js/api.js`
- WebSocket terminal: `ws://laptop07.local:5000/api/terminal/ws` pada `src/components/Terminal.jsx`

Pastikan hostname VM/backend dapat diakses dari komputer yang membuka frontend. Jika hostname berbeda, sesuaikan kedua alamat tersebut sebelum menjalankan atau membangun frontend. Origin `http://localhost:5173` diizinkan oleh konfigurasi CORS backend.

## Instalasi Fullstack di VM Linux

Untuk instalasi lengkap di VM Debian/Ubuntu/Linux Mint, gunakan installer dari repository scripts:

```bash
git clone https://github.com/linux-web-interface/scripts.git
cd scripts
sudo bash install.sh
```

Installer menyiapkan frontend dan backend, memasang dependency, membangun frontend, mengatur Apache/Avahi/firewall, dan menjalankan layanan backend. Lihat panduan utama di [README backend](../web-debian-api/README.md) serta [repository scripts](https://github.com/linux-web-interface/scripts) untuk persyaratan, prompt, dan dampak konfigurasi jaringan.

Installer meng-clone frontend dari `https://github.com/linux-web-interface/frontend.git` ke `/var/www/lwi-fe`; perubahan lokal pada folder ini tidak otomatis ikut terpasang kecuali sudah tersedia di repository tersebut. Aplikasi saat ini memakai hostname `laptop07.local` untuk API dan WebSocket, jadi hostname yang dipilih saat instalasi harus cocok, atau alamat backend di source perlu disesuaikan dan frontend dibangun ulang.

## Build dan Pemeriksaan

Buat build production ke folder `dist/`:

```bash
npm run build
```

Jalankan ESLint:

```bash
npm run lint
```

Pratinjau hasil build secara lokal:

```bash
npm run preview
```

## Scripts npm

| Perintah | Kegunaan |
| --- | --- |
| `npm run dev` | Menjalankan Vite development server |
| `npm run build` | Membuat build production |
| `npm run lint` | Menjalankan ESLint |
| `npm run preview` | Menyajikan hasil build untuk pratinjau |
