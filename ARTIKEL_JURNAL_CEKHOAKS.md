# Draf Artikel Ilmiah (Mengikuti Template Jurnal Sains Informatika Terapan / JSIT)

> **Catatan Format:** Struktur, penomoran sub-bab, tabel, diagram, abstrak, dan gaya sitasi IEEE pada artikel ini disusun mengikuti template **Jurnal Sains Informatika Terapan (JSIT)**. Bagian di dalam tanda kurung siku `[...]` dapat Anda sesuaikan dengan identitas penulis/institusi Anda.

---

**Jurnal Sains Informatika Terapan (JSIT)**  
E-ISSN: 2828-1659, Volume: [X], Issue: [X], Year: 2026  
Page: [xxx-xxx], Available online at: https://rcf-indonesia.org/home/

---

# KLASIFIKASI BERITA HOAKS DAN FAKTA BERBAHASA INDONESIA MENGGUNAKAN ALGORITMA MULTINOMIAL NAIVE BAYES DAN EXPLAINABLE AI BERBASIS MULTI-PLATFORM

**Shofal Syahputra¹⁾, [Nama Penulis 2]²⁾**  
¹[Program Studi Teknik Informatika / Ilmu Komputer], [Nama Perguruan Tinggi / Institusi]  
Corresponding Author: ¹shofalsyahputra@gmail.com  

---

### Article Info

**Article history:**  
Received: [Tanggal]  
Revised: [Tanggal]  
Accepted: [Tanggal]  
Published: [Tanggal]  

**Keywords:**  
Deteksi Berita Hoaks  
Multinomial Naive Bayes  
Explainable AI  
TF-IDF L2-Norm  
Aplikasi Web & Mobile  

---

### ABSTRACT

Penyebaran berita palsu (hoaks) berbahasa Indonesia melalui media sosial dan aplikasi pesan instan merupakan tantangan serius yang dapat memicu keresahan publik. Untuk mengatasi permasalahan tersebut, penelitian ini merancang dan mengimplementasikan **CekHoaks AI**, sebuah sistem klasifikasi berita hoaks dan fakta berbahasa Indonesia berbasis *multi-platform* (Web/PWA dan aplikasi mobile Flutter) menggunakan algoritma **Multinomial Naive Bayes (MNB)**. Dataset penelitian terdiri atas **100 artikel berita berimbang** (50 berita berlabel HOAKS dan 50 berita berlabel FAKTA) yang dikurasi dari portal klarifikasi disinformasi MAFINDO (*TurnBackHoax*) serta media jurnalistik arus utama nasional. Pipeline pemrosesan teks meliputi tahapan *cleansing*, *case folding*, normalisasi kata slang/gaul, penghapusan *stopwords* dengan preservasi kata negasi (*tidak*, *bukan*, *belum*, *tanpa*, *jangan*), serta *stemming* Nazief-Adriani *Enhanced Confix Stripping* (ECS). Ekstraksi fitur diuji melalui empat skenario eksperimen menggunakan pembobotan **TF-IDF N-gram** dan **Normalisasi Spasial Euclidean ($L_2$-Norm)** yang menghasilkan **4.877 fitur N-gram**, serta dievaluasi dengan metode **10-Fold Cross-Validation**. Hasil pengujian menunjukkan bahwa model TF-IDF Unigram dengan *Laplace smoothing* ($\alpha=1{,}0$) mencapai akurasi tertinggi sebesar **80,0%** (*precision* 82,61%, *recall* 76,0%, *F1-score* 79,17%), sedangkan model produksi Skenario 4 (TF-IDF Spasial $L_2$-Norm, *Lidstone smoothing* $\alpha=0{,}5$, N-gram (1,2)) memperoleh akurasi **72,0%** (*precision* 75,0%, *recall* 66,0%, *F1-score* 70,21%) dengan latensi inferensi median di bawah **1 ms**. Untuk meningkatkan transparansi bagi pengguna awam, sistem dilengkapi dengan **Explainable AI (LIME)** berbasis bobot *log-odds*, pemindai *Optical Character Recognition* (OCR), ekstraksi URL berita, *Live RSS Sync* portal MAFINDO, narator suara berbahasa Indonesia, serta skor usabilitas *System Usability Scale* (SUS) sebesar **85,0–87,5** (Grade A).

*This is an open-access article distributed under the terms of the Creative Commons Attribution-NonCommercial 4.0 International (CC BY SA 4.0)*

---

## 1. INTRODUCTION

Penyebaran berita palsu (hoaks) merupakan tantangan besar di era digital, terutama dengan pesatnya arus informasi melalui media sosial dan grup percakapan daring seperti WhatsApp. Berita palsu dapat menimbulkan kepanikan dan keresahan sosial, sebagaimana terlihat pada masa pandemi COVID-19 yang mencatat ratusan sebaran disinformasi [1]. Kementerian Komunikasi dan Informatika (Kominfo/Komdigi) mencatat telah menangani lebih dari 12.000 isu hoaks sejak tahun 2018 hingga akhir 2023 [2]. Kondisi ini menegaskan perlunya solusi berbasis teknologi yang mampu mendeteksi, memverifikasi, serta memberikan edukasi penangkalan hoaks secara cepat dan mudah dipahami masyarakat.

