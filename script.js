/* ================================================================
   BUMI — Building Maintenance Monitoring Integration
   script.js v2.0
   ================================================================ */

'use strict';

/* ── CONFIG ──────────────────────────────────────────────────── */
const GAS_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

/* ── DUMMY USERS ─────────────────────────────────────────────── */
const USERS = [
  {
    nik: '1111',
    password: 'ipal123',
    nama: 'Saepul',
    role: 'Teknisi IPAL',
    formTarget: 'ipal',
    avatarLetter: 'S',
  },
  {
    nik: '2222',
    password: 'ac123',
    nama: 'Nasikin',
    role: 'Teknisi AC',
    formTarget: 'ac',
    avatarLetter: 'N',
  },
];

/* ── STATE ───────────────────────────────────────────────────── */
let currentUser  = null;
let clockInterval = null;
let sessionStats  = { total: 0, normal: 0, attention: 0, today: 0 };
let activityLog   = [];

/* ── DOM HELPERS ─────────────────────────────────────────────── */
const $ = (id) => document.getElementById(id);
const qs = (sel, ctx = document) => ctx.querySelector(sel);

/* ── THEME ───────────────────────────────────────────────────── */
const html = document.documentElement;

function initTheme() {
  const saved = localStorage.getItem('bumi-theme') || 'light';
  setTheme(saved);
}

function setTheme(theme) {
  html.setAttribute('data-theme', theme);
  localStorage.setItem('bumi-theme', theme);

  // Topbar icons
  const sunIcon  = $('icon-sun');
  const moonIcon = $('icon-moon');
  if (sunIcon && moonIcon) {
    sunIcon.style.display  = theme === 'light' ? 'block' : 'none';
    moonIcon.style.display = theme === 'dark'  ? 'block' : 'none';
  }

  // Login page icons
  const sunLogin  = $('icon-sun-login');
  const moonLogin = $('icon-moon-login');
  if (sunLogin && moonLogin) {
    sunLogin.style.display  = theme === 'light' ? 'block' : 'none';
    moonLogin.style.display = theme === 'dark'  ? 'block' : 'none';
  }
}

$('theme-toggle')?.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

$('theme-toggle-login')?.addEventListener('click', () => {
  const current = html.getAttribute('data-theme');
  setTheme(current === 'dark' ? 'light' : 'dark');
});

/* ── CLOCK & DATE ────────────────────────────────────────────── */
function startClock() {
  if (clockInterval) clearInterval(clockInterval);
  updateClock();
  clockInterval = setInterval(updateClock, 1000);
}

function updateClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');

  const timeEl = $('topbar-time');
  if (timeEl) timeEl.textContent = `${hh}:${mm}:${ss}`;

  const dateEl = $('topbar-date');
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString('id-ID', {
      weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
    });
  }
}

