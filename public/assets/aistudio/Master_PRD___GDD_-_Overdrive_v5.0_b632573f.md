# **MASTER PRD & GDD: OVERDRIVE v5.0 ("The Mind-Game Engine")**

Dokumen Spesifikasi Induk Produk & Desain Game (Unified Product Requirements Document & Game Design Document) untuk Pengembangan Engine Taktikal Asimetris OVERDRIVE v5.0.

# **Metadata Identitas Dokumen**

* **Judul Dokumen:** MASTER PRD & GDD: OVERDRIVE v5.0 ("The Mind-Game Engine")  
* **Genre:** Asymmetric Tactical Card-Dice Dueler / Strategy-Poker Hybrid (PvE 1v1 vs AI)  
* **Versi Dokumen:** 5.0 (Master Unified Blueprint — PRD \+ GDD)  
* **Target Platform:** Mobile-First Web App / PWA (Portrait 9:16), Responsive Desktop (Centered Arcade Frame)  
* **Target Durasi Sesi:** 3–5 Menit per Duel (5–8 Ronde)  
* **Gaya Visual:** Brutalist Pop-Art Arcade Fighting dengan Karakter SVG Vector-Based

# **Bagian 1: Ringkasan Eksekutif, Visi Produk & Pilar Desain v5.0**

# **1.1 Visi Produk**

OVERDRIVE v5.0 adalah perpaduan mekanik antara kedalaman psikologis poker tingkat tinggi (yomi, bluffing, partial information) dan intensitas duel arcade fighting 1v1. Mengeliminasi konsep dadu standar yang acak murni, game ini menghadirkan sistem deterministik probabilitas terbuka yang diikat dengan kalkulasi manajemen risiko mikro. Setiap keputusan, mulai dari pembacaan aksi, manipulasi lemparan dadu, hingga perang pikiran di fase penentuan eksekusi, dirancang untuk memberikan ketegangan instan dalam genggaman ponsel pintar maupun peramban desktop.

Scope MVP (v5.0) difokuskan secara absolut pada pengalaman PvE (Player vs Enemy AI) deterministik yang berjalan 100% pada sisi klien (client-side execution). Hal ini menjamin kapabilitas *zero-latency*, fungsionalitas penuh secara luring (offline-capable), dan ketiadaan dependensi infrastruktur server real-time untuk validasi mekanik pada fase rilis awal.

# **1.2 Lima Pilar Desain Utama v5.0**

* **Pilar 1: Persiapan Terbuka & Tertutup (The Rigged Die & Face-Down Contingency):** Menghilangkan dadu D6 generik (1–6). Setiap entitas membawa susunan 6 sisi dadu asimetris yang terbuka untuk diinspeksi sejak awal laga, dipadukan dengan 1 kartu jebakan rahasia (Face-Down Contingency) yang terpasang tertutup dan memicu pembalikan keadaan dramatis saat syarat spesifik terpenuhi.  
* **Pilar 2: Tripartit Segitiga RPS Tegas:** Siklus batu-gunting-kertas hierarkis dengan peran mutlak:  
  * **Attack:** Mesin agresi utama, sumber damage murni, dan satu-satunya gerbang pembuka Overdrive Call.  
  * **Guard:** Benteng defensif mutlak penahan gempuran fisik dan sumber panen Tactical Chips, namun dirancang secara matematis tidak dapat memenangkan duel sendirian tanpa menyerang.  
  * **Trick:** Pengendali tempo pertandingan, perampok Tactical Chips musuh, serta penebar status Shattered yang menghancurkan pertahanan lawan.  
* **Pilar 3: Asimetri "Pihak Lemah Tetap Dirugikan":** Mematahkan logika simetris kasual. Pihak yang kalah dalam hierarki RPS berada pada posisi rentan: jika nilai dadunya menang, ia hanya membatalkan damage namun tetap dibebani status Exposed; jika dadunya seri, damage normal tetap masuk; jika dadunya kalah, ia menderita malapetaka kehancuran total (Catastrophe).  
* **Pilar 4: Ekonomi Multi-Fungsi & Informasi Parsial:** Keterbatasan aksi diatur oleh Action Heat yang secara mutlak melarang eksekusi kartu dasar yang sama selama 2 ronde berturut-turut. Fleksibilitas taktis dikendalikan oleh Tactical Chips sebagai instrumen belanja tiga arah: Reroll dadu, Scan kartu jebakan lawan, atau memicu Heat Override paksa.  
* **Pilar 5: Perang Psikologis Tertutup & Comeback Engine:** Resolusi eksekusi puncak menggunakan mekanisme Blind Simultaneous Call antara Overdrive (pengganda damage masif) melawan Immune (pembatal damage total 0 HP). Ditopang oleh mekanik Last Stand pada ambang kritis (HP \<= 2\) yang menyuntikkan dadu tambahan serta hak Desperate Overdrive gratis demi terciptanya skenario pembalikan skor yang menegangkan.

# **Bagian 2: Arsitektur Produk, Ergonomi & User Flow (PRD)**

# **2.1 Platform & Ergonomi Layar**

Aplikasi dirancang dengan paradigma Mobile-First Responsive PWA:

* **Mobile Layout (Portrait 9:16):** Tata letak dioptimalkan untuk pengoperasian satu tangan. Seluruh elemen input interaktif (Action Deck, Reroll, Scan, Heat Override, dan Blind Call) berada di zona jangkauan ibu jari (40% area terbawah layar). Area sentuh (touch target) ditetapkan minimal 48x48 piksel dengan margin pemisah minimal 8 piksel guna mencegah insiden salah tekan (*fat-finger prevention*).  
* **Desktop Layout (Centered Arcade Frame):** Pada resolusi desktop / tablet lanskap, viewport game dikunci pada rasio arcade portrait terpusat (lebar maksimum 460px–500px). Ruang kosong di sisi kiri dan kanan diisi oleh latar belakang tekstur halftone brutalist serta panel samping minimalis opsional yang menampilkan log kalkulasi ronde dan tabel referensi cepat hierarki RPS.  
* **Durasi Sesi:** Total durasi duel terkunci antara 3 hingga 5 menit (setara 5 hingga 8 ronde dinamis), dipercepat oleh kompresi damage dan status Overheat Match.

# **2.2 Alur Pengguna Utama (App Screen Map)**

```
[Splash / Title Screen]
       │
       ▼
[Character & Enemy Select] ──(Inspeksi Dadu & Pasang Contingency)──┐
       │                                                          │
       ▼                                                          ▼
[60s Quick Guide / Onboarding] (Opsional)                [Fase 0: Prep Arena]
       │                                                          │
       └─────────────────────────┬────────────────────────────────┘
                                 ▼
                       [Arena Duel Screen]
                     (Fase 1 ➔ 2 ➔ 3 ➔ 4 Loop)
                                 │
                                 ▼
                     [Victory / Defeat Screen]
                   (Statistik & Rematch 1-Tap)
```

* **Splash / Title Screen:** Memuat tipografi logo brutalist OVERDRIVE, tombol "PLAY DUEL", tautan "60s QUICK GUIDE", dan toggle panel "SETTINGS" (Audio, Timer Mode, Haptics).  
* **Character & Enemy Select:** Pemain memilih karakter, memilih arketipe bot AI, menginspeksi sebaran 6 sisi Rigged Die secara transparan, serta memilih 1 kartu Face-Down Contingency dari inventori sebelum memasuki arena.  
* **Arena Duel Screen:** Viewport pertarungan interaktif yang menjalankan mesin state 4 fase ronde hingga salah satu entitas mencapai 0 HP.  
* **Victory / Defeat Screen:** Rekapitulasi paska pertarungan: Durasi duel, kalkulasi Total Damage, efisiensi Blind Call, jumlah Tactical Chips yang dicuri/dibelanjakan, serta tombol aksi cepat "REMATCH" dan "GANTI LAWAN".