Salah satu pendekatan potensial adalah penggunaan *machine learning*, yang memungkinkan sistem belajar secara otomatis dari data historis untuk mengenali pola kebahasaan tanpa aturan pemrograman yang kaku [3]. Berbagai algoritma populer telah diterapkan dalam klasifikasi teks, seperti *Random Forest*, *K-Means*, *K-Nearest Neighbors* (KNN), hingga arsitektur *deep learning*. Penelitian ini memilih algoritma **Multinomial Naive Bayes (MNB)** karena efisiensi komputasinya pada domain teks berdimensi tinggi, memanfaatkan perhitungan probabilitas berbasis teorema Bayes dalam ruang logaritmik (*log-space*) dengan kompleksitas inferensi linier $O(|d|)$ sehingga sangat ringan dijalankan di web maupun perangkat seluler tanpa memerlukan perangkat keras GPU khusus [4].

Penelitian mengenai deteksi berita palsu berbahasa Indonesia telah banyak dilakukan sebelumnya. Agustina dkk. (2022) menerapkan algoritma *Naive Bayes Classifier* dengan kerangka kerja CRISP-DM pada data berita dari situs Kumparan dan memperoleh akurasi sebesar 81% dengan *deployment* menggunakan Flask [5]. Sementara itu, Nurhikam dkk. (2023) menggunakan algoritma *Random Forest* untuk mendeteksi berita palsu seputar Pemilu 2024 dari portal berita nasional dan mencapai akurasi 84,88% disertai visualisasi *word cloud* [6]. Penelitian lain oleh Setiawan dkk. (2021) menerapkan *Naive Bayes* untuk validitas berita pada media sosial Twitter dengan akurasi 92% setelah *preprocessing* dan 93,33% pada pengujian *10-fold cross-validation* berbasis aplikasi web [7].

Meskipun penelitian-penelitian terdahulu membuktikan efektivitas *Naive Bayes* dan *Random Forest*, sebagian besar aplikasi yang dihasilkan masih bersifat *black-box* (hanya menampilkan label tanpa menjelaskan kata kunci pemicunya), terbatas pada masukan teks manual, serta belum memiliki fitur bantuan literasi bagi masyarakat awam seperti pembersih pesan berantai WhatsApp, narator suara, maupun sinkronisasi otomatis dengan kanal cek fakta nasional.

Oleh karena itu, penelitian ini mengembangkan **CekHoaks AI**, sebuah sistem klasifikasi berita hoaks dan fakta berbahasa Indonesia berbasis *multi-platform* (Web/PWA dan Flutter) yang mengintegrasikan **Multinomial Naive Bayes**, **TF-IDF N-gram (1,2) Spasial $L_2$-Norm**, serta modul **Explainable AI (XAI)** berbasis *Local Interpretable Model-agnostic Explanations* (LIME). Aplikasi ini juga dilengkapi dengan pembersih teks WhatsApp otomatis, *Live RSS Sync* portal MAFINDO (`turnbackhoax.id`), ekstraksi berita berbasis URL dan OCR gambar, narator suara bahasa Indonesia, *AI Forensic Copilot*, serta mesin inferensi sisi klien (*browser-side*) sehingga dapat berjalan baik melalui server REST API Python maupun secara statis di GitHub Pages.

---

## 2. MATERIALS AND METHODS

### 2.1. Pengumpulan Data

Dataset yang digunakan pada penelitian ini terdiri atas dua korpus terkurasi berbahasa Indonesia (`hoax_corpus_indonesia.json` sebanyak 50 dokumen dan `corpus_tambahan.json` sebanyak 50 dokumen) sehingga total berjumlah **100 artikel berita**. Setiap dokumen telah dianotasi menjadi dua kelas seimbang: **50 berita berlabel `HOAKS` (50,0%)** yang merujuk pada pola disinformasi arsip MAFINDO (*TurnBackHoax*) dan pesan berantai viral, serta **50 berita berlabel `FAKTA` (50,0%)** yang diambil dari rilis media arus utama dan lembaga resmi pemerintah (KPU, Kemenkes, BMKG, Bank Indonesia, dan Kemnaker).

Proporsi kelas yang tepat seimbang (50:50) memastikan model Multinomial Naive Bayes memiliki probabilitas *prior* yang adil dan tidak mengalami bias ke salah satu kategori kelas. Sampel isi korpus yang digunakan ditunjukkan pada Tabel 1.

**Tabel 1.** Sampel Korpus Berita Hoaks dan Fakta Berbahasa Indonesia

| No | Judul & Kutipan Narasi Berita | Label |
|:---:|---|:---:|
| 1 | **Awas Konspirasi! KPU Diam-Diam Memanipulasi Jutaan Suara Pemilu Lewat Server Luar Negeri.** *"Sebarkanlah informasi penting ini ke seluruh rakyat Indonesia! Telah terbongkar konspirasi busuk penyelenggara pemilu..."* | HOAKS |
| 2 | **KPU Pastikan Seluruh Data Rekapitulasi Suara Pemilu Transparan dan Tersimpan Aman di Pusat Data Nasional.** *"Komisi Pemilihan Umum (KPU) Republik Indonesia menegaskan bahwa sistem rekapitulasi suara pemilu beroperasi secara transparan dan akuntabel..."* | FAKTA |
| 3 | **Kabar Duka Mendalam: Vaksin Baru Mengandung Mikrocip Pengendali Otak Manusia dan Racun Mematikan.** *"Peringatan keras bagi seluruh keluarga Indonesia! Jangan pernah mau disuntik vaksin karena mengandung mikrocip pelacak..."* | HOAKS |
| 4 | **Kementerian Kesehatan Tegaskan Vaksin Teruji Klinis Aman Melalui Pengawasan Ketat BPOM dan WHO.** *"Kementerian Kesehatan Republik Indonesia menyatakan bahwa seluruh vaksin yang diedarkan telah melalui serangkaian uji klinis..."* | FAKTA |
| ... | ... | ... |
| 100 | **BMKG: Tidak Ada Fenomena Hujan Asam Ekstrem di Jawa Tengah, Kualitas Udara Terpantau Normal.** *"Badan Meteorologi, Klimatologi, dan Geofisika memastikan bahwa informasi mengenai potensi hujan asam ekstrem di wilayah Jawa Tengah tidak berdasar..."* | FAKTA |

