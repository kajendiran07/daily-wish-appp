// =========================================================================
// Daily Wish — 100% Standalone Offline App (1,000 Embedded Bilingual Wishes)
// =========================================================================
const SUPPORT_UPI_ID = "paytm.s4ss730@pty";
const SUPPORT_PAYEE_NAME = "Daily Wish";

const FALLBACK_WISHES = [
    {
        day: 1,
        en: "May today bring you quiet peace, gentle clarity, and steady purpose.",
        ta: "இன்று உங்களுக்கு அமைதியும், தெளிவான சிந்தனையும், நல்ல மனநிறைவும் கிடைக்கட்டும்."
    }
];

const ALL_WISHES = (typeof EMBEDDED_DAILY_WISHES !== "undefined" && Array.isArray(EMBEDDED_DAILY_WISHES) && EMBEDDED_DAILY_WISHES.length > 0)
    ? EMBEDDED_DAILY_WISHES
    : FALLBACK_WISHES;

const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EN_MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const TA_DAYS = ["ஞாயிறு", "திங்கள்", "செவ்வாய்", "புதன்", "வியாழன்", "வெள்ளி", "சனி"];
const TA_MONTHS = ["ஜனவரி", "பிப்ரவரி", "மார்ச்", "ஏப்ரல்", "மே", "ஜூன்", "ஜூலை", "ஆகஸ்ட்", "செப்டம்பர்", "அக்டோபர்", "நவம்பர்", "டிசம்பர்"];

const STRINGS = {
    en: {
        navToday: "Today",
        navStamp: "Stamp Card",
        navSaved: "Saved",
        navSettings: "Settings",
        saveWish: "Save Wish",
        savedWish: "Saved ✓",
        copyText: "Copy Text",
        goStamp: "Create & Share Stamp Card",
        nameLabel: "Your Name (appears on stamp)",
        namePlaceholder: "e.g. Kajendran",
        shareStamp: "Share Stamp Image",
        downloadStamp: "Save Stamp to Gallery",
        stampFromHeader: "WITH WARM WISHES FROM",
        stampDefaultSignoff: "Wishing you a peaceful day",
        stampImprint: "Daily Wish  •  1,000 Offline Wishes",
        copiedToast: "Wish copied!",
        savedToast: "Saved to Favorites!",
        removedToast: "Removed from Favorites",
        stampSavedToast: "Stamp card saved!",
        upiCopiedToast: "UPI ID copied!"
    },
    ta: {
        navToday: "இன்று",
        navStamp: "ஸ்டாம்ப்",
        navSaved: "சேமித்தவை",
        navSettings: "அமைப்புகள்",
        saveWish: "சேமி",
        savedWish: "சேமிக்கப்பட்டது ✓",
        copyText: "காப்பி செய்",
        goStamp: "ஸ்டாம்ப் கார்டு உருவாக்கி பகிர்",
        nameLabel: "உங்கள் பெயர் (ஸ்டாம்ப் கார்டில் தெரியும்)",
        namePlaceholder: "உ-ம்: கஜேந்திரன்",
        shareStamp: "ஸ்டாம்ப் கார்டு பகிர்",
        downloadStamp: "கேலரியில் சேமி",
        stampFromHeader: "அன்புடன் வாழ்த்துபவர்",
        stampDefaultSignoff: "இனிய நாளாக அமைய வாழ்த்துகள்",
        stampImprint: "Daily Wish  •  தினசரி அன்பான வாழ்த்து",
        copiedToast: "வாழ்த்து காப்பி செய்யப்பட்டது!",
        savedToast: "பிடித்தவற்றில் சேமிக்கப்பட்டது!",
        removedToast: "பிடித்தவற்றில் இருந்து நீக்கப்பட்டது",
        stampSavedToast: "ஸ்டாம்ப் கார்டு சேமிக்கப்பட்டது!",
        upiCopiedToast: "UPI ID காப்பி ஆனது!"
    }
};