# **2.3 Micro-Onboarding (60 Detik, Opsional)**

Sistem tutorial menghindari eksposisi teks pasif. Pemain diarahkan masuk ke dalam 1 ronde simulasi interaktif terkontrol dengan panduan 4 langkah coach-mark bergaya komik pop-art:

1. **Coach-Mark 1 (Inspeksi & Pilih):** Penjelasan membaca susunan Rigged Die lawan dan mengeksekusi kartu RPS di Action Deck bawah.  
2. **Coach-Mark 2 (Manajemen Chip):** Demonstrasi penggunaan Tactical Chip untuk melakukan Reroll lemparan buruk atau melakukan Scan kartu jebakan.  
3. **Coach-Mark 3 (Action Heat & Override):** Visualisasi pendinginan tombol aksi dan mekanisme pembukaan paksa Heat Override seharga 2 Chip.  
4. **Coach-Mark 4 (Puncak Blind Call):** Simulasi taruhan buta Overdrive versus Immune di fase eksekusi.

Tombol "SKIP TUTORIAL" permanen diletakkan di pojok kanan atas. Selain onboarding awal, seluruh elemen HUD (Rigged Die strip, ikon status, kartu tertutup) mendukung fungsionalitas Long-Press (Mobile) atau Hover (Desktop) untuk memunculkan Quick-Tooltip informatif instan.

# **Bagian 3: Art Direction, UI/UX & Game Feel ("The Juice") (PRD)**

# **3.1 Art Direction — Brutalist Pop-Art Arcade Fighting**

Gaya visual mengusung persilangan kontras tinggi antara poster brutalist modern dan estetika arcade punk 90-an. Karakteristik visual meliputi:

* Garis luar (*outline*) hitam pekat tebal berukuran 3px hingga 4px.  
* Bayangan jatuh keras tanpa gradien blur (*hard offset drop shadow* 4px–6px, warna hitam murni \#000000).  
* Kemiringan dinamis struktural (-2° hingga \-4°) pada kartu, tombol HUD, dan banner status.  
* Tekstur halftone / Ben-Day dots berdensitas rendah sebagai elemen latar belakang arena.

## **Palet Warna Semantik**

| Token Semantik | Kode Hex | Peruntukan Visual Utama |
| :---- | :---- | :---- |
| Canvas Dark | `#121216` | Latar belakang dasar arena, tekstur grid, dan kontainer utama |
| Ink Black | `#000000` | Garis tepi tebal, drop shadow keras, tipografi judul |
| Attack / Danger | `#FF2A54` | Aksi Attack, Overdrive Call, garis bahaya Overheat, damage visual |
| Warning Yellow | `#FFE600` | Lencana Action Heat 1/2, indikator kritis, pemicu timer |
| Guard / Defense | `#00E5FF` | Aksi Guard, lencana status Immune, perisai pertahanan |
| Trick / Sabotage | `#D500F9` | Aksi Trick, status Shattered, jebakan Contingency |
| Tactical Economy | `#B8FF00` | Indikator Tactical Chips, tombol Reroll, Momentum glow |
| Surface Light | `#F8FAFC` | Latar panel kartu, tipografi baca utama, kontras teks |

# **3.2 Representasi Karakter — SVG Vector-Based**

Seluruh visual petarung dibangun murni menggunakan format SVG vektor hierarkis (*grouped layers*: root, torso, head, arm-weapon, aura-fx) dengan bobot berkas di bawah 50KB per karakter. Hal ini mengeliminasi blur resolusi pada layar DPI tinggi dan memfasilitasi manipulasi DOM prosedural:

* **Idle Breathing:** Modulasi skala transform transform-origin bottom `scaleY(1.00)` ke `scaleY(1.03)` siklus 1.8 detik.  
* **Attack Lunge:** Translasi cepat sumbu Y/X sejauh 24px ke arah lawan disertai distorsi sudut 6° dan efek garis tebasan vektor.  
* **Guard Stance:** Translasi mundur 8px dengan kemunculan barrier poligon neon bergaris luar tebal.  
* **Hit Recoil:** Deformasi horizontal, getaran translasi acak 6px, serta kedipan siluet putih murni (*flash overlay*) selama 100ms.  
* **Shattered State:** Lapisan retakan kaca vektor semi-transparan yang memotong potret karakter secara permanen selama status aktif.  
* **Last Stand Aura:** Pancaran gelombang SVG bergerigi warna merah-kuning (\#FF2A54 / \#FFE600) yang berdenyut cepat di balik siluet karakter.

# **3.3 Tata Letak HUD & Solusi UX (4 Zona Layar Mobile-First)**

```
┌────────────────────────────────────────────────────────┐
│ [ZONA 1: MUSUH AI - 25%]                               │
│ [Portrait SVG] [HP Bar: ■■■■■■□□□□] [OD:●○] [IM:●]    │
│ [Chips: ◆◆◇◇◇] [Contingency: 🂠 [SCAN 1◆]]              │
│ [Rigged Die Strip: [ 2 ][ 2 ][ 3 ][ 5 ][ 6 ][ ★ ] ]    │
├────────────────────────────────────────────────────────┤
│ [ZONA 2: PANGGUNG TENGAH / ARENA STAGE - 35%]          │
│                                                        │
│       [CARD CLASH]                  [DICE ROLL]        │
│      [ ATTACK (P) ]     VS        [ TRICK (AI) ]       │
│         [ 5 ]                       [ 2 ]              │
│                     DELTA: +3                          │
│                                                        │
│            [STATUS: EXPOSED] [MOMENTUM]                │
├────────────────────────────────────────────────────────┤
│ [ZONA 3: STATUS PEMAIN - 10%]                          │
│ [Portrait Mini] [HP Bar: ■■■■■■■■□□] [Chips: ◆◆◆◇◇]    │
│ [OD: ●●] [IM: ●] [Rigged Die Strip: [1][1][5][5][6][6]]│
├────────────────────────────────────────────────────────┤
│ [ZONA 4: ACTION DECK - 30% - ZONA IBU JARI]            │
│ ┌──────────────┐ ┌──────────────┐ ┌──────────────────┐ │
│ │    ATTACK    │ │    GUARD     │ │      TRICK       │ │
│ │  (HEAT 1/2)  │ │   [READY]    │ │   🔥 LOCKED 🔥   │ │
│ └──────────────┘ └──────────────┘ │ OVERRIDE (2◆) (T)│ │
│ ┌───────────────────────────────┐ └──────────────────┘ │
│ │ [SKILL UNIK: BLOODLUST READY] │                      │
│ └───────────────────────────────┘                      │
└────────────────────────────────────────────────────────┘
```

1. **Zona Musuh (Atas — 25% Layar):** Menampilkan Potret SVG AI, Bar HP besar dengan angka riil, slot indikator OD dan Immune, jumlah Tactical Chips, kartu Contingency tertutup musuh dengan tombol cepat terintegrasi "SCAN \[1 Chip\]", serta The Rigged Die Strip permanen berisi 6 kotak angka nilai dadu musuh.  
2. **Zona Panggung Tengah / Arena Stage (Tengah — 35% Layar):** Ruang benturan animasi kartu Clash, pelemparan dadu fisika 2D, kalkulator visual Delta selisih angka, badge status aktif, dan callout teks komentator arena.  
3. **Zona Status Pemain (Tengah-Bawah — 10% Layar):** Status ringkas pemain: Bar HP, strip Rigged Die, indikator slot OD/Immune, sisa Tactical Chips, dan status kartu jebakan milik sendiri.  
4. **Zona Action Deck (Bawah — 30% Layar):** Tiga tombol utama (ATTACK, GUARD, TRICK) berdimensi masif, ditambah bilah Skill Unik.  
   * **UX Action Heat:** Tombol yang dieksekusi ronde lalu ditandai lencana peringatan oranye "HEAT 1/2". Jika dieksekusi 2x beruntun, tombol terkunci total ("🔥 LOCKED"). Bila pemain memiliki \>= 2 Chip, tombol beralih menampilkan "OVERRIDE (2 CHIPS)" yang mewajibkan konfirmasi 2-tahap (tap sekali untuk *arm*, tap kedua atau tahan 0.4 detik untuk *commit*) guna menghindari pembelanjaan Chip yang tidak disengaja.  
   * **UX Fase 3 (Drama Focus Overlay):** Saat Blind Call terjadi, seluruh viewport meredup ke 85% opacity hitam dengan garis kecepatan komik (*speedlines*). Layar memunculkan dua kartu modal interaktif raksasa dengan timer mundur 5 detik (dapat dinonaktifkan via mode Santai di Settings).

# **3.4 Game Feel ("The Juice"), Animasi, Kamera & Komentator Audio-Visual**

* **Screen Shake Terkalibrasi:**  
  * *Normal Hit:* Amplitudo 3px, durasi 120ms.  
  * *Heavy Hit / Shattered:* Amplitudo 7px, durasi 200ms.  
  * *Critical / Catastrophe / Mirror Trap:* Amplitudo 14px, durasi 350ms pada poros XY acak.  
* **Hit-Stop (Freeze Frame):** Interupsi visual total selama 80ms pada benturan kartu, 120ms pada adu dadu, dan 180ms saat kartu Blind Call diungkap secara simultan untuk menegaskan bobot benturan mekanik.  
* **Fisika Dadu & Chip:** Dadu dilempar dengan kurva lintasan *spring cubic-bezier* disertai rotasi multi-axis dan deselerasi benturan dinding. Pembakaran Tactical Chip memicu pelepasan partikel keping neon yang melesat dari HUD pemain menuju pusat arena sebelum pecah menjadi serpihan cahaya.  
* **Dynamic Camera Tilt & Moment Pacing:** Pada fase krusial (Clash seri, aktivasi Overdrive Call, eksekusi Mirror Trap, atau kondisi Last Stand), kontainer game melakukan rotasi dramatis \-3° hingga \+3° dipadukan dengan pembesaran zoom-in 1.05x selama 0.8 hingga 1.2 detik sebelum meresolusi langkah berikutnya. Jeda ini dapat dilewati seketika dengan sentuhan layar.  
* **Sistem Komentator Audio-Visual:**  
  * *Visual Banner:* Tipografi raksasa memotong layar dengan kemiringan dinamis ("SHATTERED\!", "FULL NEGATE\!", "HEAT OVERRIDE\!", "LAST STAND ACTIVATED\!").  
  * *Audio Synthesizer (Web Audio API):* Pemicuan audio sintesis berlatensi 0ms: denting koin berat saat belanja chip, derak kayu/batu saat dadu berguling, raungan sirine distorsi saat Overdrive Call, serta suara kaca hancur saat status Shattered diaplikasikan.

# **Bagian 4: Desain Mekanik Inti — GDD OVERDRIVE v5.0**

# **4.1 Fase Persiapan Pra-Duel (Fase 0 — Strategy Layer)**

## **A. The Rigged Die (Informasi Terbuka)**

Dadu standar D6 dihapus secara mutlak. Setiap karakter memiliki dadu asimetris 6 sisi unik yang terbuka transparan untuk dianalisis oleh kedua belah pihak sepanjang pertarungan.

| Karakter | Komposisi 6 Sisi Dadu | Nilai Rata-Rata | Profil Probabilitas Taktis |
| :---- | :---- | :---- | :---- |
| **Kael** *(Vanguard)* | `[ 1, 1, 5, 5, 6, 6 ]` | 4.00 | *High-Variance Gambler.* 33.3% resiko angka terendah (1), 66.7% dominasi angka tinggi (5–6). Sangat bergantung pada reroll. |
| **Mira** *(Bastion)* | `[ 3, 3, 4, 4, 4, 5 ]` | 3.83 | *The Steady Wall.* Konsistensi pertahanan mutlak. Nilai minimum 3, tidak memiliki angka ekstrem, stabil memenangkan adu angka menengah. |
| **Vex** *(Trickster)* | `[ 2, 2, 3, 5, 6, ★ ]` | Variabel (3.60) | *The Chaos Rig.* Memiliki sisi anomali \[★\]. Bernilai dasar 0, namun otomatis mencuri 1 Tactical Chip lawan ATAU menimpakan status Exposed seketika. |

## **B. Face-Down Contingency (Informasi Tertutup)**

Setiap petarung memilih 1 kartu jebakan rahasia di awal laga. Kartu ini terpasang telungkup, tidak terlihat oleh lawan (kecuali dilakukan aksi Scan), aktif secara otomatis saat kondisi pemicu terpenuhi, dan langsung hangus (*burned*) setelah 1 kali penggunaan per duel.

| Kartu Contingency | Kondisi Pemicu Otomatis | Efek Resolusi Mekanik |
| :---- | :---- | :---- |
| **Mirror Trap** | Lawan mengumumkan *Overdrive Call* di Fase 3\. | Membatalkan eksekusi Overdrive seketika; memantulkan damage murni \-2 HP langsung ke tubuh penyerang. |
| **False Flag** | Karakter terkena penalti status *Shattered*. | Mengabaikan seluruh penalti Shattered ronde tersebut; seketika merebut status Momentum (+1 Dadu) untuk ronde berikutnya. |
| **Double Down** | Hasil lemparan dadu Fase 2 bernilai seri (*Tie / Delta 0*). | Karakter dinyatakan menang adu dadu secara mutlak; musuh seketika menderita status Exposed. |

# **4.2 Core Turn Loop (Siklus Ronde Fase 0 Hingga Fase 4\)**

```
[FASE 0: PRE-MATCH] ➔ Pilih Karakter, Susun Rigged Die & Pasang 1 Contingency Rahasia
         │
         ▼
[FASE 1: ACTION SELECTION & HEAT CHECK]
 ├─ Evaluasi Action Heat (Cek apakah aksi terkunci 2x beruntun)
 ├─ Opsi Belanja Chip: Heat Override (2 Chips) / Scan Contingency (1 Chip)
 └─ Kunci Pilihan Aksi (Attack / Guard / Trick) secara simultan
         │
         ▼
[FASE 2: DICE CLASH & TACTICAL INTERVENTION]
 ├─ Lempar Rigged Die masing-masing (Hitung modifikasi status: Momentum / Exposed)
 ├─ Protokol Reroll Loser-First (Pihak angka lebih rendah berhak bayar 1 Chip per reroll)
 └─ Resolusi Nilai Akhir & Hitung Selisih Angka (Delta = |Dadu A - Dadu B|)
         │
         ▼
[FASE 3: THE PEAK MIND-GAME (BLIND CALL)]
 ├─ Khusus benturan melibatkan Aksi ATTACK
 ├─ Penyerang: Putuskan OVERDRIVE CALL (Burn 1 OD Slot) atau SIMPAN
 ├─ Bertahan: Putuskan IMMUNE CALL (Burn 1 Immune Slot) atau TERIMA
 └─ Evaluasi Pemicu Contingency (Contoh: Mirror Trap)
         │
         ▼
[FASE 4: DAMAGE RESOLUTION & CLEANUP]
 ├─ Terapkan Tangga Damage & Penalti Status (Exposed, Shattered, Momentum)
 ├─ Transfer Tactical Chips hasil aksi Trick atau Guard
 ├─ Pembaruan Action Heat Counter
 └─ Evaluasi Status Menang / Kalah / Last Stand (HP <= 2)
```

## **Aturan Operasional Detail**

* **Mekanika Action Heat:** Setiap kartu aksi dasar (Attack, Guard, Trick) mencatat riwayat penggunaan. Jika suatu kartu dimainkan pada ronde `N` dan `N+1`, maka pada ronde `N+2` kartu tersebut berstatus Overheat dan terkunci dari penggunaan biasa.  
* **Mekanika Tactical Chips:** Token sumber daya mikro yang dimiliki setiap petarung (stok awal berbeda per karakter). Memiliki 3 fungsi utilitas deterministik:  
  1. *Reroll Rigged Die (1 Chip):* Mengocok ulang dadu pada Fase 2\. Mengikuti protokol ketat: pihak dengan angka dadu terendah wajib memutuskan reroll terlebih dahulu. Pihak yang unggul berhak merespons reroll balasan setelahnya.  
  2. *Scan Contingency (1 Chip):* Dilakukan pada Fase 1\. Membuka kartu jebakan tertutup milik musuh selama sisa ronde tersebut.  
  3. *Heat Override (2 Chips):* Dilakukan pada Fase 1\. Membuka kunci kartu aksi yang sedang terkena status Overheat agar dapat dimainkan secara legal.  
* **Blind Simultaneous Call (Fase 3):** Terjadi hanya jika salah satu atau kedua pemain memainkan Attack. Penyerang memilih secara rahasia apakah membakar 1 slot Overdrive (menaikkan damage ke Tier 3 / Tier 4). Pihak bertahan secara rahasia memilih apakah membakar 1 slot Immune (membatalkan seluruh damage menjadi 0 HP mutlak). Keputusan dibuka serentak.  
* **Mekanika Last Stand:** Aktif secara pasif dan permanen saat HP petarung tersisa \<= 2\. Memberikan keuntungan instan:  
  * Tambahan \+1 Rigged Die permanen pada setiap lemparan Fase 2 (ambil nilai dadu tertinggi di antara keduanya).  
  * Jika stok Overdrive pemain bernilai 0/2 saat memasuki kondisi ini, pemain langsung dihadiahi \+1 Desperate Overdrive gratis.

# **4.3 Matriks Resolusi RPS, Tangga Damage & Kamus Status**

## **Doktrin Asimetri "Pihak Lemah Tetap Dirugikan"**

Dalam OVERDRIVE v5.0, memenangkan lemparan dadu saat posisi hierarki RPS Anda kalah tidak memberikan pembalikan damage. Entitas yang berada di sisi lemah RPS telah kehilangan inisiatif taktis; dadu yang tinggi hanya berfungsi sebagai manuver pertahanan darurat untuk mencegah luka fisik, namun posisi tubuh tetap limbung sehingga dibebani status Exposed.

## **Tabel 4.1: Matriks Resolusi Pertemuan Aksi Dasar Lengkap**

| Aksi P1 | Aksi P2 | Kondisi Dadu | Pemenang Resolusi | Hasil Efek Mekanik & Resolusi Status |
| :---- | :---- | :---- | :---- | :---- |
| **Attack** | **Trick** | P1 \> P2 | P1 (Attack) | **Heavy Hit (Tier 2).** P2 menderita \-2 HP. Trick musuh digagalkan total. |
| **Attack** | **Trick** | P1 \= P2 | P1 (Attack) | **Normal Hit (Tier 1).** P2 menderita \-1 HP. Inisiatif serangan tetap tembus. |
| **Attack** | **Trick** | P1 \< P2 | P2 (Trick) | **Trick Evaded.** P1 Miss (0 Damage). P2 mencuri 1 Tactical Chip dari P1 dan menimpakan status Exposed pada P1. |
| **Trick** | **Guard** | P1 \> P2 | P1 (Trick) | **Shield Crush.** P2 terkena status **Shattered** (Guard hancur untuk 1 ronde berikutnya). P1 mencuri 2 Tactical Chips. P2 menerima 0 Damage fisik. |
| **Trick** | **Guard** | P1 \= P2 | P1 (Trick) | **Guard Sapped.** P1 mencuri 1 Tactical Chip dari P2. Pertahanan P2 goyah namun tidak Shattered. |
| **Trick** | **Guard** | P1 \< P2 | P2 (Guard) | **Iron Deflection.** Trik P1 dinetralkan total. P2 sukses mengamankan pertahanan dan memanen \+1 Tactical Chip dari bank pool. |
| **Guard** | **Attack** | P1 \> P2 | P1 (Guard) | **Perfect Guard.** P2 terpelanting (0 Damage ke P1). P1 memanen \+2 Tactical Chips dari pool dan memperoleh status Momentum (+1 Dadu di ronde berikutnya). |
| **Guard** | **Attack** | P1 \= P2 | P1 (Guard) | **Standard Block.** Serangan diredam total (0 Damage ke P1). P1 memanen \+1 Tactical Chip dari bank pool. |
| **Guard** | **Attack** | P1 \< P2 | P2 (Attack) | **Guard Pierced.** Pertahanan ditembus. P1 menerima **Normal Hit (Tier 1, \-1 HP)**. P1 gagal memanen Tactical Chip apa pun. |
| **Attack** | **Attack** | P1 \> P2 | P1 (Attack) | **Counter Slash.** P1 mendaratkan damage berdasarkan selisih angka: Delta 1–2 \= Tier 1 (-1 HP), Delta 3+ \= Tier 2 (-2 HP). P2 menerima status Exposed. |
| **Attack** | **Attack** | P1 \= P2 | Seri (Clash) | **Cross-Counter Parity.** Saling melukai\! Kedua pemain menerima **Normal Hit (Tier 1, \-1 HP)** serentak. |
| **Trick** | **Trick** | P1 \> P2 | P1 (Trick) | **Mind Supremacy.** P1 mencuri 1 Tactical Chip dari P2 dan memberikan status Exposed pada P2 untuk ronde berikutnya. |
| **Trick** | **Trick** | P1 \= P2 | Seri (Stalemate) | **Mutual Bluff.** Tidak ada chip yang berpindah tangan. Kedua pemain tidak menderita status apa pun. |
| **Guard** | **Guard** | Bebas | Tidak Ada | **Total Stalemate.** Ronde pasif mutlak. Kedua pemain tidak menerima damage, tidak memanen chip, dan kedua aksi Guard masuk hitungan Action Heat. |

## **Tabel 4.2: Tangga Damage (Damage Ladder) & Aturan Overheat Match**

| Tingkatan Damage | Nama Tingkatan | Nilai Pengurangan HP | Syarat Pemicu Mekanik |
| :---- | :---- | :---- | :---- |
| **Tier 0** | Miss / Deflect | 0 HP | Dadu kalah saat bertahan, aksi Guard sukses menang dadu, atau intervensi Full Negate dari kartu Immune. |
| **Tier 1** | Normal Hit | \-1 HP | Attack menang adu dadu dengan Delta selisih angka 1–2, Guard tertembus dadu kalah, atau hasil Clash Attack vs Attack seri. |
| **Tier 2** | Heavy Hit | \-2 HP | Attack vs Trick menang dadu telak, atau Attack vs Attack menang dengan Delta selisih angka \>= 3\. |
| **Tier 3** | Critical Hit | \-3 HP | Pemicuan **Overdrive Call** yang sukses menembus pertahanan lawan (tanpa perlindungan Immune musuh). |
| **Tier 4** | Catastrophe | Instant Kill / K.O. | Overdrive Call yang dieksekusi terhadap musuh yang sedang menderita status **Shattered** ATAU **Exposed**. |

*Aturan Khusus Overheat Match:* Apabila duel mencapai **Ronde 8+** ATAU kedua pemain telah menghabiskan seluruh stok Overdrive (keduanya 0/2 OD), kondisi Overheat Match aktif: seluruh serangan yang berhasil masuk (minimal Tier 1\) otomatis dinaikkan kekuatannya sebesar **\+1 Tier Damage**.

## **Tabel 4.3: Kamus Status Efek Lengkap**

| Nama Status Efek | Durasi Aktif | Efek Mekanik Positif / Negatif | Metode Penawar / Hilang |
| :---- | :---- | :---- | :---- |
| **Momentum** | 1 Ronde berikutnya | **Buff:** Karakter melempar \+1 Rigged Die tambahan pada lemparan Fase 2 (ambil angka tertinggi). | Hangus otomatis setelah Fase 2 selesai dieksekusi. |
| **Exposed** | 1 Ronde berikutnya | **Debuff:** Pertahanan terbuka lebar. Jika terkena hit serangan di ronde ini, damage dinaikkan \+1 Tier. Jika musuh memicu Overdrive, damage langsung menjadi Catastrophe (Tier 4). | Selesai otomatis di akhir ronde jika tidak terkena damage serangan. |
| **Shattered** | 1 Ronde penuh | **Krippled:** Status kelumpuhan fatal akibat hancurnya pertahanan oleh Trick. Karakter dilarang memilih aksi Guard, dilarang belanja Tactical Chip, dan dilarang memakai slot Immune. | Pulih otomatis setelah 1 ronde terlewati penuh, kecuali dipicu ulang oleh Trick musuh. |
| **Action Heat** | Kumulatif | **Restriksi:** Menghitung repetisi aksi identik. Penggunaan 2x beruntun mengunci tombol di ronde berikutnya, mewajibkan belanja Heat Override (2 Chips) untuk membukanya. | Direset menjadi dingin (0) saat karakter memainkan jenis kartu aksi dasar yang berbeda. |
| **Last Stand** | Permanen paska aktif | **Desperate Buff:** Aktif mutlak saat HP \<= 2\. Melempar \+1 Dadu permanen di semua adu dadu, serta langsung memperoleh \+1 slot Desperate Overdrive jika stok saat itu kosong. | Bertahan hingga akhir duel (tidak dapat dihilangkan). |

# **4.4 Roster Karakter Wave 1 (Spesifikasi Lengkap)**

| Karakter | HP | OD | IM | Chips | Komposisi Sisi Dadu | Kemampuan Spesial & Pasif Karakter |
| :---- | :---- | :---- | :---- | :---- | :---- | :---- |
| **Kael** *(The Ashen Vanguard)* | 7 | 2 | 1 | 3/3 | `[ 1, 1, 5, 5, 6, 6 ]` | **Pasif: Bloodlust.** Setiap kali Kael berhasil mendaratkan hit Tier 2 atau lebih tinggi ke musuh, Kael seketika meregenerasi \+1 Tactical Chip secara gratis. |
| **Mira** *(The Iron Bastion)* | 10 | 2 | 2 | 4/4 | `[ 3, 3, 4, 4, 4, 5 ]` | **Aktif (1x per duel): Aegis Surge.** Dapat diaktifkan saat memilih Guard di Fase 1\. Memulihkan 1 HP yang hilang dan langsung mengisi \+2 Tactical Chips dari bank pool. |
| **Vex** *(The Gambler Rogue)* | 8 | 2 | 1 | 5/5 | `[ 2, 2, 3, 5, 6, ★ ]` | **Aktif (1x per duel): Fate Rig.** Memaksa sisi dadu \[★\] miliknya untuk aktif seketika di Fase 2 tanpa lemparan dadu, sekaligus membalikkan nilai dadu musuh ronde itu menjadi angka terendah (1). |

## **Profil Taktis & Sinergi Karakter v5.0**

* **Kael:** Dirancang untuk pemain bertipe penyerang agresif. Sebaran dadunya ekstrem: dua pertiga sisi dadu bernilai monster (5 dan 6), namun sepertiga lainnya bernilai 1 yang mematikan dirinya sendiri. Kael wajib mengamankan keping Tactical Chips untuk mereroll angka 1 tersebut menjadi 5 atau 6\. Begitu musuh limbung terkena Exposed, Kael mengunci kemenangan via Overdrive Catastrophe.  
* **Mira:** Karakter kontrol tempo dengan pool HP tertinggi (10 HP) dan 2 slot Immune. Strategi utamanya adalah memperbanyak eksekusi Guard untuk menguras chip lawan sembari memanen sumber dayanya sendiri. Dengan batas dadu bawah bernilai 3, Mira sangat jarang kalah adu angka melawan serangan musuh bernilai rendah. Ia memenangkan duel lewat perang atrisi dan penipisan Overdrive musuh.  
* **Vex:** Karakter pengacau pikiran lawan dengan modal Tactical Chips tertinggi (5 keping). Vex dirancang untuk mengeksploitasi musuh yang suka bertahan dengan melancarkan Trick pemecah perisai (Shattered). Vex memiliki fleksibilitas tinggi untuk melakukan Scan dan Reroll berulang kali. Sisi dadu anomali \[★\] miliknya membuat musuh selalu berada dalam ketidakpastian matematis.

# **4.5 Studi Kasus Alur Permainan v5.0 (Playtest Walkthrough 5 Ronde)**

Skenario duel autentik antara **Kael** (Pemain) melawan **Mira** (AI Musuh).

## **Fase 0: Setup & Strategic Deployment**

* **Kael:** HP 7, Chips 3/3, OD 2/2, IM 1/1. Dadu: `[1, 1, 5, 5, 6, 6]`. Memasang kartu tertutup: **Double Down**.  
* **Mira:** HP 10, Chips 4/4, OD 2/2, IM 2/2. Dadu: `[3, 3, 4, 4, 4, 5]`. Memasang kartu tertutup: **Mirror Trap**.

## **Ronde 1: Inisiasi Taktis & Adu Agresi**

* **Fase 1 (Pilihan Aksi):** Kael memilih **Attack**. Mira memilih **Guard**.  
* **Fase 2 (Adu Dadu):**  
  * Kael melempar dadu: mendarat di angka **\[ 5 \]**.  
  * Mira melempar dadu: mendarat di angka **\[ 4 \]**.  
  * Pihak kalah dadu (Mira) berhak reroll: Mira menolak reroll (menyimpan chip).  
  * Delta \= \|5 \- 4\| \= 1\.  
* **Fase 3 (Blind Call):** Kael memilih **SIMPAN** (tidak memakai Overdrive di ronde pembuka). Mira memilih **TERIMA** (menyimpan slot Immune).  
* **Fase 4 (Resolusi):** Kael (Attack) vs Mira (Guard). Dadu Kael menang (5 \> 4). Status: *Guard Pierced*. Mira menerima Normal Hit (-1 HP).  
  * *Skor paska Ronde 1:* Kael 7 HP (Heat: Attack 1/2) \| Mira 9 HP (Heat: Guard 1/2). Chip & OD tetap.

## **Ronde 2: Scan Contingency, Reroll & Pembacaan Jebakan**

* **Fase 1:** Kael membakar 1 Tactical Chip untuk melakukan **Scan Contingency**. Kartu tertutup Mira terbuka: terkonfirmasi **Mirror Trap**\! Kael tahu bahwa meluncurkan Overdrive saat ini adalah bunuh diri taktis. Kael memilih **Attack** (mengambil resiko Action Heat). Mira memilih **Attack**.  
* **Fase 2 (Adu Dadu):**  
  * Kael melempar dadu: mendarat di angka sial **\[ 1 \]**\!  
  * Mira melempar dadu: mendarat di angka konsisten **\[ 4 \]**.  
  * Sesuai protokol, pihak kalah angka (Kael) wajib memutuskan reroll terlebih dahulu. Kael membakar 1 Tactical Chip lagi untuk **Reroll**: dadu berputar dan mendarat di angka **\[ 6 \]**\!  
  * Mira (angka 4 vs 6\) memutuskan merespons dengan membakar 1 Tactical Chip untuk **Reroll**: dadu Mira mendarat di angka **\[ 5 \]**.  
  * Skor akhir dadu: Kael \[6\] vs Mira \[5\]. Kael menang adu dadu dengan Delta \= 1\.  
* **Fase 3 (Blind Call):** Kael menolak Overdrive karena tahu Mirror Trap aktif. Mira menolak Immune.  
* **Fase 4 (Resolusi):** Attack vs Attack. Kael menang dadu (6 \> 5, Delta 1). *Counter Slash Tier 1*. Mira terkena damage \-1 HP dan menderita status **Exposed**. Kael mengaktifkan pasif Bloodlust? Tidak, karena damage hanya Tier 1 (syarat minimal Tier 2).  
  * *Skor paska Ronde 2:* Kael 7 HP (Heat: Attack 2/2 \-\> **OVERHEAT LOCKED\!**, Chips: 1/3) \| Mira 8 HP (Status: Exposed, Chips: 3/4, Heat: Attack 1/2).

## **Ronde 3: Jebakan Action Heat & Pembelian Heat Override**

* **Fase 1:** Tombol Attack milik Kael terkunci api (*🔥 LOCKED*). Menyadari Mira berada dalam status Exposed, Kael sangat bernafsu melancarkan Attack untuk menghabisi Mira. Namun Kael hanya memiliki 1 Tactical Chip\! Kael **tidak mampu** membayar Heat Override (butuh 2 Chip). Kael terpaksa memilih **Guard** untuk mendinginkan Heat. Mira (AI cerdas membaca bahwa Attack Kael terkunci) memprediksi Kael akan Guard, sehingga Mira mengeksekusi **Trick**\!  
* **Fase 2 (Adu Dadu):**  
  * Kael melempar dadu: mendarat di angka **\[ 5 \]**.  
  * Mira melempar dadu: mendarat di angka **\[ 3 \]**.  
  * Kael unggul dadu (5 \> 3).  
* **Fase 4 (Resolusi):** Guard (Kael) vs Trick (Mira). Berdasarkan Matriks Resolusi: Guard vs Trick di mana Guard menang dadu (5 \> 3\) menghasilkan *Iron Deflection*. Manuver Trick Mira gagal total\! Kael memanen \+1 Tactical Chip dari bank pool.  
  * *Skor paska Ronde 3:* Kael 7 HP (Heat: Attack RESET ke 0, Guard 1/2, Chips: 2/3) \| Mira 8 HP (Exposed hilang, Heat: Trick 1/2, Chips: 3/4).

## **Ronde 4: Trick vs Guard, Ledakan Double Down & Shattered**

* **Fase 1:** Kael berganti haluan mengeksekusi **Trick**. Mira mengaktifkan skill uniknya **Aegis Surge** bersamaan dengan pemilihan kartu **Guard** (memulihkan HP Mira menjadi 9, dan chip Mira bertambah \+2 menjadi 5/4).  
* **Fase 2 (Adu Dadu):**  
  * Kael melempar dadu: angka **\[ 5 \]**.  
  * Mira melempar dadu: angka **\[ 5 \]**\!  
  * Terjadi kondisi **Tie / Seri** (Delta 0).  
  * *KARTU KONTINJENSI KAEL TERPICU:* **Double Down** menyala otomatis\! Kael dinyatakan menang adu dadu seketika, dan Mira langsung menderita status **Exposed**.  
* **Fase 4 (Resolusi):** Trick (Kael) vs Guard (Mira) dengan kemenangan dadu di tangan Kael. Terjadi *Shield Crush*\!  
  * Perisai Mira hancur lebur: Mira menderita status **Shattered** untuk ronde 5 (dilarang Guard, dilarang belanja chip, dilarang pakai Immune).  
  * Kael merampok 2 Tactical Chips milik Mira.  
  * *Skor paska Ronde 4:* Kael 7 HP (Chips: 4/3) \| Mira 9 HP (Status: **SHATTERED** & **EXPOSED**, Chips: 3/4). Kartu Double Down Kael hangus.

## **Ronde 5: Benturan Puncak — Blind Call & Eksekusi Catastrophe**

* **Fase 1:** Mira yang berstatus Shattered dilarang memilih Guard. Mira terdesak dan memilih **Attack** sebagai upaya pertahanan terakhir. Kael (seluruh Heat bersih, chip melimpah) meluncurkan aksi pamungkas: **Attack**\!  
* **Fase 2 (Adu Dadu):**  
  * Kael melempar: angka **\[ 6 \]**\!  
  * Mira melempar: angka **\[ 4 \]**.  
  * Mira dilarang melakukan Reroll karena status Shattered mengunci pembelanjaan chip.  
  * Kael menang dadu mutlak (6 vs 4).  
* **Fase 3 (The Blind Call Overlay):**  
  * Layar meredup ke *Drama Focus Overlay*.  
  * Kael mengumumkan **OVERDRIVE CALL**\! (Membakar 1 slot OD).  
  * Karena Mira menderita status Shattered, Mira dilarang secara aturan untuk mengaktifkan kartu Immune\!  
  * *Apakah Contingency Mirror Trap Mira aktif?* Ya\! Syarat Mirror Trap adalah: "Lawan mengumumkan Overdrive Call".  
  * *Penyelesaian Tabrakan Aturan:* Mirror Trap Mira aktif \-\> membatalkan Overdrive Kael dan memantulkan 2 damage murni ke Kael\! Kael menerima \-2 HP (HP Kael turun dari 7 menjadi 5). Mirror Trap Mira hangus terbakar\!  
  * *Namun benturan dasar tetap berlangsung:* Serangan dasar Attack Kael tetap menang adu dadu melawan Attack Mira (6 vs 4). Mira sedang menyandang status **Exposed**\!  
* **Fase 4 (Resolusi Akhir):** Serangan Kael mendarat pada musuh yang Exposed. Berdasarkan Tangga Damage: Normal Hit Tier 1 dinaikkan menjadi Tier 2 (-2 HP). Pasif Bloodlust Kael aktif (memulihkan \+1 Chip).  
  * Duel berlanjut dengan keunggulan posisi Kael yang telah melucuti seluruh pertahanan jebakan dan perisai Mira.

# **Bagian 5: Desain AI Musuh (PvE Opponent Architecture) (PRD)**

Karena target v5.0 berfokus pada mode PvE yang berjalan secara lokal pada peramban klien, arsitektur kecerdasan buatan musuh dirancang bukan sebagai agen acak (random generator), melainkan sistem berbasis Heuristic Utility-Weight Tree yang memiliki pola psikologis unik namun tetap dapat dibaca (readable and outsmartable).

# **5.1 Matriks Kepribadian AI (Personality Profiles)**

* **Kael AI (The Aggressive Gambler):**  
  * *Bobot Pemilihan Aksi:* Attack (60%), Trick (25%), Guard (15%).  
  * *Logika Reroll:* Sangat agresif membakar chip jika dadu melempar angka 1\. Cenderung menolak reroll jika sudah memperoleh angka 5\.  
  * *Blind Call Bias:* Membakar Overdrive Call seketika jika pemain terkena status Exposed, tanpa memedulikan risiko kartu jebakan pemain.  
* **Mira AI (The Methodical Bastion):**  
  * *Bobot Pemilihan Aksi:* Guard (55%), Attack (30%), Trick (15%).  
  * *Logika Reroll:* Sangat hemat chip. Hanya melakukan reroll jika terancam menderita damage serangan besar (Tier 2+).  
  * *Blind Call Bias:* Mengutamakan reservasi Immune untuk menahan potensi Overdrive pemain. Sangat jarang melakukan Overdrive sendiri kecuali HP pemain berada di angka \<= 3\.  
* **Vex AI (The Mind-Thief):**  
  * *Bobot Pemilihan Aksi:* Trick (50%), Attack (30%), Guard (20%).  
  * *Logika Reroll:* Sering melakukan Scan kartu pemain di ronde awal. Gemar menggunakan Reroll untuk mengejar sisi anomali \[★\].  
  * *Blind Call Bias:* Sulit diprediksi; melakukan bluffing Overdrive pada 35% kondisi adu serang biasa untuk memaksa pemain membuang slot Immune secara percuma.

# **5.2 Heuristik Kesadaran Action Heat (Heat Awareness)**

AI memantau state array Action Heat pemain secara riil:

1. Jika aksi **Attack** pemain berstatus terkunci (*Overheat*):  
   * AI menurunkan bobot Guard milik dirinya hingga 0% (karena pemain mustahil menyerang).  
   * AI menaikkan bobot Trick (70%) dan Attack (30%).  
   * *Pengecualian:* Jika pemain memiliki Tactical Chips \>= 2, AI menyuntikkan faktor ketidakpastian sebesar 30% untuk mengantisipasi manuver **Heat Override** mendadak dari pemain.  
2. Jika aksi **Guard** pemain terkunci:  
   * AI menaikkan bobot Attack hingga 75% untuk mengeksploitasi ketiadaan dinding pertahanan pemain.

# **5.3 Algoritma Pengambilan Keputusan Blind Call AI**

```
IF Player_Is_Shattered == TRUE:
    AI_Overdrive_Probability = 95% // Target Catastrophe instan
ELSE IF Player_Is_Exposed == TRUE:
    IF AI_Has_OD_Available == TRUE:
        AI_Overdrive_Probability = 80%
ELSE IF Current_Clash == Attack_vs_Attack AND AI_Dice_Value > Player_Dice_Value:
    AI_Overdrive_Probability = 50% // Upaya finishing adu benturan
ELSE:
    AI_Overdrive_Probability = 10% // Simpan sumber daya

// Respon Defensif AI (Menentukan Penggunaan Immune)
IF Player_Played_Attack == TRUE AND AI_Has_Immune_Available == TRUE:
    IF AI_Is_Exposed == TRUE OR AI_Is_Shattered == TRUE:
        AI_Immune_Probability = 90% // Menghindari kematian Catastrophe
    ELSE IF Player_Has_OD_Available == TRUE AND Player_HP <= 2:
        AI_Immune_Probability = 75% // Prediksi Last Stand desperation attack
    ELSE:
        AI_Immune_Probability = 25% // Bluff-catch conservancy
```

# **5.4 Mode Tingkat Kesulitan (Difficulty Settings)**

* **Standard (Tactical PvE):** AI mengikuti kalkulasi probabilitas dasar dengan toleransi kesalahan 20% (melakukan aksi suboptimal pada situasi netral untuk memberikan celah belajar bagi pemain baru).  
* **Brutal (The Mind-Reader):** Toleransi kesalahan 0%. AI melacak pola kecenderungan kartu pemain dalam 3 ronde terakhir menggunakan rantai Markov sederhana (*simple transition matrix*), secara aktif menghitung nilai *mathematical expected value* (EV) tertinggi pada setiap belanja chip.

# **Bagian 6: Arsitektur Teknis & Tech Stack Ringan (PRD)**

# **6.1 Prinsip Arsitektur**

Sistem dikembangkan dengan filosofi *zero-overhead deterministic client engine*. Tidak ada round-trip ke server untuk pemrosesan state duel; seluruh logika RPS, lemparan dadu terbobot, perhitungan hierarki, dan respon AI dieksekusi secara instan pada thread utama JavaScript di peramban pengguna.

```
┌────────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                   │
│       Vite + React UI Components (Tailwind CSS)        │
│       Framer Motion (Spring Physics, Shake, Tilt)      │
├────────────────────────────────────────────────────────┤
│                    GAME LOGIC LAYER                    │
│   Zustand Store ── State Machine (Fase 0 hingga 4)     │
│   Deterministic RNG / Seeded Pseudo-Random Generator   │
├────────────────────────────────────────────────────────┤
│                   LOCAL DATA & AUDIO                   │
│   Web Audio API (Procedural Synthesizer & Sprites)     │
│   LocalStorage (Statistik, Settings, Unlocked Codex)   │
│   Service Worker (Offline Cache / PWA Manifest)        │
└────────────────────────────────────────────────────────┘
```

# **6.2 Rekomendasi Tech Stack**

* **Core Framework:** **Vite \+ React (TypeScript)**. Menghasilkan ukuran bundel JavaScript akhir yang sangat terkompresi (\< 120KB dasar), waktu kompilasi kilat, dan kepatuhan tipe ketat untuk seluruh enum state game.  
* **Styling & Layout:** **Tailwind CSS**. Implementasi desain brutalist pop-art secara efisien melalui utilitas bawaan (`border-4 border-black`, hard offset shadow `shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]`, dan rotasi dinamis `-rotate-2`).  
* **Animasi & Fisika:** **Framer Motion**. Eksekusi animasi transisi fase, pelemparan Rigged Die berbasis pegas (*spring physics*), screen shake deklaratif, dan manipulasi orientasi panggung paska benturan (*dynamic camera tilt*).  
* **Manajemen State & Game Engine:** **Zustand**. Menggunakan arsitektur toko terpusat murni yang memisahkan fungsi logika transisi fase (*pure action functions*) dari komponen antarmuka visual. Hal ini memudahkan *unit testing* matematis untuk memverifikasi 14 aturan adu kartu tanpa me-render DOM.  
* **Audio Engine:** **Web Audio API**. Implementasi sintesis frekuensi instan prosedural untuk SFX klik dan ketukan, dipadukan dengan pemuatan audio sprite terkompresi format `.webm` / `.opus` ringan untuk efek benturan berat, menjamin latensi 0ms di browser mobile (bebas delay sentuhan iOS WebKit).  
* **PWA & Offline Capability:** **Vite PWA Plugin (Workbox)**. Memastikan aset game, skrip, dan SVG di-cache sepenuhnya di cache lokal browser pengguna setelah muat pertama kali.

# **6.3 Performance Budget & Metrik Kinerja**

| Parameter Kinerja | Target Batas Ambang | Metode Validasi |
| :---- | :---- | :---- |
| **Initial Bundle Size** | \< 500 KB (Total terkompresi gzip) | Analisis Lighthouse & Rollup Visualizer |
| **Time-to-Interactive (TTI)** | \< 1.5 Detik pada koneksi simulasi 4G lambat | Chrome DevTools CPU Throttling (4x Slowdown) |
| **Frame Rate Rendering** | Stabil 60 FPS (tanpa frame drops saat Shake) | Performance Panel Monitor (FPS Meter) |
| **Asset Memory Footprint** | \< 40 MB total memori RAM heap browser | Profiling Snapshot Memori Heap Chrome |
| **Audio Latency** | \< 15ms dari pemicuan sentuhan layar | Web Audio AudioContext hardware timestamp |

# **Bagian 7: Prinsip Balancing, Ekonomi & Roadmap Pengembangan**

# **7.1 Model Ekonomi Sirkular Tertutup (Closed-Loop Tactical Economy)**

OVERDRIVE v5.0 tidak memiliki inflasi sumber daya yang tak terbatas. Jumlah Tactical Chips yang beredar di dalam satu sesi duel diatur secara ketat melalui ekosistem aksi sirkular tertutup:

```
                  ┌──────────────────────┐
                  │      BANK POOL       │
                  │  (Sumber Daya Bebas) │
                  └──────────┬───────────┘
               Panen Chip    │    ▲ Belanja Chip
                 (Guard)     ▼    │ (Reroll, Scan, Override)
        ┌──────────────────────────────────────────────┐
        │                                              │
        ▼                                              │
┌───────────────┐        Pencurian Chip        ┌───────────────┐
│ TACTICAL CHIP │ ───────────────────────────> │ TACTICAL CHIP │
│ (Pemain A)    │ <─────────────────────────── │ (Pemain B)    │
└───────┬───────┘          (Aksi Trick)        └───────┬───────┘
        │                                              │
        │ Eksekusi Shattered / Exposed                 │ Eksekusi Shattered / Exposed
        ▼                                              ▼
┌──────────────────────────────────────────────────────────────┐
│                    ATTACK (OVERDRIVE CALL)                   │
│            Damage Escalation / Catastrophe Finish            │
└──────────────────────────────────────────────────────────────┘
```

1. **Aksi Guard** bertindak sebagai *Faucet* (pintu masuk keping): menyedot keping baru dari Bank Pool ke kantong pemain yang bertahan sukses.  
2. **Aksi Belanja (Reroll, Scan, Override)** bertindak sebagai *Sink* (pemusnah keping): membakar keping kembali ke Bank Pool.  
3. **Aksi Trick** bertindak sebagai *Pump / Transfer*: memindahkan keping secara paksa antar petarung tanpa mengubah suplai total keping yang sedang aktif.  
4. **Aksi Attack** bertindak sebagai *Finisher*: tidak menghasilkan keping, melainkan mengonversi keunggulan posisi ekonomi lawan yang telah dilumpuhkan menjadi pengurangan poin HP riil.

# **7.2 Parameter Balancing Roster Wave 1**

Untuk menjamin kesetaraan kompetitif (*fairness*) di antara arketipe yang berbeda secara radikal, kalkulasi nilai daya karakter (Power Budget) diikat oleh formula kesetaraan matematika:

\$\$\\text{Power Budget} \= \\text{HP} \+ (\\text{OD} \\times 2\) \+ (\\text{IM} \\times 2.5) \+ (\\text{Chips} \\times 1.2) \+ \\text{Passive Score}\$\$

* **Kael (Budget Score: 20.1):** 7 HP \+ (2 x 2\) \+ (1 x 2.5) \+ (3 x 1.2 \= 3.6) \+ 3.0 (Bobot dadu tinggi 4.0 & Bloodlust) \= **20.1**.  
* **Mira (Budget Score: 20.3):** 10 HP \+ (2 x 2\) \+ (2 x 2.5 \= 5.0) \+ (4 x 1.2 \= 4.8) \- 3.5 (Kelemahan pasif: ketiadaan potensi damage tinggi & ketergantungan tempo defensif) \= **20.3**.  
* **Vex (Budget Score: 20.0):** 8 HP \+ (2 x 2\) \+ (1 x 2.5) \+ (5 x 1.2 \= 6.0) \- 0.5 (Volatilitas sisi dadu 0\) \= **20.0**.

Deviasi antar karakter berada di bawah toleransi 1.5%, memastikan hasil akhir ditentukan oleh keunggulan pembacaan pikiran (*mind-game execution*) dan alokasi sumber daya taktis, bukan keunggulan bawaan karakter.

# **7.3 Roadmap Pengembangan Produk**

```
[Phase 1: MVP v5.0] ──> [Phase 2: v5.1 Die-Crafting] ──> [Phase 3: v5.2 Vault] ──> [Phase 4: v6.0 Iron Gauntlet]
```

## **Phase 1: MVP Release (v5.0 — Core Mind-Game Engine)**

* Implementasi penuh arsitektur aturan v5.0 (4 Fase Ronde, Matriks RPS 14 Kondisi, Tangga Damage, Action Heat).  
* Integrasi 3 Karakter Utama (Kael, Mira, Vex) menggunakan layered SVG rendering.  
* AI Heuristic Engine dengan profil kepribadian unik dan tingkat kesulitan Standard serta Brutal.  
* Antarmuka Brutalist Pop-Art mobile-first responsif dengan Framer Motion game feel (Shake, Hit-Stop, Tilt).  
* PWA offline caching dan Micro-Onboarding interaktif 60 detik.

## **Phase 2: Dynamic Customization (v5.1 — Dynamic Die-Crafting)**

* Fitur *Rigged Die Forge*: Pemain diberikan modal anggaran poin (*Point-Buy Budget: 23 Poin*) untuk menyusun sendiri konfigurasi 6 angka pada dadu mereka secara bebas sebelum duel dimulai.  
* Implementasi validasi batas legalitas dadu (misal: membatasi batas maksimum angka 6 yang boleh dipasang agar tidak merusak kurva probabilitas permainan).

## **Phase 3: Tactical Expansion (v5.2 — Contingency Vault)**

* Penambahan 9 kartu Face-Down Contingency baru ke dalam lemari koleksi (*Vault*).  
* Variasi taktis baru: jebakan penguras chip lawan, kartu pembalik Action Heat, dan kartu regenerasi darurat penangkal serangan mematikan.

## **Phase 4: Single-Player Roguelike Mode (v6.0 — The Iron Gauntlet)**

* Mode ekspedisi PvE bertingkat: pemain memilih 1 petarung untuk menembus rentetan 10 bos AI unik secara berurutan.  
* Menghadapi bos khusus dengan susunan dadu anomali (misal: bos dengan dadu 8 sisi atau dadu dengan dua sisi bintang), modifikator arena lingkungan, serta kemampuan bos memasang 2 kartu Contingency sekaligus.