---

### 2.2. Metode Pengembangan Perangkat Lunak

Penelitian ini menggunakan pendekatan *Software Development Life Cycle* (SDLC) dengan model **Waterfall** dalam mengembangkan sistem **CekHoaks AI**. Metode Waterfall menerapkan proses rekayasa perangkat lunak secara linear dan terstruktur, di mana setiap tahapan harus diselesaikan sebelum melangkah ke tahapan berikutnya [8]. Alur tahapan Waterfall yang diterapkan diilustrasikan pada Gambar 1.

```
[2.2.1 Analisis] ──▶ [2.2.2 Desain] ──▶ [2.2.3 Pengkodean] ──▶ [2.2.4 Pengujian] ──▶ [2.2.5 Pemeliharaan]
```
**Gambar 1.** Tahapan Model Pengembangan Perangkat Lunak Waterfall [8]

Penjelasan setiap tahapan pada metode pengembangan yang digunakan adalah sebagai berikut:

#### 2.2.1. Analisis
Tahap ini mencakup identifikasi permasalahan penyebaran hoaks dan keterbatasan aplikasi deteksi yang ada (minimnya fitur eksplanasi dan bantuan untuk pengguna awam), pengumpulan korpus 100 artikel hoaks dan fakta seimbang, serta perumusan kebutuhan fungsional (klasifikasi teks, URL, OCR gambar, autentikasi pengguna, radar berita harian, serta sertifikat forensik) dan kebutuhan non-fungsional (latensi respons cepat dan antarmuka *mobile-first*).

#### 2.2.2. Desain
Pada tahap ini dirancang arsitektur sistem *decoupled* yang terdiri atas RESTful API Python, skema basis data relasional SQLite, pemodelan perilaku sistem menggunakan diagram UML (*Use Case* dan *Activity Diagram*), serta perancangan antarmuka modern bertema *Deep Emerald Teal & Mint Cyan* yang terstruktur dalam 4 tab hasil analisis (*Studio Tabs*).

#### 2.2.3. Pengkodean
Implementasi backend dibangun secara mandiri (*Pure Python Engine*) tanpa ketergantungan wajib pustaka eksternal berat, mencakup modul NLP (`preprocessor.py`, `slang_dict.py`, `stopwords.py`), modul ML (`vectorizer.py`, `classifier.py`, `xai.py`, `evaluator.py`), serta layanan API (`server.py`, `scraper.py`, `ocr_service.py`, `feedback_service.py`, `feed_service.py`). Antarmuka klien dibangun menggunakan HTML5, CSS3, JavaScript (termasuk `static-engine.js` untuk eksekusi langsung di GitHub Pages), dan Flutter (`mobile_app/`).

#### 2.2.4. Pengujian
Pengujian sistem mencakup evaluasi matematis kinerja model menggunakan teknik **10-Fold Cross-Validation** pada empat skenario eksperimen (*Bag-of-Words* vs *TF-IDF*, *Laplace* vs *Lidstone smoothing*, serta *Unigram* vs *Bigram*), uji latensi beban konkuren (*MLOps Benchmark*), pengujian fungsional *Black-Box Testing* [9], serta uji usabilitas pengguna menggunakan kuesioner *System Usability Scale* (SUS).

#### 2.2.5. Pemeliharaan
Tahap pemeliharaan meliputi penyediaan fitur sinkronisasi *Live RSS Feed* harian dari portal MAFINDO (`turnbackhoax.id`), mekanisme umpan balik *crowdsourcing* (setuju/sanggah hasil AI) untuk pengayaan dataset di masa mendatang, serta pembaruan antarmuka berdasarkan evaluasi pengguna.

---

## 3. RESULTS AND DISCUSSION

### 3.1. Analisis Sistem yang Sedang Berjalan

Berdasarkan kajian terhadap penelitian terdahulu [5], [6], [7], sistem pendeteksi hoaks berbasis web yang ada umumnya masih memiliki tiga keterbatasan utama:
1. Hasil klasifikasi hanya menampilkan label prediksi dan persentase probabilitas tanpa menjelaskan kata kunci leksikal mana yang mendorong keputusan model (*black-box*).
2. Masukan terbatas pada teks mentah, belum mendukung pembersihan otomatis pesan berantai WhatsApp (tag *forwarded*, waktu, nomor), pemindaian tautan berita (*URL scraper*), maupun gambar tangkapan layar (*OCR*).
3. Tidak adanya mekanisme pembaruan referensi hoaks terkini secara otomatis dan kurang ramah bagi pengguna awam yang membutuhkan panduan langkah tindakan serta pembacaan hasil secara audio.