function getNowTimestamp() {
  return new Date().toLocaleString('id-ID', {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    hour12: false,
  }).replace(/\//g, '-');
}

function getTodayDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getCurrentTime() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi,';
  if (h < 15) return 'Selamat siang,';
  if (h < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

/* ── PAGE ROUTER ─────────────────────────────────────────────── */
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(pageId)?.classList.add('active');
}

/* ── SECTION ROUTER ──────────────────────────────────────────── */
function showFormSection(target) {
  document.querySelectorAll('.form-section').forEach(s => s.classList.remove('active-section'));
  $(`section-${target}`)?.classList.add('active-section');

  document.querySelectorAll('.nav-item').forEach(n => {
    n.classList.remove('active');
    if (n.dataset.target === target) n.classList.add('active');
  });
}

function updateTopbarTitle(title, sub) {
  const titleEl = $('topbar-title');
  const subEl   = $('topbar-sub');
  if (titleEl) titleEl.textContent = title;
  if (subEl) subEl.textContent = sub;
}

/* ── LOGIN ───────────────────────────────────────────────────── */
const loginForm = $('login-form');
const loginBtn  = $('login-btn');
const nikInput  = $('nik');
const passInput = $('password');
const togglePassBtn = $('toggle-pass');

togglePassBtn?.addEventListener('click', () => {
  const isPass = passInput.type === 'password';
  passInput.type = isPass ? 'text' : 'password';
  $('eye-open').style.display  = isPass ? 'none'  : 'block';
  $('eye-closed').style.display = isPass ? 'block' : 'none';
});

nikInput?.addEventListener('input', () => {
  $('nik-error').textContent  = '';
  $('login-error').textContent = '';
  nikInput.classList.remove('has-error');
});
passInput?.addEventListener('input', () => {
  $('pass-error').textContent  = '';
  $('login-error').textContent = '';
  passInput.classList.remove('has-error');
});

loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const nik  = nikInput.value.trim();
  const pass = passInput.value;
  let valid  = true;

  if (!nik) {
    $('nik-error').textContent = 'NIK tidak boleh kosong.';
    nikInput.classList.add('has-error');
    valid = false;
  }
  if (!pass) {
    $('pass-error').textContent = 'Password tidak boleh kosong.';
    passInput.classList.add('has-error');
    valid = false;
  }
  if (!valid) return;

  setButtonLoading(loginBtn, true);
  await delay(700);

  const user = USERS.find(u => u.nik === nik && u.password === pass);

  if (!user) {
    setButtonLoading(loginBtn, false);
    $('login-error').textContent = 'NIK atau password salah. Silakan coba lagi.';
    nikInput.classList.add('has-error');
    passInput.classList.add('has-error');
    passInput.value = '';
    return;
  }

  currentUser = user;
  setButtonLoading(loginBtn, false);
  initDashboard(user);
  showPage('page-app');
});