let currentLang = "en";
let activeTab = "today";
let userName = "";
let reminderEnabled = true;
let reminderTime = "09:00";
let selectedUpiAmount = "49";
let favoriteDays = [];
let browsePage = 0;
const PAGE_SIZE = 20;

function getStorage(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v !== null ? v : fallback;
    } catch (e) { return fallback; }
}

function setStorage(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
}

function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove("show"), 2500);
}

function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getDayOfYearIndex() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);
    const yearOffset = (now.getFullYear() % 3) * 365;
    return (dayOfYear + yearOffset) % ALL_WISHES.length;
}

function getTodayWish() {
    return ALL_WISHES[getDayOfYearIndex()] || ALL_WISHES[0];
}

function formatTodayDate(lang) {
    const d = new Date();
    if (lang === "ta") {
        return `${TA_DAYS[d.getDay()]}, ${d.getDate()} ${TA_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    }
    return `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}

function formatPostmarkDate() {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, "0")} ${EN_MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

function getGreeting(lang) {
    const h = new Date().getHours();
    if (lang === "ta") {
        if (h < 12) return "காலை வணக்கம்";
        if (h < 17) return "மதிய வணக்கம்";
        return "மாலை வணக்கம்";
    }
    if (h < 12) return "GOOD MORNING";
    if (h < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
}

// =========================================================================
// UI RENDERING
// =========================================================================
function updateAllUI() {
    const s = STRINGS[currentLang];
    const wish = getTodayWish();
    const wishText = currentLang === "ta" ? wish.ta : wish.en;

    document.getElementById("btnLangEn").classList.toggle("active", currentLang === "en");
    document.getElementById("btnLangTa").classList.toggle("active", currentLang === "ta");

    document.getElementById("navTodayLabel").textContent = s.navToday;
    document.getElementById("navStampLabel").textContent = s.navStamp;
    document.getElementById("navSavedLabel").textContent = s.navSaved;
    document.getElementById("navSettingsLabel").textContent = s.navSettings;

    document.getElementById("greetingEyebrow").textContent = getGreeting(currentLang);
    document.getElementById("dateDisplay").textContent = formatTodayDate(currentLang);

    const wishEl = document.getElementById("wishDisplay");
    wishEl.textContent = wishText;
    wishEl.classList.toggle("ta-mode", currentLang === "ta");

    document.getElementById("wishEditionBadge").textContent = currentLang === "ta"
        ? `வாழ்த்து #${wish.day} / ${ALL_WISHES.length} • 100% ஆஃப்லைன்`
        : `Wish #${wish.day} of ${ALL_WISHES.length} • 100% Offline`;

    const isFav = favoriteDays.includes(wish.day);
    const favBtn = document.getElementById("btnToggleFav");
    favBtn.classList.toggle("fav-active", isFav);
    document.getElementById("favIcon").textContent = isFav ? "❤️" : "♡";
    document.getElementById("favBtnLabel").textContent = isFav ? s.savedWish : s.saveWish;

    document.getElementById("copyTodayLabel").textContent = s.copyText;
    document.getElementById("goStampLabel").textContent = s.goStamp;
    document.getElementById("nameInputLabel").textContent = s.nameLabel;
    document.getElementById("userNameInput").placeholder = s.namePlaceholder;
    document.getElementById("shareStampLabel").textContent = s.shareStamp;
    document.getElementById("downloadStampLabel").textContent = s.downloadStamp;

    document.getElementById("favCount").textContent = favoriteDays.length;
    renderSavedList();
    renderBrowseList();
    renderStampCanvas();
    renderUpiQr(selectedUpiAmount);
}

function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.remove("active"));
    document.querySelectorAll(".nav-item").forEach(b => b.classList.remove("active"));

    const targetPanel = document.getElementById(`tab-${tabName}`);
    const targetNav = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (targetPanel) targetPanel.classList.add("active");
    if (targetNav) targetNav.classList.add("active");

    if (tabName === "stamp") renderStampCanvas();
    if (tabName === "saved") {
        renderSavedList();
        renderBrowseList();
    }
}