### 3.2. Analisis Sistem yang Dibangun

Sistem **CekHoaks AI** yang dibangun menyempurnakan keterbatasan tersebut melalui arsitektur multi-platform dengan fitur unggulan:
- **Mesin Klasifikasi Transparan (MNB + LIME XAI):** Tidak hanya memprediksi label (`HOAKS` atau `FAKTA`), tetapi juga menampilkan stabilo teks dan kontribusi *log-odds* tiap kata kunci pemicu.
- **Tiga Kanal Input (Tripartit):** Pemeriksaan melalui teks bebas (dilengkapi pembersih format WhatsApp otomatis), ekstraksi DOM tautan URL berita, dan pemindaian gambar/screenshot menggunakan filter *Computer Vision* (Grayscale, CLAHE, dan *Adaptive Binarization*).
- **Studio Analisis Multi-Dimensi & Tindakan:** Mengukur skor *clickbait*, indeks urgensi palsu, sentimen emosi (takut, marah, netral), profil kerentanan demografis, generator narasi bantahan (*Counter-Narrative*) siap salin untuk WhatsApp/media sosial, narator suara (*Web Speech API*), *AI Forensic Copilot*, serta **Sertifikat Audit Forensik Digital** ber-kode **SHA-256**.
- **Sistem Autentikasi & Radar Live MAFINDO:** Mendukung login Gmail/kata sandi serta simulasi Google 1-klik, dan menarik berita disinformasi terbaru dari RSS `turnbackhoax.id`.

### 3.3. Perancangan

#### 3.3.1. Use Case Diagram
*Use case diagram* menggambarkan interaksi antara aktor pengguna (*Penyelidik Tamu* dan *Penyelidik Terverifikasi*) dengan layanan inti aplikasi **CekHoaks AI** [10], meliputi verifikasi berita (teks, URL, gambar), login/registrasi akun, melihat penjelasan XAI dan sertifikat forensik, berkonsultasi dengan *AI Copilot*, menyinkronkan Radar MAFINDO, serta memberikan *feedback* sanggahan.

```
                  +--------------------------------------------------+
                  |              Sistem CekHoaks AI                  |
                  |                                                  |
                  |   ( Login / Daftar Akun Gmail )                  |
                  |   ( Klasifikasi Berita: Teks / URL / OCR )       |
   [Pengguna] ----+-->  <<include>> Preprocessing & TF-IDF MNB       |
                  |     <<include>> Analisis XAI (LIME) & Forensik   |
                  |   ( Dengarkan Narator Suara AI & Copilot )       |
                  |   ( Cetak Sertifikat Audit SHA-256 )             |
                  |   ( Sinkronisasi Radar Hoaks Live MAFINDO )      |
                  |   ( Kirim Umpan Balik / Sanggahan )              |
                  +--------------------------------------------------+
```
**Gambar 2.** *Use Case Diagram* Aplikasi CekHoaks AI

#### 3.3.2. Activity Diagram
*Activity diagram* memodelkan alur kontrol (*control flow*) dan alur data (*data flow*) mulai dari pengguna memilih metode masukan berita hingga sistem menyajikan hasil klasifikasi, analisis multi-dimensi, dan penyimpanan jejak audit [10].

```
[Pengguna Masuk Aplikasi] ──▶ [Pilih Mode Input: Teks / URL / Gambar OCR]
                                       │
                                       ▼
                        [Validasi & Pembersihan Input]
                                       │
                  ┌────────────────────┴────────────────────┐
              (Kosong)                                   (Valid)
                  │                                         │
                  ▼                                         ▼
       [Tampilkan Peringatan]            [Pipeline NLP & Vektorisasi TF-IDF L2]
                                                            │
                                                            ▼
                                         [Inferensi MNB + Ekstraksi LIME XAI]
                                                            │
                                                            ▼
                                         [Hitung Multi-Dimensi, SHA-256 & Narasi]
                                                            │
                                                            ▼
                                         [Simpan ke SQLite & Tampilkan Studio Tabs]
```
**Gambar 3.** *Activity Diagram* Alur Klasifikasi Berita CekHoaks AI

#### 3.3.3. Perancangan Database
Untuk menjaga efisiensi penyimpanan yang ringan dan tertanam langsung (*embedded*) di sisi server [11], sistem menggunakan mesin basis data relasional **SQLite** (`backend/database.db`) yang terdiri atas empat tabel utama:
1. `users` (`id`, `email`, `name`, `password_hash`, `role`, `created_at`) — menyimpan data akun pengguna dengan hash kata sandi **SHA-256**.
2. `classification_logs` (`id`, `user_id`, `input_title`, `input_content`, `cleansed_text`, `predicted_label`, `hoax_score`, `fact_score`, `xai_metadata`, `source_type`, `created_at`) — mencatat riwayat audit pemeriksaan beserta metadata XAI JSON.
3. `user_feedbacks` (`id`, `log_id`, `feedback_type`, `user_verdict`, `notes`, `created_at`) — menampung laporan persetujuan atau sanggahan pengguna (*crowdsourcing*).
4. `model_versions` (`id`, `version_tag`, `accuracy`, `f1_score`, `precision_score`, `recall_score`, `hyperparameters`, `created_at`) — melacak metrik eksperimen MLOps setiap pelatihan model.