/* ── DASHBOARD INIT ──────────────────────────────────────────── */
function initDashboard(user) {
  // User info
  $('sidebar-avatar').textContent   = user.avatarLetter;
  $('sidebar-name').textContent     = user.nama;
  $('sidebar-role').textContent     = user.role;
  $('topbar-avatar').textContent    = user.avatarLetter;
  $('topbar-name').textContent      = user.nama;
  $('welcome-name').textContent     = `${user.nama} 👋`;
  $('welcome-greeting').textContent = getGreeting();
  $('welcome-desc').innerHTML       = `Anda login sebagai <strong>${user.role}</strong>. Pantau kondisi sistem hari ini.`;

  // Role-based nav access
  const navIpal = $('nav-ipal');
  const navAc   = $('nav-ac');

  if (user.formTarget === 'ipal') {
    navAc.classList.add('disabled');
    $('welcome-badge').innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`;
  } else {
    navIpal.classList.add('disabled');
    $('welcome-badge').innerHTML = `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="10" rx="3"/><path d="M6 21V7M18 21V7M12 21V7"/></svg>`;
  }

  // Show dashboard first
  showFormSection('dashboard');
  updateTopbarTitle('Dashboard', 'Selamat datang kembali');

  // Clock & date
  startClock();

  // Auto-fill timestamps
  setAutoTimestamps();

  // Init AC dropdown
  if (user.formTarget === 'ac') {
    populateACDropdown();
  }

  // Update stats display
  updateStatsDisplay();
}

/* ── NAVIGATION ──────────────────────────────────────────────── */
document.querySelectorAll('.nav-item[data-target]').forEach(item => {
  item.addEventListener('click', (e) => {
    e.preventDefault();
    if (item.classList.contains('disabled')) return;
    const target = item.dataset.target;
    showFormSection(target);

    const titles = {
      dashboard: ['Dashboard', 'Selamat datang kembali'],
      ipal:      ['Monitoring IPAL', 'Form Input Data Real-Time'],
      ac:        ['Maintenance AC', 'Laporan Perbaikan Unit'],
    };
    if (titles[target]) updateTopbarTitle(...titles[target]);

    // Close sidebar on mobile
    closeSidebar();
  });
});

// Quick action buttons
$('qa-ipal')?.addEventListener('click', () => {
  if (currentUser?.formTarget === 'ipal') {
    showFormSection('ipal');
    updateTopbarTitle('Monitoring IPAL', 'Form Input Data Real-Time');
    closeSidebar();
  }
});
$('qa-ac')?.addEventListener('click', () => {
  if (currentUser?.formTarget === 'ac') {
    showFormSection('ac');
    updateTopbarTitle('Maintenance AC', 'Laporan Perbaikan Unit');
    closeSidebar();
  }
});
$('qa-history')?.addEventListener('click', () => {
  showNotification('success', 'Segera Hadir', 'Fitur riwayat akan tersedia pada update berikutnya.');
});

/* ── SIDEBAR MOBILE ──────────────────────────────────────────── */
function closeSidebar() {
  $('sidebar')?.classList.remove('open');
  $('sidebar-overlay')?.classList.remove('visible');
}

$('menu-toggle')?.addEventListener('click', () => {
  $('sidebar')?.classList.toggle('open');
  $('sidebar-overlay')?.classList.toggle('visible');
});
$('sidebar-close')?.addEventListener('click', closeSidebar);
$('sidebar-overlay')?.addEventListener('click', closeSidebar);

/* ── LOGOUT ──────────────────────────────────────────────────── */
$('logout-btn')?.addEventListener('click', () => {
  if (!confirm('Yakin ingin keluar dari sistem?')) return;
  if (clockInterval) clearInterval(clockInterval);
  currentUser = null;
  sessionStats = { total: 0, normal: 0, attention: 0, today: 0 };
  activityLog = [];
  nikInput.value = '';
  passInput.value = '';
  showPage('page-login');
});

/* ── STATS ───────────────────────────────────────────────────── */
function updateStatsDisplay() {
  const el = (id) => $(id);
  if (el('stat-total'))     el('stat-total').textContent     = sessionStats.total;
  if (el('stat-normal'))    el('stat-normal').textContent    = sessionStats.normal;
  if (el('stat-attention')) el('stat-attention').textContent = sessionStats.attention;
  if (el('stat-today'))     el('stat-today').textContent     = sessionStats.today;
}

function addActivity(title, time) {
  activityLog.unshift({ title, time });
  if (activityLog.length > 8) activityLog.pop();
  renderActivity();
}

function renderActivity() {
  const list = $('activity-list');
  if (!list) return;
  if (activityLog.length === 0) {
    list.innerHTML = `<div class="activity-empty">
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/></svg>
      <p>Belum ada aktivitas</p>
      <span>Data akan muncul setelah input pertama</span>
    </div>`;
    return;
  }
  list.innerHTML = activityLog.map(a => `
    <div class="activity-item">
      <div class="activity-dot"></div>
      <div class="activity-content">
        <div class="activity-title">${a.title}</div>
        <div class="activity-time">${a.time}</div>
      </div>
    </div>
  `).join('');
}

/* ── AUTO TIMESTAMPS ─────────────────────────────────────────── */
function setAutoTimestamps() {
  const today = getTodayDate();
  const time  = getCurrentTime();
  const ts    = getNowTimestamp();

  const fields = [
    ['ipal-tanggal', today],
    ['ipal-waktu', time],
    ['ipal-timestamp', ts],
    ['ac-tanggal', today],
    ['ac-waktu', time],
    ['ac-timestamp', ts],
  ];
  fields.forEach(([id, val]) => {
    const el = $(id);
    if (el && !el.value) el.value = val;
    if (el && el.readOnly) el.value = val;
  });
}

/* ── AC DROPDOWN ─────────────────────────────────────────────── */
function populateACDropdown() {
  const sel = $('ac-unit');
  if (!sel) return;
  while (sel.options.length > 1) sel.remove(1);

  const units = [
    'AC-01 / Ruang Server Lantai 1',
    'AC-02 / Ruang Meeting A',
    'AC-03 / Ruang Meeting B',
    'AC-04 / Kantor Direktur',
    'AC-05 / Ruang HR',
    'AC-06 / Ruang Produksi A',
    'AC-07 / Ruang Produksi B',
    'AC-08 / Lobi Utama',
    'AC-09 / Kantin',
    'AC-10 / Gudang Bahan Baku',
  ];
  units.forEach(u => {
    const opt = document.createElement('option');
    opt.value = u; opt.textContent = u;
    sel.appendChild(opt);
  });
}

/* ── UPLOAD PREVIEWS ─────────────────────────────────────────── */
function initUpload(inputId, previewId, imgId, removeId, areaId) {
  const input   = $(inputId);
  const preview = $(previewId);
  const img     = $(imgId);
  const remove  = $(removeId);
  const area    = $(areaId);
  if (!input) return;

  const placeholder = area?.querySelector('.upload-placeholder');

  input.addEventListener('change', () => {
    const file = input.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showNotification('error', 'File Terlalu Besar', 'Ukuran file maksimal 5MB.');
      input.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    img.src = url;
    if (placeholder) placeholder.style.display = 'none';
    preview.style.display = 'flex';
  });

  remove?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    input.value = '';
    img.src = '';
    preview.style.display = 'none';
    if (placeholder) placeholder.style.display = 'flex';
  });
}

/* ── VALIDATION ──────────────────────────────────────────────── */
function validateField(el, errId, msg) {
  if (!el || !el.value.trim()) {
    showFieldError(errId, msg);
    el?.classList.add('has-error');
    return false;
  }
  clearFieldError(errId);
  el.classList.remove('has-error');
  return true;
}

function validateSelect(el, errId, msg) {
  if (!el || !el.value) {
    showFieldError(errId, msg);
    el?.classList.add('has-error');
    return false;
  }
  clearFieldError(errId);
  el.classList.remove('has-error');
  return true;
}

function validateFile(el, errId, msg) {
  if (!el || !el.files || !el.files[0]) {
    showFieldError(errId, msg);
    return false;
  }
  clearFieldError(errId);
  return true;
}

function validateRadio(name, errId, msg) {
  const checked = document.querySelector(`input[name="${name}"]:checked`);
  if (!checked) {
    showFieldError(errId, msg);
    return false;
  }
  clearFieldError(errId);
  return true;
}

function showFieldError(id, msg) {
  const el = $(id);
  if (el) el.textContent = msg;
}

function clearFieldError(id) {
  const el = $(id);
  if (el) el.textContent = '';
}

function scrollToFirstError() {
  const first = document.querySelector('.has-error, .field-error:not(:empty)');
  first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function clearAllErrors(formId) {
  const form = $(formId);
  form?.querySelectorAll('.field-error').forEach(e => e.textContent = '');
  form?.querySelectorAll('.has-error').forEach(e => e.classList.remove('has-error'));
}

/* ── IPAL FORM SUBMIT ────────────────────────────────────────── */
$('form-ipal')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  let ok = true;

  ok &= validateField($('ipal-tanggal'),    'err-ipal-tanggal',    'Tanggal wajib diisi.');
  ok &= validateField($('ipal-waktu'),      'err-ipal-waktu',      'Waktu wajib diisi.');
  ok &= validateField($('ipal-inlet-flow'), 'err-ipal-inlet-flow', 'Nilai flowmeter inlet wajib diisi.');
  ok &= validateField($('ipal-inlet-debit'),'err-ipal-inlet-debit','Debit inlet wajib diisi.');
  ok &= validateField($('ipal-outlet-flow'),'err-ipal-outlet-flow','Nilai flowmeter outlet wajib diisi.');
  ok &= validateField($('ipal-outlet-debit'),'err-ipal-outlet-debit','Debit outlet wajib diisi.');
  ok &= validateField($('ipal-ras-flow'),   'err-ipal-ras-flow',   'Nilai flowmeter RAS wajib diisi.');
  ok &= validateField($('ipal-ras-debit'),  'err-ipal-ras-debit',  'Debit RAS wajib diisi.');
  ok &= validateField($('ipal-rec-flow'),   'err-ipal-rec-flow',   'Nilai flowmeter recycle wajib diisi.');
  ok &= validateField($('ipal-rec-debit'),  'err-ipal-rec-debit',  'Debit recycle wajib diisi.');
  ok &= validateField($('ipal-eq2-ph'),     'err-ipal-eq2-ph',     'pH Ekualisasi 2 wajib diisi.');
  ok &= validateField($('ipal-eq2-suhu'),   'err-ipal-eq2-suhu',   'Suhu Ekualisasi 2 wajib diisi.');
  ok &= validateField($('ipal-aer1-ph'),    'err-ipal-aer1-ph',    'pH Aerasi 1 wajib diisi.');
  ok &= validateField($('ipal-aer1-suhu'),  'err-ipal-aer1-suhu',  'Suhu Aerasi 1 wajib diisi.');
  ok &= validateField($('ipal-aer2-ph'),    'err-ipal-aer2-ph',    'pH Aerasi 2 wajib diisi.');
  ok &= validateField($('ipal-aer2-suhu'),  'err-ipal-aer2-suhu',  'Suhu Aerasi 2 wajib diisi.');
  ok &= validateFile($('ipal-foto-svi'),    'err-ipal-foto-svi',   'Foto SVI 30 wajib diunggah.');

  if (!ok) { scrollToFirstError(); return; }

  const submitBtn = $('ipal-submit-btn');
  setButtonLoading(submitBtn, true);

  const sviFile = $('ipal-foto-svi').files[0];
  const sviB64  = await fileToBase64(sviFile);

  const payload = {
    formType: 'IPAL',
    namaTeknisi:   currentUser.nama,
    nikTeknisi:    currentUser.nik,
    tanggal:       $('ipal-tanggal').value,
    waktu:         $('ipal-waktu').value,
    timestamp:     getNowTimestamp(),
    inletFlow:     $('ipal-inlet-flow').value,
    inletDebit:    $('ipal-inlet-debit').value,
    outletFlow:    $('ipal-outlet-flow').value,
    outletDebit:   $('ipal-outlet-debit').value,
    rasFlow:       $('ipal-ras-flow').value,
    rasDebit:      $('ipal-ras-debit').value,
    recycleFlow:   $('ipal-rec-flow').value,
    recycleDebit:  $('ipal-rec-debit').value,
    eq2Ph:         $('ipal-eq2-ph').value,
    eq2Suhu:       $('ipal-eq2-suhu').value,
    aer1Ph:        $('ipal-aer1-ph').value,
    aer1Suhu:      $('ipal-aer1-suhu').value,
    aer2Ph:        $('ipal-aer2-ph').value,
    aer2Suhu:      $('ipal-aer2-suhu').value,
    fotoSvi:       sviB64 || '',
    namaFotoSvi:   sviFile ? sviFile.name : '',
  };

  try {
    await submitToGAS(payload);
    setButtonLoading(submitBtn, false);
    showNotification('success', 'Data Berhasil Dikirim!', 'Data monitoring IPAL telah masuk ke Google Spreadsheet.');

    // Update stats & activity
    sessionStats.total++;
    sessionStats.normal++;
    sessionStats.today++;
    updateStatsDisplay();
    addActivity(`Monitoring IPAL — ${currentUser.nama}`, new Date().toLocaleTimeString('id-ID'));

    $('form-ipal').reset();
    setAutoTimestamps();

    const preview  = $('ipal-svi-preview');
    const ph = document.querySelector('#ipal-svi-upload-area .upload-placeholder');
    if (preview) preview.style.display = 'none';
    if (ph) ph.style.display = 'flex';

    scrollToTop();
  } catch (err) {
    setButtonLoading(submitBtn, false);
    showNotification('error', 'Gagal Mengirim Data', err.message || 'Periksa koneksi internet atau konfigurasi Google Apps Script.');
  }
});

/* ── AC FORM SUBMIT ──────────────────────────────────────────── */
$('form-ac')?.addEventListener('submit', async (e) => {
  e.preventDefault();
  let ok = true;

  ok &= validateField($('ac-tanggal'),     'err-ac-tanggal',     'Tanggal wajib diisi.');
  ok &= validateField($('ac-waktu'),       'err-ac-waktu',       'Waktu wajib diisi.');
  ok &= validateSelect($('ac-unit'),       'err-ac-unit',        'Pilih unit AC.');
  ok &= validateSelect($('ac-gangguan'),   'err-ac-gangguan',    'Pilih jenis gangguan.');
  ok &= validateField($('ac-waktu-rusak'), 'err-ac-waktu-rusak', 'Waktu mulai kerusakan wajib diisi.');
  ok &= validateFile($('ac-foto-rusak'),   'err-ac-foto-rusak',  'Foto kerusakan wajib diunggah.');
  ok &= validateField($('ac-deskripsi-rusak'), 'err-ac-deskripsi-rusak', 'Deskripsi kerusakan wajib diisi.');
  ok &= validateSelect($('ac-tindakan'),   'err-ac-tindakan',    'Pilih tindakan perbaikan.');
  ok &= validateField($('ac-deskripsi-perbaikan'), 'err-ac-deskripsi-perbaikan', 'Deskripsi perbaikan wajib diisi.');
  ok &= validateFile($('ac-foto-fix'),     'err-ac-foto-fix',    'Foto setelah perbaikan wajib diunggah.');
  ok &= validateRadio('ac-kambuh', 'err-ac-kambuh', 'Pilih apakah gangguan kembali terjadi.');

  if (!ok) { scrollToFirstError(); return; }

  const submitBtn = $('ac-submit-btn');
  setButtonLoading(submitBtn, true);

  const fotoRusakFile = $('ac-foto-rusak').files[0];
  const fotoFixFile   = $('ac-foto-fix').files[0];
  const [fotoRusakB64, fotoFixB64] = await Promise.all([
    fileToBase64(fotoRusakFile),
    fileToBase64(fotoFixFile),
  ]);

  const kambuhVal = document.querySelector('input[name="ac-kambuh"]:checked')?.value || '';

  const payload = {
    formType: 'AC',
    namaTeknisi:        currentUser.nama,
    nikTeknisi:         currentUser.nik,
    tanggal:            $('ac-tanggal').value,
    waktu:              $('ac-waktu').value,
    timestamp:          getNowTimestamp(),
    unitAC:             $('ac-unit').value,
    jenisGangguan:      $('ac-gangguan').value,
    waktuMulaiRusak:    $('ac-waktu-rusak').value,
    fotoRusak:          fotoRusakB64 || '',
    namaFotoRusak:      fotoRusakFile ? fotoRusakFile.name : '',
    deskripsiRusak:     $('ac-deskripsi-rusak').value,
    tindakanPerbaikan:  $('ac-tindakan').value,
    deskripsiPerbaikan: $('ac-deskripsi-perbaikan').value,
    fotoFix:            fotoFixB64 || '',
    namaFotoFix:        fotoFixFile ? fotoFixFile.name : '',
    gangguanKambuh:     kambuhVal,
  };

  try {
    await submitToGAS(payload);
    setButtonLoading(submitBtn, false);
    showNotification('success', 'Laporan Berhasil Dikirim!', 'Laporan Maintenance AC telah tersimpan ke Google Spreadsheet.');

    sessionStats.total++;
    if (kambuhVal === 'Tidak') sessionStats.normal++;
    else sessionStats.attention++;
    sessionStats.today++;
    updateStatsDisplay();
    addActivity(`Maintenance AC — ${$('ac-unit').value.split('/')[0].trim()}`, new Date().toLocaleTimeString('id-ID'));

    $('form-ac').reset();
    populateACDropdown();
    setAutoTimestamps();

    ['ac-rusak', 'ac-fix'].forEach(prefix => {
      const preview = $(`${prefix}-preview`);
      const ph = document.querySelector(`#${prefix}-upload-area .upload-placeholder`);
      if (preview) preview.style.display = 'none';
      if (ph) ph.style.display = 'flex';
    });
    scrollToTop();
  } catch (err) {
    setButtonLoading(submitBtn, false);
    showNotification('error', 'Gagal Mengirim Laporan', err.message || 'Periksa koneksi internet atau konfigurasi Google Apps Script.');
  }
});

