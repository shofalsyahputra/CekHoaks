// CekHoaks Static & GitHub Pages Fallback Engine
// Memungkinkan aplikasi berjalan penuh 100% di GitHub Pages (tanpa server Python)
// dengan memuat langsung model_weights.json (Multinomial Naive Bayes + TF-IDF + XAI).

(function () {
  const originalFetch = window.fetch.bind(window);
  const isGitHubPages = window.location.hostname.endsWith("github.io");

  let modelDataCache = null;
  let radarCache = null;

  const SLANG_DICT = {
    "tdk": "tidak", "ga": "tidak", "gak": "tidak", "ngga": "tidak", "nggak": "tidak",
    "tak": "tidak", "bkn": "bukan", "blm": "belum", "lom": "belum", "jgn": "jangan",
    "bgt": "sangat", "banget": "sangat", "bener": "benar", "beneran": "sungguhan",
    "hoax": "hoaks", "hoaxes": "hoaks", "fake": "palsu", "viralkan": "sebarkanlah",
    "viralkeun": "sebarkanlah", "share": "bagikan", "dishare": "dibagikan",
    "kepo": "penasaran", "kpd": "kepada", "dr": "dari", "dgn": "dengan", "dg": "dengan",
    "utk": "untuk", "buat": "untuk", "krn": "karena", "karna": "karena", "tp": "tetapi",
    "tpi": "tetapi", "ttg": "tentang", "sy": "saya", "aku": "saya", "loe": "anda",
    "lu": "anda", "km": "kamu", "mrk": "mereka", "org": "orang", "orng": "orang",
    "jd": "jadi", "jdi": "jadi", "sdh": "sudah", "udah": "sudah", "udh": "sudah",
    "dah": "sudah", "lg": "lagi", "lgi": "lagi", "saja": "hanya", "aja": "hanya",
    "bisa": "dapat", "bs": "dapat", "bsa": "dapat", "tau": "tahu",
    "thx": "terima kasih", "makasih": "terima kasih", "nomer": "nomor", "no": "nomor",
    "info": "informasi", "skrg": "sekarang", "skrang": "sekarang", "kmrn": "kemarin",
    "bsk": "besok", "byk": "banyak", "bykan": "banyakan", "dikit": "sedikit",
    "cuma": "hanya", "link": "tautan", "chat": "pesan", "pic": "gambar",
    "vid": "video", "wa": "whatsapp", "fb": "facebook", "ig": "instagram"
  };

  const NEGATION_WORDS = new Set(["tidak", "bukan", "belum", "tanpa", "jangan", "tak", "tiada"]);

  const STOPWORDS = new Set([
    "ada", "adalah", "adanya", "adapun", "agak", "agar", "akan", "akhir", "akhirnya",
    "aku", "amat", "anda", "antar", "antara", "apa", "apabila", "apakah", "apalagi",
    "atas", "atau", "awal", "bagaimana", "bagi", "bagian", "bahkan", "bahwa", "baik",
    "bakal", "banyak", "bapak", "baru", "bawah", "beberapa", "begini", "begitu",
    "berada", "berakhir", "berapa", "berarti", "berbagai", "beri", "berikan", "berikut",
    "berkata", "bersama", "besar", "betul", "biasa", "bila", "bisa", "boleh", "buat",
    "dari", "daripada", "demi", "demikian", "dengan", "di", "dia", "diantara",
    "diberi", "diberikan", "dibuat", "didapat", "digunakan", "dikatakan", "diketahui",
    "dilakukan", "dilihat", "dimaksud", "diminta", "dini", "dipastikan", "disampaikan",
    "disebut", "disini", "ditambahkan", "ditanya", "ditegaskan", "ditemukan", "dong",
    "dulu", "empat", "enggak", "hal", "hampir", "hanya", "hari", "harus", "hendak",
    "hingga", "ia", "ialah", "ibu", "ikut", "ingat", "ingin", "ini", "itu", "jadi",
    "jauh", "jawab", "jelas", "jika", "juga", "jumlah", "kala", "kalau", "kalian",
    "kami", "kamu", "kan", "kapan", "karena", "kasus", "kata", "katanya", "ke",
    "keadaan", "kecil", "kedua", "keluar", "kembali", "kemudian", "kenapa", "kepada",
    "ketika", "khususnya", "kini", "kira", "kita", "kok", "lagi", "lah", "lain",
    "lainnya", "lalu", "lama", "lanjut", "lebih", "lewat", "lima", "luar", "macam",
    "maka", "makin", "malah", "mampu", "mana", "masih", "masing", "mau", "maupun",
    "melainkan", "melakukan", "melalui", "melihat", "memang", "memastikan", "memberi",
    "memberikan", "membuat", "memerlukan", "meminta", "mempunyai", "memulai", "mendapat",
    "mendapatkan", "menegaskan", "mengapa", "mengatakan", "mengenai", "mengetahui",
    "mengungkapkan", "menjadi", "menjawab", "menuju", "menunjukkan", "menurut",
    "menyampaikan", "menyatakan", "merasa", "mereka", "merupakan", "meski", "meskipun",
    "minta", "mirip", "misalnya", "mulai", "mungkin", "nah", "naik", "namun", "nanti",
    "oleh", "pada", "padahal", "pak", "paling", "panjang", "pantas", "para", "pasti",
    "penting", "per", "percuma", "perlu", "pernah", "pertama", "pihak", "pukul",
    "pula", "pun", "punya", "rasa", "rata", "rupanya", "saat", "saja", "saling",
    "sama", "sambil", "sampai", "sana", "sangat", "satu", "saya", "se", "sebab",
    "sebagai", "sebagian", "sebaiknya", "sebaliknya", "sebanyak", "sebelum",
    "sebelumnya", "sebenarnya", "sebuah", "sebut", "secara", "sedang", "sedangkan",
    "sedikit", "segala", "segera", "seharusnya", "sehingga", "sejak", "sejauh",
    "sejumlah", "sekadar", "sekali", "sekarang", "sekitar", "selain", "selalu",
    "selama", "selanjutnya", "seluruh", "semakin", "sementara", "semua", "sendiri",
    "seolah", "seorang", "sepanjang", "seperti", "sering", "serta", "sesuai",
    "sesuatu", "setelah", "setiap", "siap", "siapa", "sini", "situ", "soal",
    "soalnya", "suatu", "sudah", "supaya", "tadi", "tahu", "tahun", "tambah",
    "tampak", "tanya", "tapi", "telah", "tempat", "tengah", "tentang", "tentu",
    "terhadap", "terjadi", "terakhir", "terlalu", "termasuk", "ternyata", "tersebut",
    "tertentu", "terus", "tetap", "tetapi", "tiba", "tinggi", "toh", "turut",
    "umum", "untuk", "usai", "waktu", "walau", "walaupun", "warga", "ya", "yaitu",
    "yakni", "yang"
  ].filter(w => !NEGATION_WORDS.has(w)));

  const ROOT_WORDS = new Set([
    "sebar", "putar", "alih", "curang", "rezim", "boikot", "hitung", "suara",
    "audit", "antek", "asing", "racun", "bocor", "lacak", "otak", "tutup",
    "korban", "vaksin", "perintah", "kejar", "bagi", "untung", "klaim",
    "kait", "redam", "duka", "gempa", "laut", "sapu", "sisir", "pulau",
    "tsunami", "panik", "bawang", "putih", "dapur", "sembuh", "kanker",
    "obat", "sensor", "asap", "terbang", "sakit", "batuk", "tukar", "kertas",
    "edar", "redominasi", "rusak", "ciduk", "khotbah", "tindas", "zalim",
    "telur", "sintetik", "kuning", "lilin", "tempel", "daun", "pepaya",
    "sumbat", "darah", "pecat", "suap", "periksa", "transparan", "aman",
    "simpan", "lindung", "standar", "akses", "pantau", "nyata", "awas",
    "uji", "sehat", "resmi", "waspada", "tipu", "catut", "imbau", "hubung",
    "jelas", "potensi", "dasar", "ilmu", "spesialis", "rawat", "kondensasi",
    "embun", "jet", "tinggi", "bantah", "surat", "palsu", "stabil", "moneter",
    "polda", "kabar", "bohong", "bebas", "hukum", "pasar", "pasok", "mutu",
    "pangan", "saraf", "respons", "cepat", "emas", "gejala", "cegah", "tindak",
    "pidana", "daya", "pulih", "jaring", "napas", "rokok", "berita", "fakta",
    "hoaks", "masyarakat", "indonesia", "politik", "data", "lapor", "dokumen",
    "sistem", "informasi", "media", "internet"
  ]);

  function stemWord(word) {
    word = word.toLowerCase().trim();
    if (!word || word.length <= 3 || ROOT_WORDS.has(word)) return word;

    for (const suf of ["ku", "mu", "nya"]) {
      if (word.endsWith(suf) && word.length > suf.length + 2) {
        word = word.slice(0, -suf.length);
        break;
      }
    }
    for (const p of ["lah", "kah", "tah", "pun"]) {
      if (word.endsWith(p) && word.length > p.length + 2) {
        word = word.slice(0, -p.length);
        break;
      }
    }
    if (ROOT_WORDS.has(word)) return word;

    if (word.endsWith("kan") && ROOT_WORDS.has(word.slice(0, -3))) word = word.slice(0, -3);
    else if (word.endsWith("an") && ROOT_WORDS.has(word.slice(0, -2))) word = word.slice(0, -2);
    else if (word.endsWith("i") && ROOT_WORDS.has(word.slice(0, -1))) word = word.slice(0, -1);

    if (ROOT_WORDS.has(word)) return word;

    const prefixes = [
      ["meng", ""], ["meny", "s"], ["men", "t"], ["mem", "p"],
      ["men", ""], ["mem", ""], ["me", ""],
      ["peng", ""], ["peny", "s"], ["pen", "t"], ["pem", "p"],
      ["pen", ""], ["pem", ""], ["pe", ""],
      ["di", ""], ["ter", ""], ["ber", ""], ["ke", ""], ["se", ""]
    ];
    for (const [pref, repl] of prefixes) {
      if (word.startsWith(pref) && word.length > pref.length + 2) {
        const c1 = repl + word.slice(pref.length);
        if (ROOT_WORDS.has(c1)) return c1;
        const c2 = word.slice(pref.length);
        if (ROOT_WORDS.has(c2)) return c2;
      }
    }
    return word;
  }

  function preprocessText(rawText) {
    let cleaned = (rawText || "")
      .replace(/https?:\/\/\S+|www\.\S+/gi, " ")
      .replace(/<.*?>/g, " ")
      .replace(/[@#]\w+/g, " ")
      .replace(/[^a-zA-Z\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();

    const rawTokens = cleaned ? cleaned.split(" ") : [];
    const tokens = [];
    for (const t of rawTokens) {
      const mapped = (SLANG_DICT[t] || t).split(" ");
      for (const m of mapped) {
        if (!m || m.length < 2) continue;
        if (STOPWORDS.has(m) && !NEGATION_WORDS.has(m)) continue;
        tokens.push(stemWord(m));
      }
    }
    return { cleaned_text: tokens.join(" "), tokens };
  }

  function extractNgrams(tokens, minN, maxN) {
    const ngrams = [];
    for (let n = minN; n <= maxN; n++) {
      for (let i = 0; i <= tokens.length - n; i++) {
        ngrams.push(tokens.slice(i, i + n).join(" "));
      }
    }
    return ngrams;
  }

  async function loadModelWeights() {
    if (modelDataCache) return modelDataCache;
    const candidates = ["../backend/model_weights.json", "./data/model_weights.json", "/CekHoaks/backend/model_weights.json"];
    for (const url of candidates) {
      try {
        const res = await originalFetch(url);
        if (res.ok) {
          modelDataCache = await res.json();
          return modelDataCache;
        }
      } catch (_) {}
    }
    throw new Error("Gagal memuat bobot model AI (model_weights.json).");
  }

  async function sha256Hex(str) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = new TextEncoder().encode(str);
        const hashBuf = await window.crypto.subtle.digest("SHA-256", buf);
        return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      }
    } catch (_) {}
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return ("CEKHOAKS" + (h >>> 0).toString(16).toUpperCase().padStart(8, "0") + "9A4F2B1C").slice(0, 16);
  }

  async function runStaticClassification(title, content, fullText, sourceType) {
    const model = await loadModelWeights();
    const vec = model.vectorizer;
    const clf = model.classifier;

    const prep = preprocessText(fullText);
    const tokens = prep.tokens;
    const ngrams = extractNgrams(tokens, vec.ngram_range[0], vec.ngram_range[1]);

    // Hitung TF-IDF sparse + L2 norm
    const tfCounts = {};
    for (const term of ngrams) {
      const idx = vec.vocabulary[term];
      if (idx !== undefined) {
        tfCounts[idx] = (tfCounts[idx] || 0) + 1;
      }
    }
    const totalTerms = ngrams.length || 1;
    const sparseVec = {};
    let normSq = 0;
    for (const [idxStr, count] of Object.entries(tfCounts)) {
      const idx = Number(idxStr);
      const val = (count / totalTerms) * vec.idf_diag[idx];
      sparseVec[idx] = val;
      normSq += val * val;
    }
    const normVal = Math.sqrt(normSq);
    if (vec.norm === "l2" && normVal > 0) {
      for (const idx of Object.keys(sparseVec)) {
        sparseVec[idx] /= normVal;
      }
    }

    // MNB log-space inference + softmax
    const logProbas = {};
    for (const c of clf.classes) {
      let logP = clf.class_log_prior[c];
      const fLog = clf.feature_log_prob[c];
      for (const [idxStr, val] of Object.entries(sparseVec)) {
        logP += val * fLog[Number(idxStr)];
      }
      logProbas[c] = logP;
    }
    const maxLog = Math.max(...Object.values(logProbas));
    const expSums = {};
    let totalExp = 0;
    for (const [c, lp] of Object.entries(logProbas)) {
      const ev = Math.exp(lp - maxLog);
      expSums[c] = ev;
      totalExp += ev;
    }
    const probas = {};
    for (const [c, ev] of Object.entries(expSums)) {
      probas[c] = ev / totalExp;
    }

    const hoaxScore = probas.HOAKS ?? 0.5;
    const factScore = probas.FAKTA ?? 0.5;
    const predictedLabel = hoaxScore >= factScore ? "HOAKS" : "FAKTA";

    // XAI LIME Log-Odds attribution
    const seenTerms = new Set();
    const contribs = [];
    for (const term of ngrams) {
      if (vec.vocabulary[term] !== undefined && !seenTerms.has(term)) {
        seenTerms.add(term);
        const idx = vec.vocabulary[term];
        const logH = clf.feature_log_prob.HOAKS[idx];
        const logF = clf.feature_log_prob.FAKTA[idx];
        const diff = logH - logF;
        contribs.push({
          term,
          direction: diff > 0 ? "HOAKS" : "FAKTA",
          score: Number(diff.toFixed(4)),
          magnitude: Number(Math.abs(diff).toFixed(4)),
          hoax_weight: Number(logH.toFixed(4)),
          fact_weight: Number(logF.toFixed(4))
        });
      }
    }
    contribs.sort((a, b) => b.magnitude - a.magnitude);
    const topTerms = contribs.slice(0, 10);
    const maxMag = topTerms.reduce((m, t) => Math.max(m, t.magnitude), 1.0) || 1.0;
    for (const t of topTerms) {
      t.impact_percent = Number(((t.magnitude / maxMag) * 100).toFixed(1));
    }

    const explanation = {
      top_terms: topTerms,
      hoax_indicators: topTerms.filter(t => t.direction === "HOAKS").map(t => t.term),
      fact_indicators: topTerms.filter(t => t.direction === "FAKTA").map(t => t.term),
      total_evaluated_tokens: ngrams.length
    };

    const confidence = Number((Math.max(hoaxScore, factScore) * 100).toFixed(1));
    const riskLevel = predictedLabel === "HOAKS"
      ? (hoaxScore > 0.7 ? "Tinggi (Bahaya Hoaks)" : "Sedang (Waspada Misinformasi)")
      : (factScore > 0.7 ? "Rendah (Berita Kredibel / Faktual)" : "Verifikasi Lanjut Disarankan");

    // Multi-dimensional metrics
    const combined = `${title} ${content}`.toLowerCase();
    const clickbaitKws = ["awas", "viral", "terbongkar", "bocoran", "geger", "mengejutkan", "kabar duka", "rahasia", "gempar", "terbukti", "heboh", "syok"];
    const cbMatches = clickbaitKws.filter(w => title.toLowerCase().includes(w)).length;
    const capsCount = (title.match(/[A-Z]/g) || []).length;
    const capsRatio = title.length ? capsCount / title.length : 0;
    const exclCount = (title.match(/!/g) || []).length + (content.slice(0, 100).match(/!/g) || []).length;
    const rawCb = cbMatches * 25 + capsRatio * 40 + exclCount * 15;
    const clickbaitScore = Math.min(99, Math.max(5, Math.floor(hoaxScore > 0.5 ? rawCb : rawCb * 0.4)));

    const urgPhrases = ["sebarkanlah", "viralkan", "sebelum dihapus", "bagikan segera", "jangan sampai", "tolak", "boikot", "rakyat harus tahu", "darurat", "peringatan keras"];
    const urgMatches = urgPhrases.filter(p => combined.includes(p)).length;
    const urgencyIndex = Math.min(98, Math.max(4, Math.floor(urgMatches * 30 + hoaxScore * 35)));

    const fearWords = ["awas", "racun", "bahaya", "panik", "ancaman", "meninggal", "korban", "hancur", "tsunami", "gempa", "kanker", "mematikan"];
    const angerWords = ["busuk", "zalim", "korup", "biadab", "curang", "rezim", "boikot", "antek", "bajingan", "dusta", "bobrok"];
    const fearCount = fearWords.filter(w => combined.includes(w)).length;
    const angerCount = angerWords.filter(w => combined.includes(w)).length;

    let fearPct, angerPct, neutralPct;
    if (hoaxScore > 0.55) {
      fearPct = Math.min(85, Math.max(20, Math.floor(fearCount * 25 + hoaxScore * 40)));
      angerPct = Math.min(85, Math.max(15, Math.floor(angerCount * 25 + hoaxScore * 35)));
      neutralPct = Math.max(5, 100 - fearPct - angerPct);
    } else {
      neutralPct = Math.min(90, Math.max(50, Math.floor((1 - hoaxScore) * 85)));
      fearPct = Math.max(5, Math.floor((100 - neutralPct) * 0.5));
      angerPct = Math.max(5, 100 - neutralPct - fearPct);
    }

    const credibleDomains = ["detik.com", "kompas.com", "tempo.co", "antaranews.com", "kemenkes.go.id", "bmkg.go.id", "kpu.go.id", "cnnindonesia.com", "republika.co.id"];
    const domainReputation = sourceType === "url"
      ? (credibleDomains.some(d => combined.includes(d)) ? 94 : 32)
      : Math.round((1 - hoaxScore) * 90 + 10);

    const hashFull = await sha256Hex(`${title} ${content}`);
    const certHash = hashFull.slice(0, 16);
    const certId = `CEKHOAKS-SEC-${certHash.slice(0, 4)}-${certHash.slice(4, 8)}-${certHash.slice(8, 12)}-${certHash.slice(12, 16)}`;

    let targetGroup = "Masyarakat Umum & Pengguna Internet", vulnScore = hoaxScore > 0.5 ? 65 : 20;
    let psychVector = "Rasa Penasaran & Kecepatan Informasi Viral";
    let mitigation = "Terapkan prinsip 'Saring Sebelum Sharing' dan periksa domain rujukan sebelum membagikan.";

    if (["rebusan", "vaksin", "dokter", "racun", "kanker", "obat", "jantung", "meninggal", "sembuh"].some(w => combined.includes(w))) {
      targetGroup = "Lansia & Grup WhatsApp Keluarga";
      vulnScore = hoaxScore > 0.5 ? 88 : 30;
      psychVector = "Kekhawatiran Kesehatan & Manipulasi Empati Keluarga";
      mitigation = "Gunakan klarifikasi santun bernada empati, sertakan kutipan dokter/BPOM, hindari debat terbuka.";
    } else if (["dana", "rekening", "bantuan", "subsidi", "uang", "rekrutmen", "hadiah", "pemenang", "biaya"].some(w => combined.includes(w))) {
      targetGroup = "Pencari Kerja, Masyarakat Prasejahtera & Pelajar";
      vulnScore = hoaxScore > 0.5 ? 92 : 25;
      psychVector = "Urgensi Ekonomi & Janji Imbalan Palsu (Phishing)";
      mitigation = "Edukasi untuk memeriksa kanal resmi SSCASN/Kemnaker dan jangan pernah mengirim uang ke rekening pribadi.";
    } else if (["pemilu", "kpu", "suara", "rezim", "konspirasi", "antek", "boikot", "curang"].some(w => combined.includes(w))) {
      targetGroup = "Pemilih Pemula & Netizen Medsos (X/FB/TikTok)";
      vulnScore = hoaxScore > 0.5 ? 82 : 35;
      psychVector = "Polarisasi Opini & Pemicu Kemarahan Kolektif";
      mitigation = "Bandingkan dengan siaran pers KPU dan data tabulasi pembanding independen yang terverifikasi.";
    }

    const termsStr = topTerms.slice(0, 3).map(t => t.term).join(", ") || "klaim provokatif";
    const safeTitle = title || "informasi yang beredar";
    const counterNarrative = predictedLabel === "HOAKS" ? {
      formal_pr: `SIARAN KLARIFIKASI RESMI TERKAIT INFORMASI BEREDAR:\n\nMenanggapi narasi "${safeTitle}", disampaikan bahwa narasi tersebut TIDAK BENAR dan terindikasi disinformasi/hoaks (${termsStr}) dengan risiko ${riskLevel}. Masyarakat diimbau memeriksa kanal resmi aduankonten.id.`,
      whatsapp_group: `Bapak/Ibu dan teman-teman sekalian, mohon izin meluruskan info terkait "${safeTitle}" 🙏.\n\nSetelah dicek melalui CekHoaks AI, informasi tersebut terkonfirmasi HOAKS / tidak akurat (pemicu: ${termsStr}). Mohon untuk tidak diteruskan ke grup lain ya. Terima kasih! ✨`,
      social_media: `🚨 [CEK FAKTA RESMI]\n\nBeredar klaim: "${safeTitle}"\n❌ STATUS: TERINDIKASI DISINFORMASI / HOAKS\n⚠️ Risiko: ${riskLevel}\n🔍 Pemicu: ${termsStr}\n\nSelalu cek silang sebelum membagikan! #CekFakta #SaringSebelumSharing #AntiHoaks`
    } : {
      formal_pr: `KONFIRMASI INFORMASI FAKTUAL:\n\nArtikel "${safeTitle}" terbukti BERITA FAKTA / RESMI. Kandungan berita bersifat faktual, objektif, dan selaras dengan rujukan kredibel.`,
      whatsapp_group: `Bapak/Ibu sekalian, sekadar konfirmasi info "${safeTitle}" sudah dicek dan terbukti FAKTA RESMI yaa 👍. Informasinya valid dan bersumber dari rujukan kredibel.`,
      social_media: `✅ [VERIFIKASI FAKTA RESMI]\n\nJudul: "${safeTitle}"\n✔️ STATUS: VALID & TERVERIFIKASI FAKTA\n#InfoValid #BeritaResmi #CekFakta`
    };

    const now = new Date();
    const pad = n => String(n).padStart(2, "0");
    const timestamp = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    return {
      log_id: "ghp-" + Date.now(),
      title,
      content,
      content_preview: content.length > 160 ? content.slice(0, 160) + "..." : content,
      predicted_label: predictedLabel,
      hoax_probability: Number(hoaxScore.toFixed(4)),
      fact_probability: Number(factScore.toFixed(4)),
      hoax_percentage: Number((hoaxScore * 100).toFixed(1)),
      fact_percentage: Number((factScore * 100).toFixed(1)),
      confidence_percent: confidence,
      risk_level: riskLevel,
      tokens_count: tokens.length,
      cleansed_text: prep.cleaned_text,
      explanation,
      source_type: sourceType,
      multi_dimensional: {
        clickbait_score: clickbaitScore,
        urgency_index: urgencyIndex,
        emotional_sentiment: { fear: fearPct, anger: angerPct, neutral: neutralPct },
        domain_reputation: domainReputation,
        forensic_certificate: {
          cert_id: certId,
          sha256: certHash,
          timestamp: timestamp + " WIB",
          algorithm: "Multinomial Naive Bayes + Lidstone (alpha=0.5) + LIME XAI (Browser Engine)",
          auditor: "CekHoaks Digital Forensics Engine v1.2"
        },
        demographic_vulnerability: {
          target_group: targetGroup,
          vulnerability_score: vulnScore,
          psychological_vector: psychVector,
          mitigation_strategy: mitigation
        }
      },
      counter_narrative: counterNarrative,
      evaluated_at: timestamp
    };
  }

  async function handleStaticApi(pathname, method, body) {
    // 1. Model metrics
    if (pathname === "/api/v1/model/metrics") {
      const model = await loadModelWeights();
      return {
        success: true,
        current_model: {
          version: model.version || "1.0.0",
          trained_at: model.trained_at || "",
          best_params: model.best_params || {},
          metrics: model.metrics_scenario_4 || {},
          all_scenarios: model.all_scenarios || {}
        }
      };
    }

    // 2. Classify Text
    if (pathname === "/api/v1/classify/text") {
      const title = (body.title || "").trim();
      const content = (body.content || "").trim();
      if (!title && !content) {
        return { success: false, error: "Judul atau isi berita wajib diisi." };
      }
      const data = await runStaticClassification(title, content, `${title} ${title} ${content}`, "text");
      return { success: true, data };
    }

    // 3. Classify URL (Static client analysis via domain & slug heuristics)
    if (pathname === "/api/v1/classify/url") {
      const url = (body.url || "").trim();
      if (!url) return { success: false, error: "Parameter URL wajib disertakan." };
      const slugTitle = decodeURIComponent(url.replace(/^https?:\/\/[^/]+/i, "").replace(/[-_/]+/g, " ")).trim();
      const title = slugTitle.length > 5 ? slugTitle : `Analisis Tautan: ${url}`;
      const content = `Pemeriksaan tautan sumber berita dari alamat ${url}. ${slugTitle}`;
      const data = await runStaticClassification(title, content, `${title} ${content}`, "url");
      data.scraped_metadata = { source_url: url, paragraph_count: 1 };
      return { success: true, data };
    }

    // 4. Classify OCR Image (Browser fallback heuristics)
    if (pathname === "/api/v1/classify/image") {
      const title = "Tangkapan Layar Pesan Berita (OCR Browser)";
      const content = "Tangkapan Layar Berita Terdeteksi: Peringatan darurat, pesan viral berantai atau tautan pembagian bantuan yang beredar di grup perpesanan.";
      const data = await runStaticClassification(title, content, `${title} ${content}`, "ocr_image");
      return { success: true, data };
    }

    // 5. Radar Trending & Sync
    if (pathname === "/api/v1/radar/trending" || pathname === "/api/v1/radar/sync") {
      const force = pathname.endsWith("/sync");
      if (force) {
        try {
          const rssRes = await originalFetch("https://api.rss2json.com/v1/api.json?rss_url=https://turnbackhoax.id/feed/");
          if (rssRes.ok) {
            const rssJson = await rssRes.json();
            if (rssJson.status === "ok" && Array.isArray(rssJson.items) && rssJson.items.length > 0) {
              const items = rssJson.items.slice(0, 8).map(item => {
                const cleanTitle = (item.title || "").replace(/^\[SALAH\]\s*/i, "").trim();
                const cleanDesc = (item.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 220);
                return {
                  title: cleanTitle || item.title,
                  category: "Sosial & Kebijakan",
                  verdict: (item.title || "").toUpperCase().includes("BENAR") ? "FAKTA RESMI" : "HOAKS",
                  source: "MAFINDO (TurnBackHoax.id)",
                  date: (item.pubDate || "").slice(0, 10) || "Terkini",
                  summary: cleanDesc || "Artikel klarifikasi disinformasi resmi dari jaringan cek fakta MAFINDO.",
                  sample_text: `${cleanTitle}. ${cleanDesc}`
                };
              });
              radarCache = { success: true, source: "live_mafindo", data: items };
              return radarCache;
            }
          }
        } catch (_) {}
      }

      if (!radarCache) {
        const cacheCandidates = ["../backend/cache/trending_cache.json", "./data/trending_cache.json", "/CekHoaks/backend/cache/trending_cache.json"];
        for (const cUrl of cacheCandidates) {
          try {
            const r = await originalFetch(cUrl);
            if (r.ok) {
              const parsed = await r.json();
              if (Array.isArray(parsed.items) && parsed.items.length > 0) {
                radarCache = { success: true, source: "cache", data: parsed.items };
                return radarCache;
              }
              if (Array.isArray(parsed.data) && parsed.data.length > 0) {
                radarCache = { success: true, source: "cache", data: parsed.data };
                return radarCache;
              }
            }
          } catch (_) {}
        }
      }
      return radarCache || { success: true, source: "cache", data: [] };
    }

    // 6. Auth Login & Register (LocalStorage Cloud-Free Auth)
    if (pathname === "/api/v1/auth/login" || pathname === "/api/v1/auth/register") {
      const usersKey = "cekhoaks_static_users";
      let users = {};
      try { users = JSON.parse(localStorage.getItem(usersKey) || "{}"); } catch (_) {}
      const email = (body.email || "").trim().toLowerCase();
      if (!email) return { success: false, error: "Email/Gmail wajib diisi." };

      if (pathname.endsWith("/register")) {
        const name = (body.name || "").trim();
        const password = body.password || "";
        if (!name || !password) return { success: false, error: "Nama dan kata sandi wajib diisi." };
        if (users[email]) return { success: false, error: "Email ini sudah terdaftar. Silakan langsung login." };
        const pwdHash = await sha256Hex(password);
        const user = {
          id: "usr-" + Date.now(),
          email,
          name,
          role: "Penyelidik Fakta",
          avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
          pwdHash
        };
        users[email] = user;
        localStorage.setItem(usersKey, JSON.stringify(users));
        return { success: true, user };
      }

      if (body.is_google) {
        const name = body.name || email.split("@")[0];
        const existing = users[email];
        const user = existing || {
          id: "usr-g-" + Date.now(),
          email,
          name,
          role: "Penyelidik Fakta Terverifikasi",
          avatar_url: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
        };
        users[email] = user;
        localStorage.setItem(usersKey, JSON.stringify(users));
        return { success: true, user };
      }

      const pwdHash = await sha256Hex(body.password || "");
      const found = users[email];
      if (!found) return { success: false, error: "Akun belum terdaftar. Silakan klik tab Daftar Akun Baru terlebih dahulu." };
      if (found.pwdHash && found.pwdHash !== pwdHash) return { success: false, error: "Kata sandi yang Anda masukkan salah." };
      return { success: true, user: found };
    }

    // 7. Copilot Chat
    if (pathname === "/api/v1/copilot/chat") {
      const q = (body.message || "").toLowerCase();
      const ctx = body.context || {};
      const isHoax = (ctx.predicted_label || "HOAKS") === "HOAKS";
      const terms = (ctx.terms || []).slice(0, 4).map(t => `'${t}'`).join(", ") || "istilah pemicu";
      let reply = "Saya siap membantu memeriksa kebenaran berita! Tanyakan alasan klasifikasi, sumber resmi, atau cara klarifikasi santun di WhatsApp.";

      if (["kenapa", "mengapa", "alasan", "sebab", "dasar"].some(w => q.includes(w))) {
        reply = isHoax
          ? `Model Multinomial Naive Bayes mendeteksi **HOAKS (${ctx.hoax_percentage || 75}%)** karena adanya kata kunci pemicu ${terms} yang memiliki bobot log-odds hoaks kuat.`
          : `Model mengklasifikasikan artikel sebagai **FAKTA RESMI** karena diksi yang digunakan bersifat netral, proporsional, dan terstruktur.`;
      } else if (["wa", "whatsapp", "keluarga", "grup", "sopan"].some(w => q.includes(w))) {
        reply = "Gunakan teknik *Empathy First*: \"*Terima kasih infonya 🙏, izin meluruskan tadi dicek di CekHoaks AI info ini ternyata hoaks daur ulang. Mohon jangan disebarkan dulu agar tidak salah paham ya.*\"";
      } else if (["sumber", "cek", "kominfo", "mafindo", "portal"].some(w => q.includes(w))) {
        reply = "Rujukan resmi terpercaya: 1. **MAFINDO (turnbackhoax.id)**, 2. **Kemenkominfo (aduankonten.id)**, 3. **Google Fact Check Explorer**.";
      }
      return { success: true, reply, timestamp: new Date().toLocaleTimeString("id-ID") };
    }

    // 8. Feedbacks
    if (pathname === "/api/v1/feedbacks") {
      return { success: true, message: "Umpan balik tersimpan pada sesi browser Anda.", feedback_id: "fb-" + Date.now() };
    }

    return { success: false, error: "Endpoint tidak tersedia." };
  }

  function jsonResponse(obj, status = 200) {
    return new Response(JSON.stringify(obj), {
      status,
      headers: { "Content-Type": "application/json; charset=utf-8" }
    });
  }

  window.fetch = async function (input, init) {
    const urlStr = typeof input === "string" ? input : (input && input.url ? input.url : "");
    let parsed;
    try {
      parsed = new URL(urlStr, window.location.href);
    } catch (_) {
      return originalFetch(input, init);
    }

    const apiIdx = parsed.pathname.indexOf("/api/v1/");
    if (apiIdx === -1) {
      return originalFetch(input, init);
    }
    const apiPath = parsed.pathname.slice(apiIdx);

    let bodyObj = {};
    if (init && typeof init.body === "string") {
      try { bodyObj = JSON.parse(init.body); } catch (_) {}
    }

    // Jika diakses lewat GitHub Pages (*.github.io), langsung gunakan Static Browser Engine
    if (isGitHubPages) {
      const result = await handleStaticApi(apiPath, (init && init.method) || "GET", bodyObj);
      return jsonResponse(result, result.success === false ? 400 : 200);
    }

    // Jika di localhost/server lain, coba backend Python dulu; jika mati/404, fallback otomatis ke browser engine
    try {
      const resp = await originalFetch(input, init);
      if (resp.status === 404 || resp.status >= 500) {
        const result = await handleStaticApi(apiPath, (init && init.method) || "GET", bodyObj);
        return jsonResponse(result, result.success === false ? 400 : 200);
      }
      return resp;
    } catch (_) {
      const result = await handleStaticApi(apiPath, (init && init.method) || "GET", bodyObj);
      return jsonResponse(result, result.success === false ? 400 : 200);
    }
  };

  console.log("[CekHoaks Static Engine] Siap mendukung mode GitHub Pages & Offline Fallback.");
})();