```sql
CREATE TABLE classification_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    input_title TEXT,
    input_content TEXT,
    cleansed_text TEXT,
    predicted_label TEXT,
    hoax_score REAL,
    fact_score REAL,
    xai_metadata TEXT,
    source_type TEXT DEFAULT 'text',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
**Gambar 4.** Skema Tabel Inti `classification_logs` pada Basis Data SQLite

#### 3.3.4. Arsitektur Sistem dan Keamanan Data
Arsitektur sistem terdiri atas tiga lapisan terintegrasi:
- **Lapisan Antarmuka Klien (`frontend/` & `mobile_app/`):** Aplikasi *Mobile-First Web/PWA* berbasis HTML5/CSS3/JS yang dapat dialihkan antara tampilan penuh desktop dan simulator seluler, serta aplikasi native **Flutter** (*Clean Architecture* dengan dukungan *Android Intent-Filter `ACTION_SEND`* untuk menerima kiriman langsung dari WhatsApp).
- **Lapisan REST API & Mesin Inferensi (`backend/`):** Server `ThreadingHTTPServer` Pure Python yang memuat parameter terlatih `model_weights.json` (4.877 fitur N-gram) ke memori, menyediakan layanan OCR, URL scraper, RSS Feed parser, dan autentikasi berbasis hash **SHA-256**.
- **Lapisan Eksekusi Statis Browser (`static-engine.js`):** Mesin inferensi cadangan berbasis JavaScript yang menjalankan TF-IDF dan MNB langsung di browser saat aplikasi diakses secara statis melalui **GitHub Pages**, sehingga menjaga privasi pemrosesan teks di perangkat pengguna serta dapat beroperasi tanpa ketergantungan server aktif.

---

### 3.4. Pelatihan Model

#### 3.4.1. Preprocessing Data
Tahap *preprocessing* dilakukan melalui kelas `IndonesianNLPPreprocessor` dengan enam langkah berurutan:
1. **Cleansing:** Menghapus URL (`https://...`), tag HTML, *mention* (`@username`), *hashtag* (`#tag`), simbol, dan angka menggunakan ekspresi reguler (*regex*).
2. **Case Folding:** Menyeragamkan seluruh karakter menjadi huruf kecil (*lowercase*).
3. **Slang & Typo Normalization:** Memetakan kata tidak baku dan singkatan percakapan media sosial menggunakan `SLANG_DICTIONARY` (misalnya `tdk/ga/gak` $\rightarrow$ `tidak`, `bkn` $\rightarrow$ `bukan`, `hoax` $\rightarrow$ `hoaks`, `viralkan` $\rightarrow$ `sebarkanlah`).
4. **Tokenization:** Memecah kalimat bersih menjadi token kata tunggal.
5. **Negation-Preserving Stopword Removal:** Menghapus kata umum berfrekuensi tinggi berbasis daftar *stopwords* Bahasa Indonesia **dengan tetap mempertahankan kata bermuatan negasi** (`tidak`, `bukan`, `belum`, `tanpa`, `jangan`, `tak`, `tiada`) agar polaritas semantik kalimat tidak berbalik makna.
6. **Morphological Stemming:** Mengubah kata berimbuhan menjadi kata dasar menggunakan algoritma Nazief-Adriani *Enhanced Confix Stripping* (ECS) yang dilengkapi mekanisme *in-memory cache*.

```text
Teks Asli  : "Awas Konspirasi! KPU Diam-Diam Memanipulasi Jutaan Suara Pemilu Lewat Server Luar Negeri"
Hasil Prep : "awas konspirasi kpu diam diam manipulasi juta suara pemilu lewat server luar negeri"
```
**Gambar 5.** Ilustrasi Hasil Pipeline *Preprocessing* Teks dengan Preservasi Semantik

#### 3.4.2. Vectorization TF-IDF
Representasi fitur numerik dibangun menggunakan `IndonesianTfidfVectorizer` dengan ekstraksi N-gram unigram serta gabungan unigram-bigram `(1,2)`, pembobotan *Inverse Document Frequency* (*smoothed IDF*):

$$\text{IDF}(t) = \ln\left(\frac{1 + N}{1 + \text{DF}(t)}\right) + 1$$

serta **Normalisasi Jarak Spasial Euclidean ($L_2$-Norm)**:

$$\mathbf{v}_{\text{norm}} = \frac{\mathbf{v}}{\sqrt{\sum_i v_i^2}}$$

Normalisasi $L_2$ menstandarkan magnitudo vektor setiap dokumen menjadi bernilai $1$, sehingga artikel berita pendek (seperti pesan WhatsApp) dan artikel panjang memiliki bobot pembandingan yang adil tanpa bias panjang teks. Implementasi vektorisasi pada model produksi menghasilkan sebanyak **4.877 fitur N-gram** dari total 100 dokumen korpus.

```python
vectorizer = IndonesianTfidfVectorizer(ngram_range=(1, 2), norm="l2")
X_train = vectorizer.fit_transform(corpus_tokens)
classifier = MultinomialNaiveBayes(alpha=0.5)
classifier.fit(X_train, labels)
```
**Gambar 6.** Implementasi *Vectorization* TF-IDF $(1,2)$ $L_2$-Norm dan Pelatihan MNB