/* ── RESET BUTTONS ───────────────────────────────────────────── */
$('ipal-reset-btn')?.addEventListener('click', () => {
  if (!confirm('Reset semua data form IPAL?')) return;
  $('form-ipal').reset();
  setAutoTimestamps();
  clearAllErrors('form-ipal');
  const preview = $('ipal-svi-preview');
  const ph = document.querySelector('#ipal-svi-upload-area .upload-placeholder');
  if (preview) preview.style.display = 'none';
  if (ph) ph.style.display = 'flex';
});

$('ac-reset-btn')?.addEventListener('click', () => {
  if (!confirm('Reset semua data form Maintenance AC?')) return;
  $('form-ac').reset();
  populateACDropdown();
  setAutoTimestamps();
  clearAllErrors('form-ac');
  ['ac-rusak', 'ac-fix'].forEach(prefix => {
    const preview = $(`${prefix}-preview`);
    const ph = document.querySelector(`#${prefix}-upload-area .upload-placeholder`);
    if (preview) preview.style.display = 'none';
    if (ph) ph.style.display = 'flex';
  });
});

/* ── GAS SUBMIT ──────────────────────────────────────────────── */
async function submitToGAS(payload) {
  if (!GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID')) {
    console.log('[DEMO MODE] Data yang akan dikirim:', payload);
    await delay(1200);
    return { status: 'ok' };
  }

  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return { status: 'ok' };
}

