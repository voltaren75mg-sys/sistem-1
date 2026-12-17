/* ==========================================================================
   SISTEM JADUAL TUGAS JURURAWAT — HOSPITAL BALING
   Mengurus Jadual 1hb–15hb, Kolum Penggiliran Oncall & Kod Warna Tugas
   ========================================================================== */
(function () {
  'use strict';

  const STORAGE_KEY = 'hb_nurse_roster_v1';
  const DAY_SHORT = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
  const MONTH_NAMES = [
    'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
    'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember'
  ];

  const CODE_META = {
    'OC-P': { label: 'Oncall Pagi', short: 'OC-P', colorClass: 'code-oc-p', hours: 0, isOncall: true },
    'OC':   { label: 'Oncall', short: 'OC', colorClass: 'code-oc', hours: 0, isOncall: true },
    'OC-M': { label: 'Oncall Malam', short: 'OC-M', colorClass: 'code-oc-m', hours: 0, isOncall: true },
    'M':    { label: 'Malam (2 Hari)', short: 'M', colorClass: 'code-m', hours: 10, isOncall: false },
    'P':    { label: 'Pagi', short: 'P', colorClass: 'code-p', hours: 7, isOncall: false },
    'PT':   { label: 'Petang', short: 'PT', colorClass: 'code-pt', hours: 7, isOncall: false },
    'OFF':  { label: 'Rehat / LM', short: 'OFF', colorClass: 'code-off', hours: 0, isOncall: false },
    'CT':   { label: 'Cuti / MC', short: 'CT', colorClass: 'code-ct', hours: 0, isOncall: false }
  };

  /* -------------------- DATA ASAS STAF HOSPITAL BALING -------------------- */
  function createDefaultStaff() {
    return [
      { id: 'stf-1',  code: 'HB-J001', name: 'KJ Norazlina binti Ahmad',       grade: 'Ketua Jururawat U32',       phone: '019-4128801', status: 'aktif', oncallEligible: true },
      { id: 'stf-2',  code: 'HB-J002', name: 'SN Siti Rahmah binti Yusof',     grade: 'Jururawat Terlatih U32 (KUP)', phone: '013-4891120', status: 'aktif', oncallEligible: true },
      { id: 'stf-3',  code: 'HB-J003', name: 'SN Nurul Huda binti Zulkifli',   grade: 'Jururawat Terlatih U29',    phone: '012-5539014', status: 'aktif', oncallEligible: true },
      { id: 'stf-4',  code: 'HB-J004', name: 'SN Farah Nadia binti Ismail',    grade: 'Jururawat Terlatih U29',    phone: '019-5104432', status: 'aktif', oncallEligible: true },
      { id: 'stf-5',  code: 'HB-J005', name: 'SN Aini Sofea binti Razak',      grade: 'Jururawat Terlatih U29',    phone: '017-4208819', status: 'aktif', oncallEligible: true },
      { id: 'stf-6',  code: 'HB-J006', name: 'SN Wan Azilah binti Wan Hassan', grade: 'Jururawat Terlatih U29',    phone: '013-5027741', status: 'aktif', oncallEligible: true },
      { id: 'stf-7',  code: 'HB-J007', name: 'SN Intan Syafiqah binti Omar',   grade: 'Jururawat Terlatih U29',    phone: '011-2409812', status: 'aktif', oncallEligible: true },
      { id: 'stf-8',  code: 'HB-J008', name: 'SN Noraini binti Che Mat',       grade: 'Jururawat Terlatih U29',    phone: '019-4732109', status: 'aktif', oncallEligible: true },
      { id: 'stf-9',  code: 'HB-J009', name: 'SN Haslinda binti Bakar',        grade: 'Jururawat Terlatih U29',    phone: '012-4983321', status: 'aktif', oncallEligible: true },
      { id: 'stf-10', code: 'HB-J010', name: 'SN Rozita binti Abdullah',       grade: 'Jururawat Terlatih U29',    phone: '014-3126654', status: 'aktif', oncallEligible: true },
      { id: 'stf-11', code: 'HB-J011', name: 'SN Syahirah binti Mohd Noor',    grade: 'Jururawat Terlatih U29',    phone: '017-5881204', status: 'aktif', oncallEligible: true },
      { id: 'stf-12', code: 'HB-J012', name: 'SN Maisarah binti Khalid',       grade: 'Jururawat Terlatih U29',    phone: '016-4095518', status: 'aktif', oncallEligible: true },
      { id: 'stf-13', code: 'HB-J013', name: 'JM Rohaya binti Saad',           grade: 'Jururawat Masyarakat U24',  phone: '019-4457710', status: 'aktif', oncallEligible: true },
      { id: 'stf-14', code: 'HB-J014', name: 'JM Zaiton binti Hamid',          grade: 'Jururawat Masyarakat U19',  phone: '013-4779033', status: 'aktif', oncallEligible: true },
      { id: 'stf-15', code: 'HB-J015', name: 'JM Fadzilah binti Ramli',        grade: 'Jururawat Masyarakat U19',  phone: '012-4661189', status: 'aktif', oncallEligible: true },
      { id: 'stf-16', code: 'HB-J016', name: 'JM Nur Hidayah binti Talib',     grade: 'Jururawat Masyarakat U19',  phone: '018-4027765', status: 'aktif', oncallEligible: true },
      { id: 'stf-17', code: 'HB-J017', name: 'SN Amirah binti Sulaiman',       grade: 'Jururawat Terlatih U29',    phone: '019-3318842', status: 'aktif', oncallEligible: true },
      { id: 'stf-18', code: 'HB-J018', name: 'JM Norhafizah binti Mansor',     grade: 'Jururawat Masyarakat U19',  phone: '013-5902217', status: 'aktif', oncallEligible: true }
    ];
  }

  function createDefaultSettings() {
    return {
      ward: 'Wad 4A — Perubatan Lelaki',
      month: getCurrentYearMonth(),
      cycle: '1-15',
      quotaMorning: 4,
      quotaAfternoon: 4,
      quotaNight: 3,
      nightBlockDays: 2,
      weekendMode: 'kedah',
      oncallMode: 'dedicated',
      timeP: '07:00 – 14:00 (7 jam)',
      timePT: '14:00 – 21:00 (7 jam)',
      timeM: '21:00 – 07:00 (10 jam)',
      timeOC: 'Siap Sedia Atas Panggilan',
      preparedBy: 'KJ Norazlina binti Ahmad (U32)',
      approvedBy: 'PJ Hjh. Salmiah binti Hassan (U36)'
    };
  }

  function getCurrentYearMonth() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}`;
  }

  /* -------------------- PENGURUSAN KEADAAN (STATE) -------------------- */
  let state = null;
  let activeTool = 'OC-P';
  let isPainting = false;
  let undoStack = [];
  let editingCellContext = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.staff) && parsed.settings && parsed.assignments) {
          return { state: parsed, needsSeed: false };
        }
      }
    } catch (err) {
      console.warn('Gagal membaca localStorage, guna templat asal:', err);
    }

    const fresh = {
      settings: createDefaultSettings(),
      staff: createDefaultStaff(),
      assignments: {} // Struktur: { "YYYY-MM": { staffId: { dayNum: { code, oncallTag, note, locked } } } }
    };
    return { state: fresh, needsSeed: true };
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const el = document.getElementById('saveStatus');
      if (el) {
        el.innerHTML = '<span class="status-dot"></span><span>Disimpan automatik</span>';
      }
    } catch (err) {
      console.error('Gagal menyimpan data:', err);
    }
  }

  function pushUndo() {
    undoStack.push(JSON.stringify(state.assignments));
    if (undoStack.length > 25) undoStack.shift();
    updateUndoButton();
  }

  function updateUndoButton() {
    const btn = document.getElementById('btnUndo');
    if (btn) btn.disabled = undoStack.length === 0;
  }

  /* -------------------- PEMBANTU TARIKH & PERIOD -------------------- */
  function getDaysInPeriod() {
    const [yearStr, monthStr] = state.settings.month.split('-');
    const year = parseInt(yearStr, 10);
    const monthIndex = parseInt(monthStr, 10) - 1;
    const totalDays = new Date(year, monthIndex + 1, 0).getDate();

    const startDay = state.settings.cycle === '1-15' ? 1 : 16;
    const endDay = state.settings.cycle === '1-15' ? Math.min(15, totalDays) : totalDays;

    const days = [];
    for (let d = startDay; d <= endDay; d++) {
      const dateObj = new Date(year, monthIndex, d);
      const dow = dateObj.getDay(); // 0=Ahd .. 6=Sab
      const isWeekend = state.settings.weekendMode === 'kedah'
        ? (dow === 5 || dow === 6)
        : (dow === 0 || dow === 6);
      days.push({
        day: d,
        label: `${d}hb`,
        dow,
        dayName: DAY_SHORT[dow],
        isWeekend
      });
    }
    return days;
  }

  function getPeriodLabel() {
    const [yearStr, monthStr] = state.settings.month.split('-');
    const monthIdx = parseInt(monthStr, 10) - 1;
    const days = getDaysInPeriod();
    const first = days[0]?.day || 1;
    const last = days[days.length - 1]?.day || 15;
    return `${first}hb – ${last}hb ${MONTH_NAMES[monthIdx] || ''} ${yearStr}`;
  }

  function getCycleShortLabel() {
    const days = getDaysInPeriod();
    const first = days[0]?.day || 1;
    const last = days[days.length - 1]?.day || 15;
    return `${first}hb – ${last}hb`;
  }

  function getMonthBucket() {
    const m = state.settings.month;
    if (!state.assignments[m]) state.assignments[m] = {};
    return state.assignments[m];
  }

  function getCell(staffId, day) {
    const bucket = getMonthBucket();
    const row = bucket[staffId];
    if (!row || !row[day]) return { code: '', oncallTag: '', note: '', locked: false };
    return row[day];
  }

  function setCell(staffId, day, patch) {
    const bucket = getMonthBucket();
    if (!bucket[staffId]) bucket[staffId] = {};
    const prev = bucket[staffId][day] || { code: '', oncallTag: '', note: '', locked: false };
    const next = { ...prev, ...patch };
    if (!next.code && !next.oncallTag && !next.note && !next.locked) {
      delete bucket[staffId][day];
    } else {
      bucket[staffId][day] = next;
    }
  }

  /* -------------------- PENJANAAN JADUAL PINTAR -------------------- */
  function autoGeneratePeriod(recordUndo = true) {
    if (recordUndo) pushUndo();

    const days = getDaysInPeriod();
    const activeStaff = state.staff.filter(s => s.status === 'aktif');
    if (activeStaff.length === 0) {
      showToast('Tiada jururawat aktif untuk dijadualkan.');
      return;
    }

    const qM = Math.max(1, Number(state.settings.quotaMorning) || 4);
    const qPT = Math.max(1, Number(state.settings.quotaAfternoon) || 4);
    const qN = Math.max(1, Number(state.settings.quotaNight) || 3);
    const blockLen = Math.max(1, Number(state.settings.nightBlockDays) || 2);
    const oncallMode = state.settings.oncallMode || 'dedicated';

    const dayNums = days.map(d => d.day);

    // Kosongkan sel yang tidak dikunci dalam tempoh aktif
    for (const s of state.staff) {
      for (const d of dayNums) {
        const cur = getCell(s.id, d);
        if (!cur.locked) {
          setCell(s.id, d, { code: '', oncallTag: '', note: '', locked: false });
        }
      }
    }

    // Rekod beban kerja bagi setiap jururawat supaya adil
    const tally = {};
    activeStaff.forEach((s, idx) => {
      tally[s.id] = { totalShifts: 0, nights: 0, oncalls: 0, idx };
    });

    // Kira sel terkunci terlebih dahulu
    for (const s of activeStaff) {
      for (const d of dayNums) {
        const c = getCell(s.id, d);
        if (c.code === 'M') {
          tally[s.id].nights++;
          tally[s.id].totalShifts++;
        } else if (c.code === 'P' || c.code === 'PT') {
          tally[s.id].totalShifts++;
        }
        if (CODE_META[c.code]?.isOncall || c.oncallTag) {
          tally[s.id].oncalls++;
        }
      }
    }

    // 1. JADUALKAN SYIF MALAM (BLOK 2 HARI WARNA BIRU)
    // Susun blok 2 hari berturut-turut supaya setiap hari mempunyai tepat qN (3 orang)
    let nightCursor = 0;
    const isFree = (staffId, d) => {
      const c = getCell(staffId, d);
      return !c.code && !c.locked;
    };

    const canStartNightBlock = (staffId, startIdx) => {
      // Pastikan hari sebelum blok bukan M (elak >2 hari malam) dan hari rehat selepas blok bebas jika ada
      const prevDay = dayNums[startIdx - 1];
      if (prevDay && getCell(staffId, prevDay).code === 'M') return false;
      for (let k = 0; k < blockLen; k++) {
        const targetDay = dayNums[startIdx + k];
        if (!targetDay) break;
        if (!isFree(staffId, targetDay)) return false;
      }
      return true;
    };

    for (let i = 0; i < dayNums.length; i++) {
      const d = dayNums[i];
      let currentNightCount = activeStaff.filter(s => getCell(s.id, d).code === 'M').length;

      let safety = 0;
      while (currentNightCount < qN && safety < activeStaff.length * 2) {
        safety++;
        // Cari jururawat dengan bilangan malam paling sedikit & sesuai untuk blok 2 hari
        const candidates = activeStaff
          .filter(s => canStartNightBlock(s.id, i))
          .sort((a, b) => {
            if (tally[a.id].nights !== tally[b.id].nights) {
              return tally[a.id].nights - tally[b.id].nights;
            }
            const rotA = (tally[a.id].idx - nightCursor + activeStaff.length) % activeStaff.length;
            const rotB = (tally[b.id].idx - nightCursor + activeStaff.length) % activeStaff.length;
            return rotA - rotB;
          });

        if (candidates.length === 0) break;
        const chosen = candidates[0];
        nightCursor = (tally[chosen.id].idx + 1) % activeStaff.length;

        for (let k = 0; k < blockLen; k++) {
          const targetDay = dayNums[i + k];
          if (!targetDay) break;
          setCell(chosen.id, targetDay, { code: 'M', note: `Malam Hari ${k + 1}` });
          tally[chosen.id].nights++;
          tally[chosen.id].totalShifts++;
        }

        // Hari selepas blok malam diberi Lepas Malam (OFF) jika masih kosong
        const postDay = dayNums[i + blockLen];
        if (postDay && isFree(chosen.id, postDay)) {
          setCell(chosen.id, postDay, { code: 'OFF', note: 'Lepas Malam (LM)' });
        }

        currentNightCount = activeStaff.filter(s => getCell(s.id, d).code === 'M').length;
      }
    }

    // 2. JADUALKAN SYIF PAGI (4 ORG) & PETANG (4 ORG)
    let shiftCursor = 0;
    for (let i = 0; i < dayNums.length; i++) {
      const d = dayNums[i];
      const prevDay = dayNums[i - 1];

      const pickForShift = (shiftCode, targetCount) => {
        let count = activeStaff.filter(s => getCell(s.id, d).code === shiftCode).length;
        while (count < targetCount) {
          const candidates = activeStaff
            .filter(s => {
              if (!isFree(s.id, d)) return false;
              // Elak syif Pagi serta-merta selepas Malam
              if (shiftCode === 'P' && prevDay && getCell(s.id, prevDay).code === 'M') return false;
              return true;
            })
            .sort((a, b) => {
              if (tally[a.id].totalShifts !== tally[b.id].totalShifts) {
                return tally[a.id].totalShifts - tally[b.id].totalShifts;
              }
              const rotA = (tally[a.id].idx - shiftCursor + activeStaff.length) % activeStaff.length;
              const rotB = (tally[b.id].idx - shiftCursor + activeStaff.length) % activeStaff.length;
              return rotA - rotB;
            });

          if (candidates.length === 0) break;
          const chosen = candidates[0];
          shiftCursor = (tally[chosen.id].idx + 1) % activeStaff.length;
          setCell(chosen.id, d, { code: shiftCode });
          tally[chosen.id].totalShifts++;
          count++;
        }
      };

      pickForShift('P', qM);
      pickForShift('PT', qPT);
    }

    // 3. JADUALKAN PENGGILIRAN ONCALL (HIJAU, KUNING, OREN)
    assignFairOncallRotation(days, activeStaff, oncallMode, false);

    // 4. ISI BAKI SEL KOSONG DENGAN 'OFF'
    for (const s of activeStaff) {
      for (const d of dayNums) {
        const c = getCell(s.id, d);
        if (!c.code && !c.locked) {
          setCell(s.id, d, { code: 'OFF' });
        }
      }
    }

    saveState();
    renderAll();
    if (recordUndo) {
      showToast(`Jadual ${getCycleShortLabel()} berjaya dijana (4 Pagi, 4 Petang, 3 Malam 2-hari & Oncall).`);
    }
  }

  function assignFairOncallRotation(days, activeStaff, oncallMode, recordUndo = true) {
    if (recordUndo) pushUndo();
    const eligible = activeStaff.filter(s => s.oncallEligible);
    if (eligible.length === 0) return;

    const ocTypes = ['OC-P', 'OC', 'OC-M'];
    const counts = {};
    eligible.forEach((s, idx) => {
      counts[s.id] = { total: 0, 'OC-P': 0, 'OC': 0, 'OC-M': 0, idx };
    });

    // Bersihkan oncall lama yang tidak dikunci jika dipanggil terus
    if (recordUndo) {
      for (const s of state.staff) {
        for (const dObj of days) {
          const cur = getCell(s.id, dObj.day);
          if (!cur.locked) {
            if (CODE_META[cur.code]?.isOncall) {
              setCell(s.id, dObj.day, { code: 'OFF', oncallTag: '' });
            } else if (cur.oncallTag) {
              setCell(s.id, dObj.day, { oncallTag: '' });
            }
          }
        }
      }
    }

    // Semak jika cukup staf kosong untuk mod sel khusus (perlu >= 3 staf tidak bertugas P/PT/M/CT)
    let rotCursor = 0;
    for (let i = 0; i < days.length; i++) {
      const d = days[i].day;
      const prevDay = days[i - 1]?.day;

      for (const ocCode of ocTypes) {
        // Semak jika sudah ada yang dikunci untuk jenis oncall ini pada tarikh d
        const alreadyAssigned = eligible.some(s => {
          const c = getCell(s.id, d);
          return c.code === ocCode || c.oncallTag === ocCode;
        });
        if (alreadyAssigned) continue;

        // Pilih calon terbaik dalam giliran
        const freeCandidates = eligible.filter(s => {
          const c = getCell(s.id, d);
          if (c.locked) return false;
          if (CODE_META[c.code]?.isOncall || c.oncallTag) return false;
          if (c.code === 'CT' || c.code === 'M') return false;
          // Elak oncall sehari selepas malam jika boleh
          if (prevDay && getCell(s.id, prevDay).code === 'M') return false;
          if (oncallMode === 'dedicated') {
            return c.code === '' || c.code === 'OFF';
          }
          return true;
        });

        let pool = freeCandidates;
        // Fallback jika staf sedikit: benarkan gabung di atas P / PT atau buang kekangan lepas malam
        if (pool.length === 0) {
          pool = eligible.filter(s => {
            const c = getCell(s.id, d);
            return !c.locked && !CODE_META[c.code]?.isOncall && !c.oncallTag && c.code !== 'CT' && c.code !== 'M';
          });
        }

        if (pool.length === 0) continue;

        pool.sort((a, b) => {
          if (counts[a.id].total !== counts[b.id].total) {
            return counts[a.id].total - counts[b.id].total;
          }
          if (counts[a.id][ocCode] !== counts[b.id][ocCode]) {
            return counts[a.id][ocCode] - counts[b.id][ocCode];
          }
          const rA = (counts[a.id].idx - rotCursor + eligible.length) % eligible.length;
          const rB = (counts[b.id].idx - rotCursor + eligible.length) % eligible.length;
          return rA - rB;
        });

        const chosen = pool[0];
        rotCursor = (counts[chosen.id].idx + 1) % eligible.length;
        const existing = getCell(chosen.id, d);

        if (oncallMode === 'dedicated' && (existing.code === '' || existing.code === 'OFF')) {
          setCell(chosen.id, d, { code: ocCode, oncallTag: '' });
        } else {
          setCell(chosen.id, d, { oncallTag: ocCode });
        }

        counts[chosen.id].total++;
        counts[chosen.id][ocCode]++;
      }
    }

    if (recordUndo) {
      saveState();
      renderAll();
      showToast('Penggiliran Oncall (Hijau, Kuning, Oren) berjaya diputarkan secara adil.');
    }
  }

  /* -------------------- SEMAKAN KUOTA & PEMATUHAN -------------------- */
  function evaluateRoster() {
    const days = getDaysInPeriod();
    const activeStaff = state.staff.filter(s => s.status === 'aktif');
    const qM = Number(state.settings.quotaMorning) || 4;
    const qPT = Number(state.settings.quotaAfternoon) || 4;
    const qN = Number(state.settings.quotaNight) || 3;

    const dailyStats = {};
    const warnings = [];
    let compliantDays = 0;

    for (const dObj of days) {
      const d = dObj.day;
      const stat = {
        P: 0, PT: 0, M: 0,
        'OC-P': [], 'OC': [], 'OC-M': [],
        OFF: 0, CT: 0
      };

      for (const s of activeStaff) {
        const c = getCell(s.id, d);
        if (c.code === 'P') stat.P++;
        else if (c.code === 'PT') stat.PT++;
        else if (c.code === 'M') stat.M++;
        else if (c.code === 'OFF') stat.OFF++;
        else if (c.code === 'CT') stat.CT++;

        if (c.code === 'OC-P' || c.oncallTag === 'OC-P') stat['OC-P'].push(s);
        if (c.code === 'OC' || c.oncallTag === 'OC') stat['OC'].push(s);
        if (c.code === 'OC-M' || c.oncallTag === 'OC-M') stat['OC-M'].push(s);
      }

      const dayOk = (stat.P === qM && stat.PT === qPT && stat.M === qN);
      if (dayOk) compliantDays++;
      else {
        const diffs = [];
        if (stat.P !== qM) diffs.push(`Pagi ${stat.P}/${qM}`);
        if (stat.PT !== qPT) diffs.push(`Petang ${stat.PT}/${qPT}`);
        if (stat.M !== qN) diffs.push(`Malam ${stat.M}/${qN}`);
        warnings.push(`${dObj.label} (${dObj.dayName}): Kuota tidak seimbang — ${diffs.join(', ')}`);
      }

      if (stat['OC-P'].length === 0 || stat['OC'].length === 0 || stat['OC-M'].length === 0) {
        const missingOc = [];
        if (stat['OC-P'].length === 0) missingOc.push('OC Pagi (Hijau)');
        if (stat['OC'].length === 0) missingOc.push('Oncall (Kuning)');
        if (stat['OC-M'].length === 0) missingOc.push('OC Malam (Oren)');
        warnings.push(`${dObj.label}: Tiada liputan ${missingOc.join(', ')}`);
      }

      dailyStats[d] = stat;
    }

    // Semak peraturan blok Malam 2 hari (Biru) & rehat selepas malam
    const dayNums = days.map(x => x.day);
    for (const s of activeStaff) {
      for (let i = 0; i < dayNums.length; i++) {
        const d = dayNums[i];
        const prev = dayNums[i - 1];
        const next = dayNums[i + 1];
        const curCode = getCell(s.id, d).code;
        const prevCode = prev ? getCell(s.id, prev).code : null;
        const nextCode = next ? getCell(s.id, next).code : null;

        if (curCode === 'M') {
          // Amaran jika malam tunggal di tengah tempoh (bukan di sempadan hari pertama/akhir)
          if (i > 0 && i < dayNums.length - 1 && prevCode !== 'M' && nextCode !== 'M') {
            warnings.push(`${shortName(s.name)} (${d}hb): Syif Malam (Biru) hanya 1 hari — disyorkan 2 hari berturut-turut.`);
          }
          if (prevCode === 'M' && nextCode === 'M') {
            warnings.push(`${shortName(s.name)} (${d}hb): Syif Malam melebihi 2 hari berturut-turut.`);
          }
          if (nextCode === 'P') {
            warnings.push(`${shortName(s.name)} (${next}hb): Dijadualkan syif Pagi terus selepas Malam (${d}hb).`);
          }
        }
      }
    }

    return { days, dailyStats, warnings, compliantDays };
  }

  function shortName(fullName) {
    return fullName.replace(/^(KJ|SN|JM)\s+/i, '').split(' binti ')[0].split(' bin ')[0];
  }

  function initials(fullName) {
    const clean = shortName(fullName).trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return clean.slice(0, 2).toUpperCase();
  }

  /* -------------------- RENDERING UTAMA -------------------- */
  function renderAll() {
    syncControlsFromState();
    const evaluation = evaluateRoster();
    renderKpis(evaluation);
    renderRosterTable(evaluation);
    renderCompliance(evaluation);
    renderOncallTab(evaluation);
    renderStaffTab();
    renderPrintMeta();
  }

  function syncControlsFromState() {
    const wardEl = document.getElementById('wardSelect');
    const monthEl = document.getElementById('monthInput');
    const cycleEl = document.getElementById('cycleSelect');

    if (wardEl && ![...wardEl.options].some(o => o.value === state.settings.ward)) {
      const opt = document.createElement('option');
      opt.value = state.settings.ward;
      opt.textContent = state.settings.ward;
      wardEl.appendChild(opt);
    }
    if (wardEl) wardEl.value = state.settings.ward;
    if (monthEl) monthEl.value = state.settings.month;
    if (cycleEl) cycleEl.value = state.settings.cycle;

    document.querySelectorAll('.js-cycle-label').forEach(el => {
      el.textContent = getCycleShortLabel();
    });

    document.getElementById('tabStaffCount').textContent = state.staff.length;
    document.getElementById('rosterHeading').textContent = `Jadual Tugas Jururawat: ${getPeriodLabel()}`;
    document.getElementById('rosterSubheading').textContent = `Hospital Baling, Kedah • ${state.settings.ward}`;

    // Tetapan borang
    document.getElementById('setQuotaMorning').value = state.settings.quotaMorning;
    document.getElementById('setQuotaAfternoon').value = state.settings.quotaAfternoon;
    document.getElementById('setQuotaNight').value = state.settings.quotaNight;
    document.getElementById('setNightBlock').value = state.settings.nightBlockDays;
    document.getElementById('setWeekendMode').value = state.settings.weekendMode;
    document.getElementById('setOncallMode').value = state.settings.oncallMode;
    document.getElementById('setTimeP').value = state.settings.timeP;
    document.getElementById('setTimePT').value = state.settings.timePT;
    document.getElementById('setTimeM').value = state.settings.timeM;
    document.getElementById('setTimeOC').value = state.settings.timeOC;
    document.getElementById('setPreparedBy').value = state.settings.preparedBy;
    document.getElementById('setApprovedBy').value = state.settings.approvedBy;
  }

  function renderKpis(evaluation) {
    const active = state.staff.filter(s => s.status === 'aktif');
    document.getElementById('kpiActiveStaff').textContent = `${active.length} Orang`;
    document.getElementById('kpiStaffBreakdown').textContent = `${state.staff.length} jumlah berdaftar di wad`;

    document.getElementById('kpiTargetP').textContent = state.settings.quotaMorning;
    document.getElementById('kpiTargetPT').textContent = state.settings.quotaAfternoon;
    document.getElementById('kpiTargetM').textContent = state.settings.quotaNight;

    const totalDays = evaluation.days.length;
    document.getElementById('kpiCompliance').textContent = `${evaluation.compliantDays} / ${totalDays} Hari`;
    document.getElementById('kpiComplianceSub').textContent =
      evaluation.compliantDays === totalDays
        ? `Semua hari menepati kuota ${state.settings.quotaMorning} / ${state.settings.quotaAfternoon} / ${state.settings.quotaNight}`
        : `${totalDays - evaluation.compliantDays} hari perlu diselaraskan`;

    let ocPCount = 0, ocCount = 0, ocMCount = 0;
    for (const dObj of evaluation.days) {
      const st = evaluation.dailyStats[dObj.day];
      if (st['OC-P'].length > 0) ocPCount++;
      if (st['OC'].length > 0) ocCount++;
      if (st['OC-M'].length > 0) ocMCount++;
    }
    document.getElementById('kpiOcP').textContent = `${ocPCount}/${totalDays}`;
    document.getElementById('kpiOc').textContent = `${ocCount}/${totalDays}`;
    document.getElementById('kpiOcM').textContent = `${ocMCount}/${totalDays}`;
  }

  function renderRosterTable(evaluation) {
    const thead = document.getElementById('rosterThead');
    const tbody = document.getElementById('rosterTbody');
    const tfoot = document.getElementById('rosterTfoot');
    const { days, dailyStats } = evaluation;

    // 1. THEAD
    let headHtml = `<tr>
      <th class="col-bil">Bil</th>
      <th class="col-staff">Nama Jururawat &amp; Gred</th>
      <th class="col-oncall-rot">Penggiliran Oncall</th>`;

    for (const dObj of days) {
      headHtml += `<th class="col-day ${dObj.isWeekend ? 'weekend-col' : ''}">
        <span class="day-num">${dObj.day}</span>
        <span class="day-name">${dObj.dayName}</span>
      </th>`;
    }

    headHtml += `
      <th class="col-sum" title="Jumlah Pagi">P</th>
      <th class="col-sum" title="Jumlah Petang">PT</th>
      <th class="col-sum" title="Jumlah Malam (Biru)">M</th>
      <th class="col-sum" title="Jumlah Oncall">OC</th>
      <th class="col-sum" title="Jumlah OFF/Cuti">OFF</th>
      <th class="col-sum-hrs" title="Anggaran Jam Tugas">Jam</th>
    </tr>`;
    thead.innerHTML = headHtml;

    // 2. TBODY
    let bodyHtml = '';
    const dayNums = days.map(d => d.day);

    state.staff.forEach((staff, idx) => {
      let countP = 0, countPT = 0, countM = 0, countOC = 0, countOff = 0, totalHours = 0;
      const oncallEntries = [];

      // Bina sel hari 1hb - 15hb dahulu untuk kumpul ringkasan & kolum penggiliran oncall
      let dayCellsHtml = '';

      dayNums.forEach((d, dIdx) => {
        const cell = getCell(staff.id, d);
        const code = cell.code || '';
        const meta = CODE_META[code];
        const prevCode = dayNums[dIdx - 1] ? getCell(staff.id, dayNums[dIdx - 1]).code : '';
        const nextCode = dayNums[dIdx + 1] ? getCell(staff.id, dayNums[dIdx + 1]).code : '';

        if (code === 'P') { countP++; totalHours += 7; }
        else if (code === 'PT') { countPT++; totalHours += 7; }
        else if (code === 'M') { countM++; totalHours += 10; }
        else if (code === 'OFF' || code === 'CT') { countOff++; }

        if (meta?.isOncall) {
          countOC++;
          oncallEntries.push({ day: d, code });
        }
        if (cell.oncallTag && CODE_META[cell.oncallTag]) {
          countOC++;
          oncallEntries.push({ day: d, code: cell.oncallTag });
        }

        // Kesan blok malam 2 hari (M1 / M2)
        let nightPosClass = '';
        let subLabel = '';
        if (code === 'M') {
          if (prevCode !== 'M' && nextCode === 'M') {
            nightPosClass = 'cell-night-1';
            subLabel = 'H1';
          } else if (prevCode === 'M') {
            nightPosClass = 'cell-night-2';
            subLabel = 'H2';
          }
        }

        const colorClass = meta ? meta.colorClass : '';
        const isWeekend = days[dIdx].isWeekend;
        const lockDot = cell.locked ? '<span class="cell-lock-dot" title="Sel Dikunci">🔒</span>' : '';
        const noteDot = cell.note ? '<span class="cell-note-dot" title="' + escapeHtml(cell.note) + '"></span>' : '';
        const ocTagHtml = cell.oncallTag && CODE_META[cell.oncallTag]
          ? `<span class="cell-oc-tag ${CODE_META[cell.oncallTag].colorClass}">${cell.oncallTag}</span>`
          : '';

        const tooltipParts = [
          `${staff.name} • ${d}hb`,
          meta ? meta.label : 'Kosong'
        ];
        if (cell.oncallTag && CODE_META[cell.oncallTag]) {
          tooltipParts.push(`+ ${CODE_META[cell.oncallTag].label}`);
        }
        if (cell.note) tooltipParts.push(`Nota: ${cell.note}`);

        dayCellsHtml += `<td class="shift-cell ${nightPosClass} ${isWeekend ? 'weekend-cell' : ''} ${colorClass ? 'has-color' : ''}"
          data-staff-id="${staff.id}" data-day="${d}" title="${escapeHtml(tooltipParts.join(' | '))}">
          <div class="cell-box ${colorClass}">
            ${lockDot}
            <span class="cell-code">${code || '—'}</span>
            ${subLabel ? `<span class="cell-sub">${subLabel}</span>` : ''}
            ${ocTagHtml}
            ${noteDot}
          </div>
        </td>`;
      });

      // Kolum Penggiliran Oncall
      const rotBadges = oncallEntries.length > 0
        ? oncallEntries.map(e => {
            const cls = CODE_META[e.code]?.colorClass || '';
            return `<span class="rot-pill ${cls}">${e.day}hb:${e.code}</span>`;
          }).join('')
        : `<span class="rot-empty">${staff.oncallEligible ? 'Tiada dalam tempoh ini' : 'Dikecualikan'}</span>`;

      const inactiveBadge = staff.status !== 'aktif'
        ? ' <span class="status-badge status-leave">Cuti Panjang</span>'
        : '';

      bodyHtml += `<tr>
        <td class="col-bil">${idx + 1}</td>
        <td class="col-staff">
          <div class="staff-name">${escapeHtml(staff.name)}${inactiveBadge}</div>
          <div class="staff-meta">${escapeHtml(staff.grade)} • ${escapeHtml(staff.code)}</div>
        </td>
        <td class="col-oncall-rot">
          <div class="rot-top">
            <span class="rot-slot">Giliran #${idx + 1}</span>
            <span class="rot-total">${countOC}x OC</span>
          </div>
          <div class="rot-badges">${rotBadges}</div>
        </td>
        ${dayCellsHtml}
        <td class="col-sum">${countP}</td>
        <td class="col-sum">${countPT}</td>
        <td class="col-sum">${countM}</td>
        <td class="col-sum">${countOC}</td>
        <td class="col-sum">${countOff}</td>
        <td class="col-sum-hrs">${totalHours}j</td>
      </tr>`;
    });

    tbody.innerHTML = bodyHtml;

    // 3. TFOOT (SEMAKAN KUOTA HARIAN + PENGGILIRAN ONCALL HARIAN)
    const qM = Number(state.settings.quotaMorning) || 4;
    const qPT = Number(state.settings.quotaAfternoon) || 4;
    const qN = Number(state.settings.quotaNight) || 3;

    const buildQuotaRow = (label, key, target, extraClass = '') => {
      let row = `<tr><td class="foot-label ${extraClass}" colspan="3">${label} (Sasaran: ${target})</td>`;
      for (const dObj of days) {
        const val = dailyStats[dObj.day][key];
        const cls = val === target ? 'quota-ok' : 'quota-warn';
        row += `<td class="${cls}">${val}/${target}</td>`;
      }
      row += `<td colspan="6"></td></tr>`;
      return row;
    };

    const buildOncallRow = (label, ocKey, colorClass) => {
      let row = `<tr><td class="foot-label ${colorClass}" colspan="3">${label}</td>`;
      for (const dObj of days) {
        const list = dailyStats[dObj.day][ocKey];
        const text = list.length > 0 ? list.map(s => initials(s.name)).join(',') : '—';
        const title = list.length > 0 ? list.map(s => s.name).join(', ') : 'Tiada penugasan';
        row += `<td class="foot-oncall-cell ${list.length > 0 ? colorClass : 'quota-warn'}" title="${escapeHtml(title)}">${escapeHtml(text)}</td>`;
      }
      row += `<td colspan="6"></td></tr>`;
      return row;
    };

    tfoot.innerHTML = `
      <tr class="foot-section-head">
        <td colspan="${days.length + 9}">SEMAKAN KUOTA BERTUGAS HARIAN &amp; PENGGILIRAN ONCALL (${getCycleShortLabel()})</td>
      </tr>
      ${buildQuotaRow('Staf Bertugas Pagi (P)', 'P', qM)}
      ${buildQuotaRow('Staf Bertugas Petang (PT)', 'PT', qPT)}
      ${buildQuotaRow('Staf Bertugas Malam 2 Hari (M — Biru)', 'M', qN, 'code-m')}
      ${buildOncallRow('Oncall Pagi — Warna Hijau (OC-P)', 'OC-P', 'code-oc-p')}
      ${buildOncallRow('Oncall — Warna Kuning (OC)', 'OC', 'code-oc')}
      ${buildOncallRow('Oncall Malam — Warna Oren (OC-M)', 'OC-M', 'code-oc-m')}
    `;
  }

  function renderCompliance(evaluation) {
    const badge = document.getElementById('complianceBadge');
    const list = document.getElementById('complianceList');

    if (evaluation.warnings.length === 0) {
      badge.className = 'compliance-pill ok';
      badge.textContent = 'Mematuhi Semua Peraturan (4 Pagi / 4 Ptg / 3 Malam 2-Hari)';
      list.innerHTML = `<div class="comp-item ok">Semua ${evaluation.days.length} hari (${getCycleShortLabel()}) memenuhi kuota ${state.settings.quotaMorning} Pagi, ${state.settings.quotaAfternoon} Petang, ${state.settings.quotaNight} Malam (2 hari berturut-turut warna biru) dan liputan penuh penggiliran Oncall Hijau, Kuning &amp; Oren.</div>`;
    } else {
      badge.className = 'compliance-pill warn';
      badge.textContent = `${evaluation.warnings.length} Perkara Perlu Semakan`;
      list.innerHTML = evaluation.warnings
        .slice(0, 12)
        .map(w => `<div class="comp-item warn">${escapeHtml(w)}</div>`)
        .join('') +
        (evaluation.warnings.length > 12
          ? `<div class="comp-item warn">...dan ${evaluation.warnings.length - 12} amaran lain.</div>`
          : '');
    }
  }

  /* -------------------- TAB 2: PENGGILIRAN ONCALL -------------------- */
  function renderOncallTab(evaluation) {
    const dailyTbody = document.getElementById('oncallDailyTbody');
    const fairnessTbody = document.getElementById('oncallFairnessTbody');
    const eligible = state.staff.filter(s => s.status === 'aktif' && s.oncallEligible);

    const makeSelect = (day, ocCode, assignedList) => {
      const selectedId = assignedList[0]?.id || '';
      const colorCls = CODE_META[ocCode].colorClass;
      let opts = `<option value="">-- Tiada / Pilih Staf --</option>`;
      for (const s of eligible) {
        opts += `<option value="${s.id}" ${s.id === selectedId ? 'selected' : ''}>${escapeHtml(shortName(s.name))} (${s.code})</option>`;
      }
      return `<select class="inline-select ${selectedId ? colorCls : ''}" data-oc-day="${day}" data-oc-type="${ocCode}">${opts}</select>`;
    };

    dailyTbody.innerHTML = evaluation.days.map(dObj => {
      const st = evaluation.dailyStats[dObj.day];
      const complete = st['OC-P'].length > 0 && st['OC'].length > 0 && st['OC-M'].length > 0;
      return `<tr>
        <td><strong>${dObj.label}</strong></td>
        <td>${dObj.dayName}</td>
        <td>${makeSelect(dObj.day, 'OC-P', st['OC-P'])}</td>
        <td>${makeSelect(dObj.day, 'OC', st['OC'])}</td>
        <td>${makeSelect(dObj.day, 'OC-M', st['OC-M'])}</td>
        <td><span class="status-badge ${complete ? 'status-active' : 'status-leave'}">${complete ? 'Lengkap' : 'Belum Lengkap'}</span></td>
      </tr>`;
    }).join('');

    // Rekod Kekerapan Staf
    fairnessTbody.innerHTML = state.staff.map((s, idx) => {
      let cP = 0, cY = 0, cO = 0;
      for (const dObj of evaluation.days) {
        const cell = getCell(s.id, dObj.day);
        if (cell.code === 'OC-P' || cell.oncallTag === 'OC-P') cP++;
        if (cell.code === 'OC' || cell.oncallTag === 'OC') cY++;
        if (cell.code === 'OC-M' || cell.oncallTag === 'OC-M') cO++;
      }
      return `<tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <div class="staff-name">${escapeHtml(s.name)}</div>
          <div class="staff-meta">${escapeHtml(s.phone || '-')}</div>
        </td>
        <td><span class="mini-legend code-oc-p">${cP}</span></td>
        <td><span class="mini-legend code-oc">${cY}</span></td>
        <td><span class="mini-legend code-oc-m">${cO}</span></td>
        <td><strong>${cP + cY + cO}</strong></td>
      </tr>`;
    }).join('');
  }

  /* -------------------- TAB 3: SENARAI JURURAWAT -------------------- */
  function renderStaffTab() {
    const query = (document.getElementById('staffSearchInput')?.value || '').trim().toLowerCase();
    const tbody = document.getElementById('staffTbody');

    const filtered = state.staff
      .map((s, index) => ({ ...s, index }))
      .filter(s =>
        !query ||
        s.name.toLowerCase().includes(query) ||
        s.grade.toLowerCase().includes(query) ||
        s.code.toLowerCase().includes(query)
      );

    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td><strong>Giliran #${s.index + 1}</strong></td>
        <td>${escapeHtml(s.code)}</td>
        <td><strong>${escapeHtml(s.name)}</strong></td>
        <td>${escapeHtml(s.grade)}</td>
        <td>${escapeHtml(s.phone || '-')}</td>
        <td>${s.oncallEligible ? 'Layak' : 'Dikecualikan'}</td>
        <td>
          <span class="status-badge ${s.status === 'aktif' ? 'status-active' : 'status-leave'}">
            ${s.status === 'aktif' ? 'Aktif Bertugas' : 'Cuti Panjang'}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="btn btn-xs btn-outline" data-staff-action="up" data-id="${s.id}" title="Naikkan Giliran">↑</button>
            <button type="button" class="btn btn-xs btn-outline" data-staff-action="down" data-id="${s.id}" title="Turunkan Giliran">↓</button>
            <button type="button" class="btn btn-xs btn-outline" data-staff-action="edit" data-id="${s.id}">Edit</button>
            <button type="button" class="btn btn-xs btn-danger-outline" data-staff-action="delete" data-id="${s.id}">Padam</button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function renderPrintMeta() {
    document.getElementById('printWardName').textContent = state.settings.ward;
    document.getElementById('printPeriod').textContent = getPeriodLabel();
    document.getElementById('printQMorning').textContent = state.settings.quotaMorning;
    document.getElementById('printQAfternoon').textContent = state.settings.quotaAfternoon;
    document.getElementById('printQNight').textContent = state.settings.quotaNight;
    document.getElementById('printPreparedBy').textContent = state.settings.preparedBy;
    document.getElementById('printApprovedBy').textContent = state.settings.approvedBy;
    document.getElementById('printGeneratedDate').textContent = new Date().toLocaleDateString('ms-MY', {
      day: '2-digit', month: 'long', year: 'numeric'
    });
  }

  /* -------------------- INTERAKSI SEL & MODAL -------------------- */
  function paintCell(staffId, day) {
    if (activeTool === 'INSPECT') {
      openCellModal(staffId, day);
      return;
    }

    const days = getDaysInPeriod();
    const dayNums = days.map(d => d.day);
    const idx = dayNums.indexOf(day);
    const autoTwoNights = document.getElementById('autoNightTwoDays')?.checked;
    const blockLen = Math.max(1, Number(state.settings.nightBlockDays) || 2);

    if (activeTool === 'M' && autoTwoNights) {
      for (let k = 0; k < blockLen; k++) {
        const targetDay = dayNums[idx + k];
        if (targetDay) {
          setCell(staffId, targetDay, { code: 'M', note: `Malam Hari ${k + 1}` });
        }
      }
    } else {
      setCell(staffId, day, { code: activeTool });
    }

    saveState();
    renderAll();
  }

  function openCellModal(staffId, day) {
    const staff = state.staff.find(s => s.id === staffId);
    if (!staff) return;
    editingCellContext = { staffId, day };
    const cell = getCell(staffId, day);

    document.getElementById('cellModalTitle').textContent = `Edit Tugasan — ${day}hb`;
    document.getElementById('cellModalSub').textContent = `${staff.name} (${staff.grade})`;
    document.getElementById('cellCodeSelect').value = cell.code || '';
    document.getElementById('cellOncallTagSelect').value = cell.oncallTag || '';
    document.getElementById('cellNoteInput').value = cell.note || '';
    document.getElementById('cellLockedInput').checked = !!cell.locked;

    toggleNightHelperInModal();
    openModal('cellModal');
  }

  function toggleNightHelperInModal() {
    const code = document.getElementById('cellCodeSelect').value;
    document.getElementById('cellNightHelperWrap').style.display = code === 'M' ? 'block' : 'none';
  }

  function openStaffModal(staffId = null) {
    const form = document.getElementById('staffForm');
    form.reset();
    if (staffId) {
      const s = state.staff.find(item => item.id === staffId);
      if (!s) return;
      document.getElementById('staffModalTitle').textContent = 'Kemaskini Maklumat Jururawat';
      document.getElementById('staffEditId').value = s.id;
      document.getElementById('staffCodeInput').value = s.code;
      document.getElementById('staffNameInput').value = s.name;
      document.getElementById('staffGradeInput').value = s.grade;
      document.getElementById('staffPhoneInput').value = s.phone || '';
      document.getElementById('staffStatusInput').value = s.status;
      document.getElementById('staffOncallEligible').checked = !!s.oncallEligible;
    } else {
      document.getElementById('staffModalTitle').textContent = 'Tambah Jururawat Baharu';
      document.getElementById('staffEditId').value = '';
      document.getElementById('staffCodeInput').value = `HB-J${String(state.staff.length + 1).padStart(3, '0')}`;
      document.getElementById('staffOncallEligible').checked = true;
    }
    openModal('staffModal');
  }

  function openModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('open');
      el.setAttribute('aria-hidden', 'false');
    }
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (el) {
      el.classList.remove('open');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  /* -------------------- EKSPORT EXCEL (CSV) & JSON -------------------- */
  function exportCsv() {
    const evaluation = evaluateRoster();
    const { days, dailyStats } = evaluation;
    const rows = [];

    rows.push([`SISTEM JADUAL TUGAS JURURAWAT - HOSPITAL BALING`]);
    rows.push([`Wad/Unit: ${state.settings.ward}`, `Tempoh: ${getPeriodLabel()}`]);
    rows.push([]);

    const header = [
      'Bil', 'No. Staf', 'Nama Jururawat', 'Jawatan/Gred', 'Penggiliran Oncall',
      ...days.map(d => `${d.day}hb (${d.dayName})`),
      'Pagi (P)', 'Petang (PT)', 'Malam (M)', 'Oncall (OC)', 'OFF/Cuti'
    ];
    rows.push(header);

    state.staff.forEach((s, idx) => {
      let cP = 0, cPT = 0, cM = 0, cOC = 0, cOff = 0;
      const ocSummary = [];
      const dayVals = days.map(dObj => {
        const c = getCell(s.id, dObj.day);
        if (c.code === 'P') cP++;
        else if (c.code === 'PT') cPT++;
        else if (c.code === 'M') cM++;
        else if (c.code === 'OFF' || c.code === 'CT') cOff++;

        if (CODE_META[c.code]?.isOncall) {
          cOC++;
          ocSummary.push(`${dObj.day}hb:${c.code}`);
        }
        if (c.oncallTag) {
          cOC++;
          ocSummary.push(`${dObj.day}hb:${c.oncallTag}`);
        }
        return c.oncallTag ? `${c.code}+${c.oncallTag}` : (c.code || '-');
      });

      rows.push([
        idx + 1, s.code, s.name, s.grade,
        `Giliran #${idx + 1}${ocSummary.length ? ' (' + ocSummary.join(', ') + ')' : ''}`,
        ...dayVals,
        cP, cPT, cM, cOC, cOff
      ]);
    });

    rows.push([]);
    rows.push(['Semakan Pagi (Sasaran ' + state.settings.quotaMorning + ')', '', '', '', '', ...days.map(d => dailyStats[d.day].P)]);
    rows.push(['Semakan Petang (Sasaran ' + state.settings.quotaAfternoon + ')', '', '', '', '', ...days.map(d => dailyStats[d.day].PT)]);
    rows.push(['Semakan Malam Biru (Sasaran ' + state.settings.quotaNight + ')', '', '', '', '', ...days.map(d => dailyStats[d.day].M)]);
    rows.push(['Oncall Pagi (Hijau)', '', '', '', '', ...days.map(d => dailyStats[d.day]['OC-P'].map(s => shortName(s.name)).join('/'))]);
    rows.push(['Oncall (Kuning)', '', '', '', '', ...days.map(d => dailyStats[d.day]['OC'].map(s => shortName(s.name)).join('/'))]);
    rows.push(['Oncall Malam (Oren)', '', '', '', '', ...days.map(d => dailyStats[d.day]['OC-M'].map(s => shortName(s.name)).join('/'))]);

    const csvContent = '\uFEFF' + rows
      .map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    downloadBlob(
      new Blob([csvContent], { type: 'text/csv;charset=utf-8;' }),
      `Jadual_Jururawat_Hospital_Baling_${state.settings.month}_${state.settings.cycle}.csv`
    );
    showToast('Fail CSV berjaya dimuat turun (sedia dibuka dalam Excel).');
  }

  function exportJson() {
    const json = JSON.stringify(state, null, 2);
    downloadBlob(
      new Blob([json], { type: 'application/json' }),
      `Sandaran_Jadual_Hospital_Baling_${state.settings.month}.json`
    );
    showToast('Fail sandaran JSON berjaya dimuat turun.');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  /* -------------------- PENDAFTARAN EVENT LISTENER -------------------- */
  function bindEvents() {
    // Tab Switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
      });
    });

    // Topbar Controls
    document.getElementById('wardSelect').addEventListener('change', e => {
      state.settings.ward = e.target.value;
      saveState();
      renderAll();
    });

    document.getElementById('monthInput').addEventListener('change', e => {
      if (!e.target.value) return;
      state.settings.month = e.target.value;
      const bucket = getMonthBucket();
      if (Object.keys(bucket).length === 0) {
        autoGeneratePeriod(false);
      } else {
        saveState();
        renderAll();
      }
    });

    document.getElementById('cycleSelect').addEventListener('change', e => {
      state.settings.cycle = e.target.value;
      // Jika tempoh kedua masih kosong, bantu jana secara automatik
      const days = getDaysInPeriod();
      const hasAny = state.staff.some(s => days.some(d => getCell(s.id, d.day).code));
      if (!hasAny) {
        autoGeneratePeriod(false);
      } else {
        saveState();
        renderAll();
      }
    });

    document.getElementById('btnAutoGenerate').addEventListener('click', () => autoGeneratePeriod(true));
    document.getElementById('btnRotateOncall').addEventListener('click', () => {
      const days = getDaysInPeriod();
      const active = state.staff.filter(s => s.status === 'aktif');
      assignFairOncallRotation(days, active, state.settings.oncallMode, true);
    });

    document.getElementById('btnUndo').addEventListener('click', () => {
      if (undoStack.length === 0) return;
      state.assignments = JSON.parse(undoStack.pop());
      updateUndoButton();
      saveState();
      renderAll();
      showToast('Perubahan terakhir telah diundur.');
    });

    document.getElementById('btnClearSchedule').addEventListener('click', () => {
      pushUndo();
      const days = getDaysInPeriod();
      for (const s of state.staff) {
        for (const d of days) {
          if (!getCell(s.id, d.day).locked) {
            setCell(s.id, d.day, { code: '', oncallTag: '', note: '', locked: false });
          }
        }
      }
      saveState();
      renderAll();
      showToast('Semua sel tidak terkunci dalam tempoh ini telah dikosongkan.');
    });

    document.getElementById('btnExportCsv').addEventListener('click', exportCsv);
    document.getElementById('btnPrint').addEventListener('click', () => window.print());

    // Palet Kod Warna
    document.getElementById('paletteTools').addEventListener('click', e => {
      const btn = e.target.closest('.tool-chip');
      if (!btn) return;
      document.querySelectorAll('.tool-chip').forEach(c => c.classList.remove('active'));
      btn.classList.add('active');
      activeTool = btn.dataset.tool;
    });

    // Interaksi Klik & Seret Jadual
    const tbody = document.getElementById('rosterTbody');
    tbody.addEventListener('mousedown', e => {
      if (e.button !== 0) return;
      const td = e.target.closest('.shift-cell');
      if (!td) return;
      e.preventDefault();
      pushUndo();
      isPainting = true;
      paintCell(td.dataset.staffId, Number(td.dataset.day));
    });

    tbody.addEventListener('mouseover', e => {
      if (!isPainting || activeTool === 'INSPECT') return;
      const td = e.target.closest('.shift-cell');
      if (!td) return;
      paintCell(td.dataset.staffId, Number(td.dataset.day));
    });

    window.addEventListener('mouseup', () => {
      isPainting = false;
    });

    tbody.addEventListener('contextmenu', e => {
      const td = e.target.closest('.shift-cell');
      if (!td) return;
      e.preventDefault();
      openCellModal(td.dataset.staffId, Number(td.dataset.day));
    });

    // Tab 2: Tukar Oncall Terus
    document.getElementById('oncallDailyTbody').addEventListener('change', e => {
      const sel = e.target.closest('.inline-select');
      if (!sel) return;
      pushUndo();
      const day = Number(sel.dataset.ocDay);
      const ocType = sel.dataset.ocType;
      const newStaffId = sel.value;

      // Buang penugasan ocType sedia ada pada hari tersebut
      for (const s of state.staff) {
        const cur = getCell(s.id, day);
        if (cur.code === ocType) {
          setCell(s.id, day, { code: 'OFF' });
        } else if (cur.oncallTag === ocType) {
          setCell(s.id, day, { oncallTag: '' });
        }
      }

      // Tetapkan kepada staf baharu
      if (newStaffId) {
        const cur = getCell(newStaffId, day);
        if (!cur.code || cur.code === 'OFF' || CODE_META[cur.code]?.isOncall) {
          setCell(newStaffId, day, { code: ocType, oncallTag: '' });
        } else {
          setCell(newStaffId, day, { oncallTag: ocType });
        }
      }

      saveState();
      renderAll();
      showToast(`Penggiliran ${ocType} pada ${day}hb dikemas kini.`);
    });

    // Tab 3: Staf
    document.getElementById('staffSearchInput').addEventListener('input', renderStaffTab);
    document.getElementById('btnAddStaff').addEventListener('click', () => openStaffModal(null));

    document.getElementById('staffTbody').addEventListener('click', e => {
      const btn = e.target.closest('button[data-staff-action]');
      if (!btn) return;
      const action = btn.dataset.staffAction;
      const id = btn.dataset.id;
      const idx = state.staff.findIndex(s => s.id === id);
      if (idx === -1) return;

      if (action === 'edit') {
        openStaffModal(id);
      } else if (action === 'up' && idx > 0) {
        [state.staff[idx - 1], state.staff[idx]] = [state.staff[idx], state.staff[idx - 1]];
        saveState();
        renderAll();
      } else if (action === 'down' && idx < state.staff.length - 1) {
        [state.staff[idx], state.staff[idx + 1]] = [state.staff[idx + 1], state.staff[idx]];
        saveState();
        renderAll();
      } else if (action === 'delete') {
        if (state.staff.length <= 1) {
          showToast('Sekurang-kurangnya seorang staf diperlukan.');
          return;
        }
        state.staff.splice(idx, 1);
        saveState();
        renderAll();
        showToast('Rekod jururawat telah dipadam.');
      }
    });

    // Modal Tutup
    document.querySelectorAll('[data-close]').forEach(btn => {
      btn.addEventListener('click', () => closeModal(btn.dataset.close));
    });

    document.querySelectorAll('.modal-backdrop').forEach(bd => {
      bd.addEventListener('click', e => {
        if (e.target === bd) closeModal(bd.id);
      });
    });

    // Modal Sel Submit
    document.getElementById('cellCodeSelect').addEventListener('change', toggleNightHelperInModal);
    document.getElementById('cellForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!editingCellContext) return;
      pushUndo();

      const { staffId, day } = editingCellContext;
      const code = document.getElementById('cellCodeSelect').value;
      const oncallTag = document.getElementById('cellOncallTagSelect').value;
      const note = document.getElementById('cellNoteInput').value.trim();
      const locked = document.getElementById('cellLockedInput').checked;
      const fillTwo = document.getElementById('cellFillTwoNights').checked;

      if (code === 'M' && fillTwo) {
        const days = getDaysInPeriod().map(d => d.day);
        const idx = days.indexOf(day);
        const blockLen = Math.max(1, Number(state.settings.nightBlockDays) || 2);
        for (let k = 0; k < blockLen; k++) {
          const td = days[idx + k];
          if (td) {
            setCell(staffId, td, {
              code: 'M',
              oncallTag: k === 0 ? oncallTag : '',
              note: note || `Malam Hari ${k + 1}`,
              locked
            });
          }
        }
      } else {
        setCell(staffId, day, { code, oncallTag, note, locked });
      }

      closeModal('cellModal');
      saveState();
      renderAll();
      showToast(`Tugasan ${day}hb berjaya dikemas kini.`);
    });

    // Modal Staf Submit
    document.getElementById('staffForm').addEventListener('submit', e => {
      e.preventDefault();
      const editId = document.getElementById('staffEditId').value;
      const payload = {
        code: document.getElementById('staffCodeInput').value.trim(),
        name: document.getElementById('staffNameInput').value.trim(),
        grade: document.getElementById('staffGradeInput').value,
        phone: document.getElementById('staffPhoneInput').value.trim(),
        status: document.getElementById('staffStatusInput').value,
        oncallEligible: document.getElementById('staffOncallEligible').checked
      };

      if (editId) {
        const target = state.staff.find(s => s.id === editId);
        if (target) Object.assign(target, payload);
        showToast('Maklumat jururawat dikemas kini.');
      } else {
        state.staff.push({ id: `stf-${Date.now()}`, ...payload });
        showToast('Jururawat baharu ditambah ke senarai.');
      }

      closeModal('staffModal');
      saveState();
      renderAll();
    });

    // Tetapan Submit
    document.getElementById('settingsForm').addEventListener('submit', e => {
      e.preventDefault();
      state.settings.quotaMorning = Math.max(1, Number(document.getElementById('setQuotaMorning').value) || 4);
      state.settings.quotaAfternoon = Math.max(1, Number(document.getElementById('setQuotaAfternoon').value) || 4);
      state.settings.quotaNight = Math.max(1, Number(document.getElementById('setQuotaNight').value) || 3);
      state.settings.nightBlockDays = Math.max(1, Number(document.getElementById('setNightBlock').value) || 2);
      state.settings.weekendMode = document.getElementById('setWeekendMode').value;
      state.settings.oncallMode = document.getElementById('setOncallMode').value;
      state.settings.timeP = document.getElementById('setTimeP').value.trim();
      state.settings.timePT = document.getElementById('setTimePT').value.trim();
      state.settings.timeM = document.getElementById('setTimeM').value.trim();
      state.settings.timeOC = document.getElementById('setTimeOC').value.trim();
      state.settings.preparedBy = document.getElementById('setPreparedBy').value.trim();
      state.settings.approvedBy = document.getElementById('setApprovedBy').value.trim();

      saveState();
      renderAll();
      showToast('Tetapan wad & kuota berjaya disimpan.');
    });

    // Sandaran JSON & Reset
    document.getElementById('btnExportJson').addEventListener('click', exportJson);
    document.getElementById('inputImportJson').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        try {
          const imported = JSON.parse(ev.target.result);
          if (!imported.staff || !imported.settings || !imported.assignments) {
            throw new Error('Format fail tidak sah.');
          }
          state = imported;
          saveState();
          renderAll();
          showToast('Data sandaran berjaya dimuat naik.');
        } catch (err) {
          showToast('Gagal membaca fail sandaran JSON.');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    document.getElementById('btnResetDemo').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY);
      undoStack = [];
      updateUndoButton();
      state = {
        settings: createDefaultSettings(),
        staff: createDefaultStaff(),
        assignments: {}
      };
      autoGeneratePeriod(false);
      showToast('Templat asal Hospital Baling telah dipulihkan.');
    });
  }

  function showToast(msg) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const div = document.createElement('div');
    div.className = 'toast';
    div.textContent = msg;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* -------------------- MULA SISTEM -------------------- */
  const loaded = loadState();
  state = loaded.state;
  bindEvents();
  if (loaded.needsSeed) {
    autoGeneratePeriod(false);
  } else {
    renderAll();
  }
})();