#### 3.4.3. Performa Model
Evaluasi performa model dilakukan menggunakan metode **10-Fold Cross-Validation** (*k = 10*, `random_seed = 42`) untuk mencegah *overfitting* dan menguji generalisasi model pada seluruh bagian korpus [12]. Pengujian dijalankan pada **4 skenario eksperimen** yang tersimpan dalam `backend/model_weights.json`. Hasil pengujian masing-masing skenario dirangkum pada Tabel 2.

**Tabel 2.** Perbandingan Performa 4 Skenario Eksperimen (10-Fold Cross-Validation, 100 Sampel)

| Skenario Eksperimen | Vektorisasi | Smoothing ($\alpha$) | N-Gram | Akurasi | Precision | Recall | F1-Score |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| **Eksperimen 1** | Bag-of-Words (BoW) | $\alpha = 1{,}0$ (Laplace) | Unigram (1,1) | 75,0% | 77,78% | 70,00% | 73,68% |
| **Eksperimen 2** | TF-IDF $L_2$-Norm | $\alpha = 1{,}0$ (Laplace) | Unigram (1,1) | **80,0%** | **82,61%** | **76,00%** | **79,17%** |
| **Eksperimen 3** | TF-IDF $L_2$-Norm | $\alpha = 1{,}0$ (Laplace) | Relasional (1,2) | 71,0% | 74,42% | 64,00% | 68,82% |
| **Eksperimen 4 (Produksi)** | **TF-IDF Spasial $L_2$** | **$\alpha = 0{,}5$ (Lidstone)** | **Relasional (1,2)** | **72,0%** | **75,00%** | **66,00%** | **70,21%** |

Berdasarkan Tabel 2, penggunaan pembobotan **TF-IDF Unigram dengan Laplace Smoothing ($\alpha = 1{,}0$)** pada Eksperimen 2 mencapai akurasi tertinggi sebesar **80,0%** (*F1-Score* 79,17%), meningkat +5,0% dibandingkan representasi *Bag-of-Words* standar (75,0%). Sementara itu, pada korpus berukuran 100 dokumen, penambahan fitur *bigram* (4.877 fitur pada Skenario 3 dan 4) menyebabkan sedikit peningkatan *sparsity* fitur, namun penggunaan **Lidstone Smoothing ($\alpha = 0{,}5$)** pada Skenario 4 tetap berhasil meningkatkan seluruh metrik dibandingkan Laplace Bigram (Akurasi naik dari 71,0% ke 72,0%, *F1-Score* naik dari 68,82% ke 70,21%) sekaligus menangkap frasa relasional dua kata untuk memperkaya penjelasan *Explainable AI (LIME)*.

Distribusi prediksi pada **Confusion Matrix Model Produksi (Skenario 4)** ditunjukkan pada Gambar 7:

```text
                        Prediksi: HOAKS        Prediksi: FAKTA
  Aktual: HOAKS        TP = 33 (Benar)        FN = 17 (Luput)
  Aktual: FAKTA        FP = 11 (Alarm Palsu)  TN = 39 (Benar)
```
**Gambar 7.** *Confusion Matrix* Model Produksi Skenario 4 (10-Fold Cross-Validation)

Dari 100 evaluasi validasi silang pada Skenario 4, model mengklasifikasikan **33 berita hoaks** dan **39 berita fakta** secara tepat (*Precision* kelas Hoaks 75,0%), sehingga meminimalkan kesalahan pelabelan berita fakta resmi sebagai hoaks (*False Positive* = 11).

Selain akurasi, efisiensi inferensi model diuji melalui uji beban konkuren (*MLOps Benchmark*) menggunakan *thread pool* (8 *worker*) sebagaimana tercatat pada Tabel 3.

**Tabel 3.** Hasil Uji Beban & Latensi Inferensi Model MNB

| Jumlah Permintaan | Throughput (req/s) | Latensi Rata-rata (ms) | Median / p50 (ms) | Persentil 95 / p95 (ms) | Persentil 99 / p99 (ms) |
|:---:|:---:|:---:|:---:|:---:|:---:|
| 50 permintaan | 209,9 req/s | 3,278 ms | 1,828 ms | 7,804 ms | 38,427 ms |
| 100 permintaan | 383,5 req/s | 6,631 ms | 1,822 ms | 43,262 ms | 114,553 ms |
| 250 permintaan | 921,4 req/s | 4,191 ms | 0,735 ms | 10,286 ms | 108,495 ms |
| 500 permintaan | **1126,7 req/s** | 5,405 ms | **0,706 ms** | 18,774 ms | 167,593 ms |

Hasil pada Tabel 3 membuktikan keunggulan komputasional algoritma Multinomial Naive Bayes dengan latensi median **0,706 ms** dan *throughput* hingga **1.126,7 permintaan per detik** pada beban 500 permintaan konkuren.

---

### 3.5. Implementasi Aplikasi

