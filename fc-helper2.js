(function () {
  'use strict';

  const WIDGET_ID = 'fc-helper2-widget';
  const OLD = document.getElementById(WIDGET_ID);
  if (OLD) OLD.remove();

  // ================= ডিফল্ট কনফিগারেশন ও প্রিসেট =================
  const DEFAULT_CFG = {
    theme: 'oled', // 'oled' | 'sage'
    postCode: '2270',
    village: '',
    ward: '',
    bankBranch: 'গৌরীপুর শাখা',
    sameAddress: true,
    agreeTerms: true,
    // অর্থ ব্যবহার (মোট সর্বোচ্চ ২৫০০ টাকা)
    useFood: '1500',
    useMedical: '500',
    useEdu: '500',
    useHouse: '0',
    useCloth: '0',
    useIncome: '0',
    useSaving: '0',
    useLoan: '0',
    useOther: '0',
  };

  function loadCfg() {
    try {
      return { ...DEFAULT_CFG, ...JSON.parse(localStorage.getItem('fc_helper2_cfg') || '{}') };
    } catch {
      return { ...DEFAULT_CFG };
    }
  }
  function saveCfg(c) {
    localStorage.setItem('fc_helper2_cfg', JSON.stringify(c));
  }
  let cfg = loadCfg();

  const GEMINI_PROMPT = `Extract details from the uploaded Bangladeshi NID or Birth Certificate image(s).
Return in this EXACT plaintext format for each person:

নাম: [Bangla Name]
Name: [ENGLISH NAME IN ALL CAPS]
পিতা: [Father Name in Bangla]
মাতা: [Mother Name in Bangla]
জন্ম তারিখ: [DD/MM/YYYY]
NID: [English digits]`;
// ================= Vue / Vuetify হেল্পার ফাংশন =================
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function setVal(el, val) {
    if (!el || val === undefined || val === null || val === '') return false;
    el.focus();
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
    if (setter) setter.call(el, String(val));
    else el.value = String(val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    el.blur();
    return true;
  }

  function setCheck(id, state = true) {
    const el = document.getElementById(id);
    if (!el) return false;
    if (el.checked !== state) el.click();
    return true;
  }

  async function selectVuetify(inputId, queryText) {
    const input = document.getElementById(inputId);
    if (!input || !queryText) return false;
    const slot = input.closest('.v-input__slot');
    if (slot) slot.click();
    else input.click();
    await sleep(220);

    if (!input.readOnly) {
      setVal(input, queryText);
      await sleep(300);
    }
    const items = Array.from(document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-select-list .v-list-item'));
    const match = items.find((i) => i.innerText.trim().toLowerCase().includes(queryText.trim().toLowerCase()));
    if (match) {
      match.click();
      await sleep(150);
      return true;
    }
    return false;
  }

  // ================= বাংলা/ইংরেজি NID ও Google Lens পার্সার =================
  function parseText(raw) {
    const bnToEn = (s) => s.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d));
    const text = bnToEn(raw || '');
    const grab = (re) => {
      const m = text.match(re);
      return m ? m[1].trim() : '';
    };
    return {
      nameBn: grab(/(?:^|\n)\s*নাম\s*[:\-]\s*(.+)/i),
      nameEn: grab(/(?:^|\n)\s*Name\s*[:\-]\s*(.+)/i).toUpperCase(),
      fatherBn: grab(/(?:^|\n)\s*(?:পিতা|পিতার নাম|Father)\s*[:\-]\s*(.+)/i),
      motherBn: grab(/(?:^|\n)\s*(?:মাতা|মাতার নাম|Mother)\s*[:\-]\s*(.+)/i),
      dob: grab(/(?:জন্ম\s*তারিখ|DOB|Date of Birth)\s*[:\-]\s*(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i).replace(/-/g, '/'),
      nid: grab(/(?:NID|জন্মনিবন্ধন|আইডি)\s*[:\-]\s*(\d{10,17})/i) || grab(/\b(\d{17}|\d{13}|\d{10})\b/),
      mobile: grab(/(?:মোবাইল|Mobile|Phone)\s*[:\-]\s*(01\d{9})/i) || grab(/\b(01[3-9]\d{8})\b/),
    };
  }
// ================= উইজেট CSS =================
  const style = document.createElement('style');
  style.textContent = `
    #${WIDGET_ID} {
      position: fixed; top: 64px; right: 16px; width: 325px; z-index: 999999;
      font-family: 'Segoe UI', system-ui, sans-serif; border-radius: 12px;
      box-shadow: 0 12px 32px rgba(0,0,0,0.4); overflow: hidden;
      font-size: 12px;
    }
    #${WIDGET_ID}.theme-oled { background: #0f172a; color: #e2e8f0; border: 1px solid #334155; }
    #${WIDGET_ID}.theme-sage { background: #f2f7f4; color: #1e293b; border: 1px solid #8fa998; }
    .am-head {
      display: flex; align-items: center; justify-content: space-between;
      padding: 8px 12px; background: #1c3b68; color: #fff; cursor: move; user-select: none;
    }
    .am-title { font-weight: 700; font-size: 13px; letter-spacing: 0.3px; }
    .am-icon {
      background: transparent; border: none; color: #fff; cursor: pointer;
      font-size: 14px; padding: 2px 6px; border-radius: 4px;
    }
    .am-icon:hover { background: rgba(255,255,255,0.2); }
    .am-body { padding: 10px; display: flex; flex-direction: column; gap: 7px; max-height: 78vh; overflow-y: auto; }
    .am-row { display: flex; gap: 6px; }
    .am-ta, .am-in {
      width: 100%; box-sizing: border-box; border-radius: 6px; padding: 6px 8px;
      font-size: 12px; border: 1px solid #475569; outline: none;
    }
    .am-ta { height: 82px; resize: vertical; }
    .theme-oled .am-ta, .theme-oled .am-in { background: #1e293b; color: #f8fafc; border-color: #475569; }
    .theme-sage .am-ta, .theme-sage .am-in { background: #fff; color: #0f172a; border-color: #cbd5e1; }
    .am-btn {
      flex: 1; padding: 7px 8px; border: none; border-radius: 6px; font-size: 11.5px;
      font-weight: 600; cursor: pointer; transition: filter 0.15s;
    }
    .am-btn:hover { filter: brightness(1.08); }
    .am-blue { background: #1976d2; color: #fff; }
    .am-green { background: #16a34a; color: #fff; }
    .am-amber { background: #d97706; color: #fff; }
    .am-gray { background: #334155; color: #f1f5f9; }
    .theme-sage .am-gray { background: #dbe7df; color: #1e293b; }
    .am-lbl { font-size: 11px; opacity: 0.85; display: block; margin-bottom: 2px; }
    .am-status {
      font-size: 11px; text-align: center; padding: 4px 8px; border-radius: 6px;
      background: rgba(25,118,210,0.2); font-weight: 600;
    }
    .am-hide { display: none !important; }
    .am-sec-title { font-size: 11px; font-weight: 700; opacity: 0.75; margin-top: 2px; }
  `;
  document.head.appendChild(style);
// ================= উইজেট HTML তৈরি =================
  const root = document.createElement('div');
  root.id = WIDGET_ID;
  root.className = cfg.theme === 'sage' ? 'theme-sage' : 'theme-oled';
  root.innerHTML = `
    <div class="am-head" id="am-drag">
      <div class="am-title">⚡ AL MUHID Autofill</div>
      <div>
        <button class="am-icon" id="am-btn-set" title="সেটিংস">⚙️</button>
        <button class="am-icon" id="am-btn-min" title="মিনিমাইজ">−</button>
        <button class="am-icon" id="am-btn-close" title="বন্ধ করুন">×</button>
      </div>
    </div>

    <div class="am-body" id="am-main">
      <div class="am-row">
        <button class="am-btn am-amber" id="am-copy-p">📋 Prompt কপি</button>
        <button class="am-btn am-gray" id="am-paste">Paste</button>
        <button class="am-btn am-gray" id="am-clear">Clear</button>
      </div>

      <textarea class="am-ta" id="am-raw" placeholder="Gemini বা Google Lens থেকে কপি করা টেক্সট এখানে পেস্ট করুন..."></textarea>

      <div class="am-sec-title">ধাপ অনুযায়ী অটোফিল</div>
      <button class="am-btn am-blue" id="am-p1">১. যাচাইকরণ (নাম, NID, জন্ম তারিখ)</button>
      <div class="am-row">
        <button class="am-btn am-blue" id="am-p2">২. ব্যক্তিগত তথ্য</button>
        <button class="am-btn am-green" id="am-p4">৪. যোগাযোগ ও ঠিকানা</button>
      </div>
      <div class="am-row">
        <button class="am-btn am-green" id="am-p5">৫. ব্যাংক শাখা</button>
        <button class="am-btn am-green" id="am-p9">৯. অর্থ ব্যবহার (২৫০০)</button>
      </div>
      <button class="am-btn am-gray" id="am-p11">১১. সম্মতি ও ঘোষণা চেক করুন</button>
      <button class="am-btn am-amber" id="am-fill-all">🚀 সব ভিজিবল প্যানেল অটোফিল করুন</button>

      <div class="am-status" id="am-status">প্রস্তুত</div>
    </div>

    <div class="am-body am-hide" id="am-settings">
      <div>
        <span class="am-lbl">থিম</span>
        <div class="am-row">
          <button class="am-btn am-gray" id="am-t-oled">Carbon OLED</button>
          <button class="am-btn am-gray" id="am-t-sage">Material Sage</button>
        </div>
      </div>
      <div><span class="am-lbl">পোস্ট কোড</span><input class="am-in" id="am-c-post" value="${cfg.postCode}"></div>
      <div><span class="am-lbl">গ্রাম/বাড়ি নং</span><input class="am-in" id="am-c-vil" value="${cfg.village}" placeholder="যেমন: গৌরীপুর"></div>
      <div><span class="am-lbl">ওয়ার্ড</span><input class="am-in" id="am-c-ward" value="${cfg.ward}" placeholder="যেমন: ওয়ার্ড ০১"></div>
      <div><span class="am-lbl">ব্যাংক শাখার নাম</span><input class="am-in" id="am-c-br" value="${cfg.bankBranch}"></div>
      <div class="am-row">
        <div style="flex:1"><span class="am-lbl">খাদ্য</span><input class="am-in" id="am-c-food" type="number" value="${cfg.useFood}"></div>
        <div style="flex:1"><span class="am-lbl">চিকিৎসা</span><input class="am-in" id="am-c-med" type="number" value="${cfg.useMedical}"></div>
        <div style="flex:1"><span class="am-lbl">শিক্ষা</span><input class="am-in" id="am-c-edu" type="number" value="${cfg.useEdu}"></div>
      </div>
      <div class="am-row">
        <button class="am-btn am-green" id="am-save">সেভ করুন</button>
        <button class="am-btn am-gray" id="am-back">ফিরে যান</button>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const statusEl = document.getElementById('am-status');
  const setStatus = (m) => { statusEl.textContent = m; };
// ================= ড্র্যাগ ও UI কন্ট্রোল =================
  const drag = document.getElementById('am-drag');
  let dragging = false, dx = 0, dy = 0;
  drag.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'BUTTON') return;
    dragging = true;
    dx = e.clientX - root.getBoundingClientRect().left;
    dy = e.clientY - root.getBoundingClientRect().top;
  });
  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    root.style.left = `${e.clientX - dx}px`;
    root.style.top = `${e.clientY - dy}px`;
    root.style.right = 'auto';
  });
  document.addEventListener('mouseup', () => { dragging = false; });

  const mainV = document.getElementById('am-main');
  const setV = document.getElementById('am-settings');

  document.getElementById('am-btn-close').onclick = () => root.remove();
  document.getElementById('am-btn-min').onclick = () => {
    const hidden = mainV.classList.contains('am-hide') && setV.classList.contains('am-hide');
    if (hidden) mainV.classList.remove('am-hide');
    else { mainV.classList.add('am-hide'); setV.classList.add('am-hide'); }
  };
  document.getElementById('am-btn-set').onclick = () => {
    mainV.classList.toggle('am-hide');
    setV.classList.toggle('am-hide');
  };
  document.getElementById('am-back').onclick = () => {
    setV.classList.add('am-hide');
    mainV.classList.remove('am-hide');
  };

  document.getElementById('am-t-oled').onclick = () => { cfg.theme = 'oled'; root.className = 'theme-oled'; saveCfg(cfg); };
  document.getElementById('am-t-sage').onclick = () => { cfg.theme = 'sage'; root.className = 'theme-sage'; saveCfg(cfg); };

  document.getElementById('am-save').onclick = () => {
    cfg.postCode = document.getElementById('am-c-post').value.trim();
    cfg.village = document.getElementById('am-c-vil').value.trim();
    cfg.ward = document.getElementById('am-c-ward').value.trim();
    cfg.bankBranch = document.getElementById('am-c-br').value.trim();
    cfg.useFood = document.getElementById('am-c-food').value.trim() || '0';
    cfg.useMedical = document.getElementById('am-c-med').value.trim() || '0';
    cfg.useEdu = document.getElementById('am-c-edu').value.trim() || '0';
    saveCfg(cfg);
    setStatus('সেটিংস সেভ হয়েছে!');
    setV.classList.add('am-hide');
    mainV.classList.remove('am-hide');
  };

  document.getElementById('am-copy-p').onclick = async () => {
    await navigator.clipboard.writeText(GEMINI_PROMPT);
    setStatus('Prompt কপি হয়েছে!');
  };
  document.getElementById('am-paste').onclick = async () => {
    try {
      document.getElementById('am-raw').value = await navigator.clipboard.readText();
      setStatus('টেক্সট পেস্ট হয়েছে');
    } catch { setStatus('পেস্ট অনুমতি দিন'); }
  };
  document.getElementById('am-clear').onclick = () => {
    document.getElementById('am-raw').value = '';
    setStatus('ক্লিয়ার হয়েছে');
  };
// ================= প্যানেলভিত্তিক অটোফিল লজিক =================
  async function fillPanel1() {
    const d = parseText(document.getElementById('am-raw').value);
    if (d.nameBn) setVal(document.getElementById('input-105'), d.nameBn);
    if (d.nameEn) setVal(document.getElementById('input-107'), d.nameEn);
    if (d.nid) setVal(document.getElementById('input-109'), d.nid);
    if (d.dob) setVal(document.getElementById('input-115'), d.dob);
    setStatus(`প্যানেল ১: ${d.nameEn || d.nameBn || 'ফিল হয়েছে'}`);
  }

  async function fillPanel2() {
    const d = parseText(document.getElementById('am-raw').value);
    if (d.fatherBn) setVal(document.getElementById('input-132'), d.fatherBn);
    if (d.motherBn) setVal(document.getElementById('input-136'), d.motherBn);
    if (d.mobile) setVal(document.getElementById('input-140'), d.mobile);
    setStatus('প্যানেল ২: ব্যক্তিগত তথ্য ফিল হয়েছে');
  }

  async function fillPanel4() {
    if (cfg.ward) await selectVuetify('input-462', cfg.ward);
    if (cfg.postCode) setVal(document.getElementById('input-202'), cfg.postCode);
    if (cfg.village) setVal(document.getElementById('input-206'), cfg.village);
    if (cfg.sameAddress) setCheck('input-208', true);
    else {
      if (cfg.postCode) setVal(document.getElementById('input-225'), cfg.postCode);
      if (cfg.village) setVal(document.getElementById('input-229'), cfg.village);
    }
    setStatus('প্যানেল ৪: যোগাযোগের ঠিকানা ফিল হয়েছে');
  }

  async function fillPanel5() {
    if (cfg.bankBranch) {
      const ok = await selectVuetify('input-250', cfg.bankBranch);
      setStatus(ok ? `ব্যাংক শাখা: ${cfg.bankBranch}` : 'ব্যাংক শাখার ড্রপডাউন মেলেনি');
    }
  }

  function fillPanel9() {
    const map = [
      ['input-421', cfg.useFood],
      ['input-422', cfg.useMedical],
      ['input-423', cfg.useEdu],
      ['input-424', cfg.useHouse],
      ['input-425', cfg.useCloth],
      ['input-426', cfg.useIncome],
      ['input-427', cfg.useSaving],
      ['input-428', cfg.useLoan],
      ['input-429', cfg.useOther],
    ];
    let total = 0;
    map.forEach(([id, v]) => {
      const n = Math.max(0, parseInt(v || '0', 10));
      if (total + n <= 2500) {
        setVal(document.getElementById(id), n);
        total += n;
      } else {
        setVal(document.getElementById(id), 0);
      }
    });
    setStatus(`প্যানেল ৯: মোট ${total} টাকা ফিল হয়েছে`);
  }

  function fillPanel11() {
    setCheck('input-446', true);
    setStatus('প্যানেল ১১: সম্মতি ও ঘোষণা চেক হয়েছে');
  }

  document.getElementById('am-p1').onclick = fillPanel1;
  document.getElementById('am-p2').onclick = fillPanel2;
  document.getElementById('am-p4').onclick = fillPanel4;
  document.getElementById('am-p5').onclick = fillPanel5;
  document.getElementById('am-p9').onclick = fillPanel9;
  document.getElementById('am-p11').onclick = fillPanel11;

  document.getElementById('am-fill-all').onclick = async () => {
    await fillPanel1();
    await fillPanel2();
    await fillPanel4();
    await fillPanel5();
    fillPanel9();
    fillPanel11();
    setStatus('সব ভিজিবল প্যানেল অটোফিল সম্পন্ন!');
  };
})();