/* ── NOTIFICATION ────────────────────────────────────────────── */
let notifTimeout = null;

function showNotification(type, title, desc) {
  const notif       = $('notification');
  const iconSuccess = $('notif-icon-success');
  const iconError   = $('notif-icon-error');

  $('notif-title').textContent = title;
  $('notif-desc').textContent  = desc;

  if (type === 'success') {
    notif.classList.remove('error');
    iconSuccess.style.display = 'block';
    iconError.style.display   = 'none';
  } else {
    notif.classList.add('error');
    iconSuccess.style.display = 'none';
    iconError.style.display   = 'block';
  }

  notif.classList.add('show');
  if (notifTimeout) clearTimeout(notifTimeout);
  notifTimeout = setTimeout(() => hideNotification(), 5000);
}

function hideNotification() {
  $('notification')?.classList.remove('show');
}

$('notif-close')?.addEventListener('click', hideNotification);

/* ── UTILITY ─────────────────────────────────────────────────── */
function delay(ms) { return new Promise(r => setTimeout(r, ms)); }

function setButtonLoading(btn, loading) {
  if (!btn) return;
  const text   = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');
  btn.disabled = loading;
  if (text)   text.style.display   = loading ? 'none'        : 'inline';
  if (loader) loader.style.display = loading ? 'inline-flex' : 'none';
}

function scrollToTop() {
  $('main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function fileToBase64(file) {
  if (!file) return '';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload  = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Gagal membaca file.'));
    reader.readAsDataURL(file);
  });
}

/* ── INIT ────────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  showPage('page-login');

  // Init upload handlers
  initUpload('ipal-foto-svi',  'ipal-svi-preview',  'ipal-svi-img',  'ipal-svi-remove',  'ipal-svi-upload-area');
  initUpload('ac-foto-rusak',  'ac-rusak-preview',  'ac-rusak-img',  'ac-rusak-remove',  'ac-rusak-upload-area');
  initUpload('ac-foto-fix',    'ac-fix-preview',    'ac-fix-img',    'ac-fix-remove',    'ac-fix-upload-area');

  console.log('%cBUMI v2.0 — Building Maintenance Monitoring Integration', 'color:#3B82F6;font-weight:800;font-size:14px;');
  console.log('%cDemo mode aktif. Ganti GAS_URL di script.js untuk koneksi ke Google Spreadsheet.', 'color:#64748B;font-size:11px;');
});