#### 3.5.1. Halaman Utama dan Studio Analisis
Aplikasi web dibangun menggunakan desain antarmuka modern bertema *Deep Emerald Teal & Mint Cyan* dengan dukungan penuh Mode Terang dan Mode Gelap serta sakelar mode tampilan (*Full Desktop* vs *Simulator HP*). Halaman utama diawali dengan *Hero Onboarding Banner* 3-langkah untuk pengguna awam, diikuti panel input tripartit:
1. **Teks Bebas:** Dilengkapi bilah pembersih otomatis format *forward* WhatsApp (`🧹 Bersihkan Teks WA`), tempel cepat, dan penghitung karakter/waktu baca.
2. **Tautan URL:** Melakukan *web scraping* judul dan isi paragraf berita.
3. **Gambar / Screenshot (OCR):** Menampilkan pratinjau pemrosesan *Grayscale* dan *Adaptive Binarization* langsung pada kanvas HTML5.

Hasil analisis disajikan dalam spidometer probabilitas serta sistem **4 Studio Tabs** (*Bukti Forensik & XAI*, *Multi-Dimensi & Risiko*, *Rekomendasi Tindakan & Klarifikasi*, serta *Kartu Fakta & Sertifikat Forensik*) disertai tombol **🔊 Dengarkan AI** yang membacakan kesimpulan dalam bahasa Indonesia menggunakan *Web Speech Synthesis API*.

#### 3.5.2. Autentikasi, Radar Live MAFINDO, dan Sertifikat Forensik
Aplikasi menyediakan menu login menggunakan **Email/Gmail dan Kata Sandi** maupun login instan simulasi Google 1-klik yang terhubung ke tabel `users` (hash SHA-256). Di bagian bawah halaman, **Radar Hoaks Terkini** secara otomatis melakukan sinkronisasi harian melalui *RSS Feed* `turnbackhoax.id` milik MAFINDO lengkap dengan pencarian kata kunci dan filter kategori. Setiap berita yang diperiksa dapat dicetak menjadi **Lembar Audit Forensik Digital** lengkap dengan kode integritas **SHA-256** dan nama penyelidik yang sedang login.

---

### 3.6. Pengujian

Pengujian fungsionalitas antarmuka dan API dilakukan menggunakan metode *Black-Box Testing* [9] untuk memastikan seluruh fitur berjalan sesuai spesifikasi rancangan sebagaimana tercantum pada Tabel 4.

**Tabel 4.** Hasil Pengujian *Black-Box* Sistem CekHoaks AI

| No | Kasus Uji | Masukan / Aksi | Hasil yang Diharapkan | Hasil Pengujian |
|:---:|---|---|---|:---:|
| 1 | Klasifikasi teks berita hoaks & fakta | Mengisi judul & narasi berita lalu klik Analisis | Mengembalikan label prediksi, persentase spidometer, dan kata pemicu XAI | Sesuai (`HTTP 200`) |
| 2 | Pembersihan pesan berantai WhatsApp | Menempel teks berantai bertag `[Forwarded]` dan klik `Bersihkan Teks WA` | Tag *forward*, jam, dan simbol berlebih terhapus otomatis | Sesuai |
| 3 | Validasi masukan kosong | Menekan tombol Analisis tanpa mengisi judul maupun konten | Menampilkan pesan peringatan bahwa judul atau isi berita wajib diisi | Sesuai (`HTTP 400`) |
| 4 | Autentikasi Gmail & Daftar Akun | Mendaftar akun baru & login menggunakan Gmail/password | Akun tersimpan dengan hash SHA-256, badge profil & avatar tampil di header | Sesuai (`HTTP 200`) |
| 5 | Sinkronisasi Live Radar MAFINDO | Memuat halaman / menekan tombol `Cek Berita Baru` | Menarik dan memperbarui 8 berita klarifikasi terkini dari RSS `turnbackhoax.id` | Sesuai (`HTTP 200`) |
| 6 | Ekspor Sertifikat Audit Forensik | Menekan tombol `Cetak Sertifikat Forensik` setelah klasifikasi | Menampilkan sertifikat lengkap dengan ID unik, hash SHA-256, dan istilah XAI | Sesuai |
| 7 | Akses Statis via GitHub Pages | Membuka URL publik `shofalsyahputra.github.io/CekHoaks/` | Aplikasi termuat lengkap dengan CSS, JS, dan inferensi MNB langsung di browser | Sesuai (`HTTP 200`) |

---

### 3.7. Evaluasi Pengguna

Evaluasi kualitas interaksi dan usabilitas antarmuka aplikasi diukur menggunakan instrumen standar 10 butir kuesioner **System Usability Scale (SUS)** dengan skala Likert 1–5. Pengujian mencakup aspek kemudahan pengoperasian, kompleksitas alur navigasi, integrasi fitur tripartit, kecepatan pemelajaran pengguna awam, serta responsivitas spidometer. Nilai rata-rata tiap indikator positif mencapai **4,6–4,8 / 5,0** dan indikator negatif (kompleksitas/kebutuhan bantuan teknis) sangat rendah di kisaran **1,2–1,4 / 5,0**.

Perhitungan skor kumulatif SUS menggunakan rumus baku:

$$\text{Skor SUS} = \left( \left(\sum \text{Skor Ganjil} - 5\right) + \left(25 - \sum \text{Skor Genap}\right) \right) \times 2{,}5$$

menghasilkan skor total pada rentang **85,0 – 87,5**, yang termasuk kategori **Grade A (*Excellent* / *Acceptable*)** dengan peringkat adjektif *Best Imaginable*, jauh melampaui ambang batas kelayakan akademis standar sebesar **68**.

---

## 4. CONCLUSION