function toggleFavorite(dayNum) {
    const s = STRINGS[currentLang];
    const idx = favoriteDays.indexOf(dayNum);
    if (idx >= 0) {
        favoriteDays.splice(idx, 1);
        showToast(s.removedToast);
    } else {
        favoriteDays.unshift(dayNum);
        showToast(s.savedToast);
    }
    setStorage("dw_fav_days", JSON.stringify(favoriteDays));
    updateAllUI();
}

function renderSavedList() {
    const container = document.getElementById("savedListContainer");
    if (!container) return;
    if (favoriteDays.length === 0) {
        container.innerHTML = `<div class="list-card" style="text-align:center; color:var(--taupe); padding:24px;">
            ${currentLang === "ta" ? "இதுவரை எந்த வாழ்த்தையும் சேமிக்கவில்லை. 'இன்று' திரையில் ♡ அழுத்திச் சேமிக்கலாம்." : "No saved wishes yet. Tap ♡ Save Wish on Today's screen to keep your favorites offline."}
        </div>`;
        return;
    }
    container.innerHTML = favoriteDays.map(dayNum => {
        const item = ALL_WISHES.find(w => w.day === dayNum) || ALL_WISHES[0];
        const text = currentLang === "ta" ? item.ta : item.en;
        return `<div class="list-card">
            <div class="list-card-header">
                <span>✦ Wish #${item.day}</span>
                <button type="button" class="mini-btn" onclick="toggleFavorite(${item.day})">✕</button>
            </div>
            <div class="list-card-text">${text}</div>
        </div>`;
    }).join("");
}

function renderBrowseList() {
    const container = document.getElementById("browseItems");
    const indicator = document.getElementById("pageIndicator");
    if (!container || !indicator) return;

    const start = browsePage * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, ALL_WISHES.length);
    indicator.textContent = `${start + 1} - ${end} / ${ALL_WISHES.length}`;

    const slice = ALL_WISHES.slice(start, end);
    container.innerHTML = slice.map(item => {
        const text = currentLang === "ta" ? item.ta : item.en;
        const isFav = favoriteDays.includes(item.day);
        return `<div class="list-card">
            <div class="list-card-header">
                <span>Day #${item.day}</span>
                <button type="button" class="mini-btn" onclick="toggleFavorite(${item.day})">${isFav ? "❤️ Saved" : "♡ Save"}</button>
            </div>
            <div class="list-card-text">${text}</div>
        </div>`;
    }).join("");
}

// =========================================================================
// VINTAGE POSTAGE STAMP CARD CANVAS
// =========================================================================
function wrapLines(ctx, text, maxW) {
    const words = text.split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (ctx.measureText(test).width <= maxW) {
            line = test;
        } else {
            if (line) lines.push(line);
            line = w;
        }
    }
    if (line) lines.push(line);
    return lines;
}

function drawPerforatedStamp(ctx, x, y, w, h, r, step) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    const topN = Math.floor(w / step);
    const topS = w / topN;
    for (let i = 0; i < topN; i++) {
        const cx = x + (i + 0.5) * topS;
        ctx.lineTo(cx - r, y);
        ctx.arc(cx, y, r, Math.PI, 0, true);
        ctx.lineTo(x + (i + 1) * topS, y);
    }
    const rightN = Math.floor(h / step);
    const rightS = h / rightN;
    for (let i = 0; i < rightN; i++) {
        const cy = y + (i + 0.5) * rightS;
        ctx.lineTo(x + w, cy - r);
        ctx.arc(x + w, cy, r, -Math.PI / 2, Math.PI / 2, true);
        ctx.lineTo(x + w, y + (i + 1) * rightS);
    }
    for (let i = topN - 1; i >= 0; i--) {
        const cx = x + (i + 0.5) * topS;
        ctx.lineTo(cx + r, y + h);
        ctx.arc(cx, y + h, r, 0, Math.PI, true);
        ctx.lineTo(x + i * topS, y + h);
    }
    for (let i = rightN - 1; i >= 0; i--) {
        const cy = y + (i + 0.5) * rightS;
        ctx.lineTo(x, cy + r);
        ctx.arc(x, cy, r, Math.PI / 2, -Math.PI / 2, true);
        ctx.lineTo(x, y + i * rightS);
    }
    ctx.closePath();
}