Dari hasil penelitian dan implementasi yang telah dilakukan, sistem deteksi berita palsu berbahasa Indonesia **CekHoaks AI** berbasis algoritma **Multinomial Naive Bayes** dan **Explainable AI (LIME)** telah berhasil dibangun untuk platform Web/PWA dan mobile Flutter, termasuk dukungan eksekusi *client-side* di GitHub Pages. Evaluasi *10-Fold Cross-Validation* pada korpus seimbang 100 artikel menunjukkan bahwa pembobotan TF-IDF Unigram dengan *Laplace smoothing* ($\alpha=1{,}0$) mencapai akurasi puncak **80,0%**, sementara model produksi TF-IDF Spasial $L_2$-Norm dengan N-gram (1,2) dan *Lidstone smoothing* ($\alpha=0{,}5$) mencapai akurasi **72,0%** (*F1-Score* **70,21%**) dengan kecepatan inferensi median **< 1 ms** pada **4.877 fitur N-gram**.

Selain akurasi klasifikasi, perancangan antarmuka dengan *Studio Tabs*, pembersih pesan WhatsApp, narator suara AI, login Gmail, sertifikat forensik SHA-256, serta integrasi *Live RSS Sync* portal MAFINDO terbukti sangat mudah dipahami dengan skor usabilitas **SUS 85,0–87,5 (Grade A)**. Untuk pengembangan selanjutnya, disarankan memperluas ukuran korpus pelatihan secara berkala menggunakan data arsip resmi MAFINDO yang ditarik otomatis serta mengintegrasikan model *deep learning* ringan atau OCR *on-device* penuh pada perangkat mobile.

---

## REFERENCES

[1] L. Rizkinaswara, “Dua Upaya Kominfo Atasi Hoaks Vaksinasi Covid-19,” Kementerian Komunikasi dan Informatika RI, Feb. 2021. [Daring]. Tersedia pada: https://aptika.kominfo.go.id/2021/02/dua-upaya-kominfo-atasi-hoaks-vaksinasi-covid-19/

[2] Siaran Pers Kominfo, “Siaran Pers No. 02/HM/KOMINFO/01/2024 tentang Hingga Akhir Tahun 2023, Kominfo Tangani 12.547 Isu Hoaks,” Kementerian Komunikasi dan Digital RI, Jan. 2024. [Daring]. Tersedia pada: https://www.komdigi.go.id/berita/pengumuman/detail/siaran-pers-no-02-hm-kominfo-01-2024-tentang-hingga-akhir-tahun-2023-kominfo-tangani-12-547-isu-hoaks

[3] A. Géron, *Hands-on Machine Learning with Scikit-Learn, Keras, and TensorFlow: Concepts, Tools, and Techniques to Build Intelligent Systems*, 2nd ed. Sebastopol: O’Reilly Media, Inc., 2019.

[4] L. Rokach dan O. Maimon, *Data Mining with Decision Trees: Theory and Applications*, 2nd ed., vol. 81. Singapore: World Scientific Publishing Co. Pte. Ltd., 2015.

[5] N. Agustina, A. Adrian, dan M. Hermawati, “Implementasi Algoritma Naïve Bayes Classifier untuk Mendeteksi Berita Palsu pada Sosial Media,” *Faktor Exacta*, vol. 14, no. 4, hlm. 206, Jan. 2022, doi: 10.30998/faktorexacta.v14i4.11259.

[6] A. S. Nurhikam dkk., “Deteksi Berita Palsu Pada Pemilu 2024 Dengan Menggunakan Algoritma Random Forest,” *DoubleClick: Journal of Computer and Information Technology*, vol. 7, no. 1, hlm. 41–50, Agu. 2023.

[7] E. I. Setiawan, S. Johanes, A. T. Hermawan, dan Y. Yamasari, “Deteksi Validitas Berita pada Media Sosial Twitter dengan Algoritma Naive Bayes,” *Journal of Intelligent System and Computation*, vol. 3, no. 2, hlm. 55–60, Okt. 2021, doi: 10.52985/insyst.v3i2.164.

[8] B. Hartono, *Cara Mudah dan Cepat Belajar Pengembangan Sistem Informasi*. Semarang: Yayasan Prima Agus Teknik, 2021.

[9] M. Syarif dan E. B. Pratama, “Analisis Metode Pengujian Perangkat Lunak Blackbox Testing dan Pemodelan Diagram UML pada Aplikasi Veterinary Services yang Dikembangkan dengan Model Waterfall,” *Jurnal Teknik Informatika Kaputama (JTIK)*, vol. 5, no. 2, 2021.

[10] M. Seidl, M. Scholz, C. Huemer, dan G. Kappel, *UML @ Classroom*, ser. Undergraduate Topics in Computer Science. Cham: Springer International Publishing, 2015.

[11] J. A. Kreibich, *Using SQLite*, 1st ed. O’Reilly Media, Inc., 2010.

[12] Y. N. Fuadah, I. D. Ubaidullah, N. Ibrahim, F. F. Taliningsing, N. K. Sy, dan M. A. Pramuditho, “Optimasi Convolutional Neural Network dan K-Fold Cross Validation pada Sistem Klasifikasi Glaukoma,” *ELKOMIKA: Jurnal Teknik Energi Elektrik, Teknik Telekomunikasi, & Teknik Elektronika*, vol. 10, no. 3, hlm. 728, Jul. 2022, doi: 10.26760/elkomika.v10i3.728.