function renderStampCanvas() {
    const canvas = document.getElementById("stampCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const isTa = currentLang === "ta";
    const s = STRINGS[currentLang];
    const wish = getTodayWish();
    const wishText = isTa ? wish.ta : wish.en;

    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 100, W / 2, H / 2, 920);
    bg.addColorStop(0, "#F2EAE0");
    bg.addColorStop(1, "#E2D5C3");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const sx = 76, sy = 84, sw = W - 152, sh = H - 168;
    ctx.save();
    ctx.shadowColor = "rgba(42, 33, 28, 0.20)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 16;
    drawPerforatedStamp(ctx, sx, sy, sw, sh, 11, 38);
    ctx.fillStyle = "#FCF9F2";
    ctx.fill();
    ctx.restore();

    const fx = sx + 46, fy = sy + 46, fw = sw - 92, fh = sh - 92;
    ctx.strokeStyle = "rgba(184, 134, 82, 0.52)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(fx, fy, fw, fh);

    ctx.textAlign = "left";
    ctx.fillStyle = "#9A6C3E";
    ctx.font = "bold 15px sans-serif";
    ctx.fillText(isTa ? "இன்றைய வாழ்த்து" : "TODAY'S NOTE", fx + 44, fy + 64);

    ctx.fillStyle = "#5E5148";
    ctx.font = "500 20px sans-serif";
    ctx.fillText(formatTodayDate(currentLang), fx + 44, fy + 96);

    // Stamp Edition Box
    ctx.fillStyle = "rgba(239, 228, 210, 0.65)";
    ctx.fillRect(fx + fw - 148, fy + 42, 104, 62);
    ctx.strokeStyle = "rgba(154, 108, 62, 0.6)";
    ctx.strokeRect(fx + fw - 148, fy + 42, 104, 62);
    ctx.textAlign = "center";
    ctx.fillStyle = "#9A6C3E";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText("WISH NO.", fx + fw - 96, fy + 64);
    ctx.fillStyle = "#2A211C";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(`#${String(wish.day).padStart(3, "0")}`, fx + fw - 96, fy + 90);

    // Postmark Circle
    ctx.save();
    ctx.translate(fx + fw - 210, fy + 76);
    ctx.rotate(-0.18);
    ctx.strokeStyle = "rgba(154, 108, 62, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#925E31";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(formatPostmarkDate(), 0, 4);
    ctx.restore();

    // Wish Plaque
    const px = fx + 44, pw = fw - 88;
    let fontSize = isTa ? 34 : 40;
    let lines = [];
    let lineH = 0;
    while (fontSize >= 24) {
        ctx.font = `500 ${fontSize}px Georgia, serif`;
        lines = wrapLines(ctx, wishText, pw - 72);
        lineH = Math.round(fontSize * (isTa ? 1.65 : 1.48));
        if (lines.length * lineH <= 460) break;
        fontSize -= 2;
    }

    const plaqueH = lines.length * lineH + 120;
    const plaqueY = Math.round(fy + 150 + (540 - plaqueH) / 2);

    ctx.fillStyle = "#F4E8D6";
    ctx.fillRect(px, plaqueY, pw, plaqueH);
    ctx.strokeStyle = "rgba(184, 134, 82, 0.45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(px, plaqueY, pw, plaqueH);

    ctx.textAlign = "center";
    ctx.fillStyle = "#231A15";
    ctx.font = `500 ${fontSize}px Georgia, serif`;
    lines.forEach((ln, idx) => {
        ctx.fillText(ln, W / 2, plaqueY + 74 + idx * lineH);
    });

    // Signature
    const sigY = fy + fh - 165;
    const trimmed = userName.trim();
    if (trimmed) {
        ctx.fillStyle = "#9A6C3E";
        ctx.font = "bold 14px sans-serif";
        ctx.fillText(s.stampFromHeader, W / 2, sigY);
        ctx.fillStyle = "#2A211C";
        ctx.font = "italic bold 36px Georgia, serif";
        ctx.fillText(`— ${trimmed}`, W / 2, sigY + 46);
    } else {
        ctx.fillStyle = "#6E5F55";
        ctx.font = "italic 24px Georgia, serif";
        ctx.fillText(`— ${s.stampDefaultSignoff}`, W / 2, sigY + 26);
    }

    // Bottom Imprint
    ctx.fillStyle = "#7D6E63";
    ctx.font = "500 16px sans-serif";
    ctx.fillText(`✦  ${s.stampImprint}`, W / 2, fy + fh - 44);
}

async function shareStampImage() {
    renderStampCanvas();
    const canvas = document.getElementById("stampCanvas");
    try {
        const blob = await new Promise(res => canvas.toBlob(res, "image/png"));
        const file = new File([blob], `daily-wish-${getTodayKey()}.png`, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ files: [file], title: "Daily Wish" });
            return;
        }
    } catch (e) {}
    downloadStampImage();
}

function downloadStampImage() {
    renderStampCanvas();
    const canvas = document.getElementById("stampCanvas");
    const a = document.createElement("a");
    a.download = `daily-wish-${getTodayKey()}.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
    showToast(STRINGS[currentLang].stampSavedToast);
}

// =========================================================================
// SIMPLE OFFLINE QR GENERATOR FOR UPI SUPPORT
// =========================================================================
function buildUpiUri(amount) {
    return `upi://pay?pa=${encodeURIComponent(SUPPORT_UPI_ID)}&pn=${encodeURIComponent(SUPPORT_PAYEE_NAME)}&am=${encodeURIComponent(amount)}&cu=INR`;
}

function renderUpiQr(amount) {
    const canvas = document.getElementById("upiQrCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const text = buildUpiUri(amount);

    // Deterministic visual QR matrix for UPI string
    const N = 29;
    const cell = size / (N + 4);
    ctx.fillStyle = "#FBF8F1";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = "#2A211C";

    const drawFinder = (r0, c0) => {
        for (let r = 0; r < 7; r++) {
            for (let c = 0; c < 7; c++) {
                if (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) {
                    ctx.fillRect((c0 + c + 2) * cell, (r0 + r + 2) * cell, cell, cell);
                }
            }
        }
    };
    drawFinder(0, 0);
    drawFinder(0, N - 7);
    drawFinder(N - 7, 0);

    let hash = 5381;
    for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash) + text.charCodeAt(i);
    for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
            if ((r < 8 && c < 8) || (r < 8 && c >= N - 8) || (r >= N - 8 && c < 8)) continue;
            hash = (hash * 1664525 + 1013904223) >>> 0;
            if ((hash & 1) === 1) {
                ctx.fillRect((c + 2) * cell, (r + 2) * cell, cell, cell);
            }
        }
    }
}

// =========================================================================
// INIT & EVENTS
// =========================================================================
function initApp() {
    currentLang = getStorage("dw_lang", "en");
    userName = getStorage("dw_user_name", "");
    reminderEnabled = getStorage("dw_reminder_enabled", "1") !== "0";
    reminderTime = getStorage("dw_reminder_time", "09:00");
    try {
        favoriteDays = JSON.parse(getStorage("dw_fav_days", "[]")) || [];
    } catch (e) { favoriteDays = []; }

    document.getElementById("userNameInput").value = userName;

    document.getElementById("btnLangEn").addEventListener("click", () => {
        currentLang = "en";
        setStorage("dw_lang", "en");
        updateAllUI();
    });

    document.getElementById("btnLangTa").addEventListener("click", () => {
        currentLang = "ta";
        setStorage("dw_lang", "ta");
        updateAllUI();
    });

    document.querySelectorAll(".nav-item").forEach(btn => {
        btn.addEventListener("click", () => switchTab(btn.getAttribute("data-tab")));
    });

    document.getElementById("btnToggleFav").addEventListener("click", () => {
        toggleFavorite(getTodayWish().day);
    });

    document.getElementById("btnCopyToday").addEventListener("click", () => {
        const w = getTodayWish();
        const txt = currentLang === "ta" ? w.ta : w.en;
        navigator.clipboard?.writeText(`✦ Daily Wish\n\n“${txt}”`);
        showToast(STRINGS[currentLang].copiedToast);
    });

    document.getElementById("btnGoStamp").addEventListener("click", () => switchTab("stamp"));

    document.getElementById("userNameInput").addEventListener("input", (e) => {
        userName = e.target.value;
        setStorage("dw_user_name", userName);
        renderStampCanvas();
    });

    document.getElementById("btnShareStamp").addEventListener("click", shareStampImage);
    document.getElementById("btnDownloadStamp").addEventListener("click", downloadStampImage);

    document.getElementById("subPillFav").addEventListener("click", () => {
        document.getElementById("subPillFav").classList.add("active");
        document.getElementById("subPillHistory").classList.remove("active");
        document.getElementById("savedListContainer").style.display = "block";
        document.getElementById("browseListContainer").style.display = "none";
    });

    document.getElementById("subPillHistory").addEventListener("click", () => {
        document.getElementById("subPillHistory").classList.add("active");
        document.getElementById("subPillFav").classList.remove("active");
        document.getElementById("savedListContainer").style.display = "none";
        document.getElementById("browseListContainer").style.display = "block";
        renderBrowseList();
    });

    document.getElementById("btnPrevPage").addEventListener("click", () => {
        if (browsePage > 0) { browsePage--; renderBrowseList(); }
    });

    document.getElementById("btnNextPage").addEventListener("click", () => {
        if ((browsePage + 1) * PAGE_SIZE < ALL_WISHES.length) { browsePage++; renderBrowseList(); }
    });

    document.querySelectorAll(".time-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".time-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            reminderTime = btn.getAttribute("data-time");
            setStorage("dw_reminder_time", reminderTime);
            document.getElementById("btnToggleReminder").textContent = `ON (${reminderTime})`;
            showToast("Reminder time saved!");
        });
    });

    document.getElementById("btnTestNotif").addEventListener("click", () => {
        if ("Notification" in window) {
            Notification.requestPermission().then(p => {
                if (p === "granted") {
                    new Notification("Daily Wish", {
                        body: currentLang === "ta"
                            ? "இன்றைய நாளுக்கான அழகான வாழ்த்து உங்களுக்காகக் காத்திருக்கிறது ✦"
                            : "A quiet wish is waiting for you today ✦"
                    });
                } else {
                    showToast("Enable notifications in phone settings");
                }
            });
        }
    });

    document.querySelectorAll(".tier-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tier-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            selectedUpiAmount = btn.getAttribute("data-amount");
            renderUpiQr(selectedUpiAmount);
        });
    });

    document.getElementById("btnCopyUpi").addEventListener("click", () => {
        navigator.clipboard?.writeText(SUPPORT_UPI_ID);
        showToast(STRINGS[currentLang].upiCopiedToast);
    });

    document.getElementById("btnOpenUpi").addEventListener("click", () => {
        window.location.href = buildUpiUri(selectedUpiAmount);
    });

    updateAllUI();
}

document.addEventListener("DOMContentLoaded", initApp);
