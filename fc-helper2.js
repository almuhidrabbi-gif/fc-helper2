(()=>{const ID='alMuhidDock',SK='al_muhid_cfg_v1',TK='al_muhid_theme_v1';
let dock=document.getElementById(ID);if(dock){dock.style.display='flex';return;}

const DEF={
  bn:'',en:'',nid:'',faBn:'',faEn:'',moBn:'',moEn:'',mob:'',age:'',
  mar:'বিবাহিত',rel:'ইসলাম',
  ward:'ওয়ার্ড নং ০১',post:'2270',addr:'',
  own:'নিজ',bank:'সোনালী ব্যাংক',branch:'গৌরীপুর শাখা',
  clip:'',members:''
};
const ld=()=>{try{return{...DEF,...JSON.parse(localStorage[SK]||'{}')}}catch{return{...DEF}}};
const sv=v=>localStorage[SK]=JSON.stringify(v);

const bn2en=s=>String(s||'').replace(/[০-৯]/g,c=>'0123456789'['০১২৩৪৫৬৭৮৯'.indexOf(c)]);
const norm=s=>bn2en(s).replace(/\s+/g,' ').trim().toLowerCase();
const fire=e=>{['input','change','blur'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})))};

const labelOf=e=>{
  if(e.id){const l=document.querySelector(`label[for="${CSS.escape(e.id)}"]`);if(l)return l.innerText;}
  const w=e.closest('.form-group,.mb-3,.field,.row,div,tr');
  return w?.querySelector('label,.form-label')?.innerText||e.getAttribute('aria-label')||e.placeholder||e.name||'';
};
const findEl=(keys,sel='input,textarea,select')=>{
  const ks=(Array.isArray(keys)?keys:[keys]).map(norm);
  return[...document.querySelectorAll(sel)].find(e=>e.offsetParent!==null&&ks.some(k=>norm(labelOf(e)).includes(k)));
};
const setVal=(e,v)=>{
  if(!e||(v===undefined||v===null||v===''))return false;
  const p=e.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;
  const d=Object.getOwnPropertyDescriptor(p,'value');
  d?.set?d.set.call(e,String(v)):e.value=String(v);
  fire(e);return true;
};
const selOpt=(e,t)=>{
  if(!e||!t)return false;
  const trg=norm(t);
  if(e.tagName==='SELECT'){
    const o=[...e.options].find(x=>{const tx=norm(x.textContent);return tx===trg||tx.includes(trg);});
    if(o){e.value=o.value;fire(e);return true;}
    return false;
  }
  e.click();
  setTimeout(()=>{
    const m=[...document.querySelectorAll('[role="option"],li,.option,.dropdowconst parseClip=raw=>{
  const lines=String(raw||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const out={};
  for(const l of lines){
    const cl=bn2en(l);
    const val=l.split(/[:：]/).slice(1).join(':').trim();
    if(/বাংলা\s*নাম|নাম\s*\(বাংলা\)/i.test(l)&&val)out.bn=val;
    else if(/ইংরেজি\s*নাম|name/i.test(l)&&val)out.en=val;
    else if(/পিতার\s*নাম.*বাংলা/i.test(l)&&val)out.faBn=val;
    else if(/মাতার\s*নাম.*বাংলা/i.test(l)&&val)out.moBn=val;
    else if(/মোবাইল|ফোন/i.test(l)){const m=cl.match(/01\d{9}/);if(m)out.mob=m[0];}
    const nid=cl.match(/\b\d{10,17}\b/);
    if(nid&&!out.nid)out.nid=nid[0];
  }
  return out;
};

const status=msg=>{const s=dock?.querySelector('#amSt');if(s)s.textContent=msg;};

const fillStep1=c=>{
  if(c.bn)setVal(findEl(['সম্পূর্ণ নাম (বাংলা)','name_bn']),c.bn);
  if(c.en)setVal(findEl(['সম্পূর্ণ নাম (ইংরেজি)','name_en']),c.en);
  const nidEl=findEl(['জাতীয় পরিচিতি নম্বর','nid']);
  if(nidEl&&c.nid&&!nidEl.value.trim())setVal(nidEl,c.nid);
  selOpt(findEl(['লিঙ্গ'],'select,input'),'নারী');
};
const fillStep2=c=>{
  [['পিতার নাম (বাংলা)',c.faBn],['পিতার নাম (ইংরেজি)',c.faEn],['মাতার নাম (বাংলা)',c.moBn],['মাতার নাম (ইংরেজি)',c.moEn],['মোবাইল নম্বর',c.mob],['বয়স',c.age]]
    .forEach(([k,v])=>{if(v)setVal(findEl([k]),v);});
  selOpt(findEl(['বৈবাহিক অবস্থা'],'select,input'),c.mar);
  selOpt(findEl(['ধর্ম'],'select,input'),c.rel);
};
const fillStep4=c=>{
  selOpt(findEl(['ওয়ার্ড'],'select,input'),c.ward);
  setVal(findEl(['পোস্ট কোড'],'input'),c.post||'2270');
  if(c.addr)setVal(findEl(['গ্রাম/বাড়ি নং','গ্রাম'],'input,textarea'),c.addr);
};
const fillStep5=()=>{
  selOpt(findEl(['পরিবারে হিজড়া সদস্য সংখ্যা'],'select,input'),'0');
  selOpt(findEl(['প্রশিক্ষণ বা আর্থিক সুবিধা'],'select,input'),'না');
  selOpt(findEl(['মোবাইল ব্যাংকিং'],'select,input'),'কোন হিসাব খোলা নাই');
  ['বিদেশে বসবাসরত পরিবারের পুরুষ','বিদেশে বসবাসরত পরিবারের মহিলা','বিদেশে বসবাসরত পরিবারের হিজড়া']
    .forEach(k=>selOpt(findEl([k],'select,input'),'0'));
};
const fillStep6=c=>{
  selOpt(findEl(['অ্যাকাউন্টের মালিকানা'],'select,input'),c.own||'নিজ');
  selOpt(findEl(['ব্যাংকের নাম'],'select,input'),c.bank||'সোনালী ব্যাংক');
  setTimeout(()=>selOpt(findEl(['ব্যাংক শাখার নাম'],'select,input'),c.branch||'গৌরীপুর শাখা'),280);
};
const fillStep7=()=>{
  const dm={'ক্ষুদ্র নৃগোষ্ঠী':'না','অবস্থান':'পৌরসভা','মালিকানা':'নিজস্ব','পৃথক রান্নাঘর':'না','পৃথক খাবার ঘর':'না','ছাদ':'টিন/কাঠ','দেয়াল':'টিন/কাঠের','খাবার পানি':'টিউবওয়েল','জ্বালানি':'খড়/পাতা','এলপিজি':'০ কেজি','পায়খানা':'স্যানিটারি','বিদ্যুৎ':'জাতীয় গ্রিড','জমি':'০.৫০','বিদেশ থেকে অর্থ':'না','শ্রম':'অকৃষি','ডিজেল':'০ কেজি'};
  document.querySelectorAll('select').forEach(s=>{
    if(!s.offsetParent)return;
    const l=norm(labelOf(s));
    for(const[k,v]of Object.entries(dm))if(l.includes(norm(k))){selOpt(s,v);break;}
  });
  const cb=['ঢালাই','মাটি','মোবাইল ফোন','ঘড়ি','টিউবওয়েল','বৈদ্যুতিক পাখা'];
  document.querySelectorAll('input[type="checkbox"]').forEach(x=>{
    if(!x.offsetParent)return;
    const l=norm(labelOf(x)||x.parentElement?.innerText||'');
    if(cb.some(k=>l.includes(norm(k)))&&!x.checked){x.click();fire(x);}
  });
};
const fillStep8=c=>{
  const rows=bn2en(c.members||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(l=>({
    a:+(l.match(/\b\d{1,2}\b/)||[])[0]||null,
    g:/ছেলে|পুরুষ|male/i.test(l)?'পুরুষ':(/মেয়ে|নারী|female/i.test(l)?'নারী':null)
  }));
  const cards=[...document.querySelectorAll('div,section')].filter(e=>/সদস্য\s*-\s*\d+/.test(e.innerText||'')&&e.querySelector('select'));
  cards.forEach((cd,i)=>{
    const ss=[...cd.querySelectorAll('select')];
    const G=k=>ss.find(s=>norm(labelOf(s)).includes(norm(k)));
    const inc=[...cd.querySelectorAll('input')].find(x=>norm(labelOf(x)).includes('আয়'));
    if(i===0||/সদস্য\s*-\s*১/.test(cd.innerText)){
      selOpt(G('পেশা'),'গৃহিণী');selOpt(G('স্বাস্থ্য'),'কর্মক্ষম');setVal(inc,'0');
      const lit=G('পড়তে লিখতে');
      if(lit&&norm(lit.selectedOptions?.[0]?.textContent||'').includes('কোনোটিই'))selOpt(G('শিক্ষাগত যোগ্যতা'),'নিরক্ষর');
      clickNoRadios(cd);return;
    }
    const r=rows[i-1]||{};
    if(r.g)selOpt(G('লিঙ্গ'),r.g);
    selOpt(G('ধর্ম'),'ইসলাম');
    if(r.a!==null&&r.a<18)selOpt(G('বৈবাহিক'),'অবিবাহিত');
    if(r.a!==null&&r.a<5){
      selOpt(G('পড়তে লিখতে'),'কোনোটিই');
      selOpt(G('শিক্ষাগত যোগ্যতা'),'নিরক্ষর');
      selOpt(G('পেশা'),'প্রযোজ্য নয়');
      selOpt(G('স্বাস্থ্য'),'সম্পুর্ন অক্ষম');
      setVal(inc,'0');
    }
    clickNoRadios(cd);
  });
};
const fillStep9=()=>{
  [['খাদ্য ও পরিবারের ভরণপোষণ',1200],['চিকিৎসা',200],['সন্তানের শিক্ষা',100],['বাসস্থান নির্মাণ',200],['পোশাক/বস্ত্র',500],['আয়বর্ধক কর্মসূচি',100],['সঞ্চয়',100],['ঋণ পরিশোধ',100],['অন্যান্য',0]]
    .forEach(([k,v])=>setVal(findEl([k],'input'),v));
};const autoDetectFill=()=>{
  const c=ld(),T=document.body.innerText||'';
  if(/যাচাইকরণ/.test(T)&&/সম্পূর্ণ নাম/.test(T)){fillStep1(c);status('ধাপ ১ পূরণ হয়েছে');}
  else if(/ব্যক্তিগত তথ্য/.test(T)&&/বৈবাহিক অবস্থা/.test(T)){fillStep2(c);status('ধাপ ২ পূরণ হয়েছে');}
  else if(/ছবি ও সনাক্তকরণ/.test(T)){status('ধাপ ৩ স্কিপ (ম্যানুয়াল)');}
  else if(/যোগাযোগের তথ্য/.test(T)&&/পোস্ট কোড/.test(T)){fillStep4(c);status('ধাপ ৪ পূরণ হয়েছে');}
  else if(/বিস্তারিত/.test(T)&&/হিজড়া/.test(T)){fillStep5();status('ধাপ ৫ পূরণ হয়েছে');}
  else if(/ব্যাংক\/এমএফএস/.test(T)){fillStep6(c);status('ধাপ ৬ পূরণ হয়েছে');}
  else if(/যোগ্যতার অন্যান্য/.test(T)){fillStep7();status('ধাপ ৭ পূরণ হয়েছে');}
  else if(/সদস্য - ১/.test(T)){fillStep8(c);status('ধাপ ৮ পূরণ হয়েছে');}
  else if(/অর্থ ব্যবহার/.test(T)){fillStep9();status('ধাপ ৯ (২৫০০৳) পূরণ হয়েছে');}
  else status('ধাপ শনাক্ত হয়নি — নিচের বাটন ব্যবহার করুন');
};

dock=document.createElement('div');dock.id=ID;
dock.style.cssText='position:fixed;right:14px;bottom:14px;width:340px;max-width:94vw;min-width:240px;height:460px;min-height:46px;resize:both;overflow:hidden;z-index:999999;border-radius:12px;display:flex;flex-direction:column;box-shadow:0 16px 40px rgba(0,0,0,.45);font:12px/1.4 sans-serif';
dock.innerHTML=`
<div id="amHd" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;background:#1e3a8a;color:#fff;cursor:move;user-select:none">
  <b style="letter-spacing:.4px">AL MUHID</b>
  <div style="display:flex;gap:5px">
    <button id="amTh" title="Theme" style="border:0;border-radius:6px;padding:2px 7px;cursor:pointer;background:#3b82f6;color:#fff">🌓</button>
    <button id="amSz" title="Size" style="border:0;border-radius:6px;padding:2px 7px;cursor:pointer;background:#3b82f6;color:#fff">⤢</button>
    <button id="amMn" title="Minimize" style="border:0;border-radius:6px;padding:2px 7px;cursor:pointer;background:#3b82f6;color:#fff">−</button>
    <button id="amCl" title="Close" style="border:0;border-radius:6px;padding:2px 7px;cursor:pointer;background:#dc2626;color:#fff">✕</button>
  </div>
</div>
<div id="amTabs" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;padding:6px 8px;border-bottom:1px solid rgba(148,163,184,.25)">
  <button data-t="clip" class="amTab" style="padding:5px;border:0;border-radius:6px;cursor:pointer;font-weight:700">Quick</button>
  <button data-t="area" class="amTab" style="padding:5px;border:0;border-radius:6px;cursor:pointer;font-weight:700">Area/Bank</button>
  <button data-t="steps" class="amTab" style="padding:5px;border:0;border-radius:6px;cursor:pointer;font-weight:700">Steps</button>
</div>
<div id="amBd" style="padding:8px;overflow:auto;flex:1;display:flex;flex-direction:column;gap:6px">
  <div id="t-clip" style="display:flex;flex-direction:column;gap:5px">
    <button id="amAuto" style="background:#16a34a;color:#fff;border:0;padding:8px;border-radius:7px;font-weight:700;cursor:pointer">Auto-Fill Current Step</button>
    <textarea id="clip" rows="4" placeholder="কপি করা টেক্সট পেস্ট করুন..." style="width:100%;padding:6px;border-radius:6px;border:1px solid #64748b"></textarea>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
      <button id="amParse" style="background:#0284c7;color:#fff;border:0;padding:6px;border-radius:6px;cursor:pointer">Parse & Fill</button>
      <button id="amClear" style="background:#475569;color:#fff;border:0;padding:6px;border-radius:6px;cursor:pointer">Clear</button>
    </div>
    <input id="bn" placeholder="বাংলা নাম" style="padding:5px;border-radius:6px;border:1px solid #64748b">
    <input id="en" placeholder="ইংরেজি নাম" style="padding:5px;border-radius:6px;border:1px solid #64748b">
    <input id="nid" placeholder="NID (খালি থাকলে বসবে)" style="padding:5px;border-radius:6px;border:1px solid #64748b">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
      <input id="faBn" placeholder="পিতা (বাংলা)" style="padding:5px;border-radius:6px;border:1px solid #64748b">
      <input id="moBn" placeholder="মাতা (বাংলা)" style="padding:5px;border-radius:6px;border:1px solid #64748b">
    </div>
    <input id="mob" placeholder="মোবাইল নম্বর" style="padding:5px;border-radius:6px;border:1px solid #64748b">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:4px">
      <select id="mar" style="padding:5px;border-radius:6px"><option>বিবাহিত</option><option>অবিবাহিত</option></select>
      <select id="rel" style="padding:5px;border-radius:6px"><option>ইসলাম</option><option>হিন্দু</option></select>
    </div>
  </div>
  <div id="t-area" style="display:none;flex-direction:column;gap:5px">
    <select id="ward" style="padding:6px;border-radius:6px">${[...Array(9)].map((_,i)=>`<option>ওয়ার্ড নং ০${i+1}</option>`).join('')}</select>
    <input id="post" placeholder="পোস্ট কোড (2270)" style="padding:6px;border-radius:6px;border:1px solid #64748b">
    <input id="addr" placeholder="গ্রাম/বাড়ি নং" style="padding:6px;border-radius:6px;border:1px solid #64748b">
    <input id="own" placeholder="মালিকানা (নিজ)" style="padding:6px;border-radius:6px;border:1px solid #64748b">
    <input id="bank" placeholder="ব্যাংক (সোনালী ব্যাংক)" style="padding:6px;border-radius:6px;border:1px solid #64748b">
    <input id="branch" placeholder="শাখা (গৌরীপুর শাখা)" style="padding:6px;border-radius:6px;border:1px solid #64748b">
    <button id="amApplyArea" style="background:#0d9488;color:#fff;border:0;padding:7px;border-radius:7px;font-weight:700;cursor:pointer">Apply Step 4 & 6</button>
  </div>
  <div id="t-steps" style="display:none;flex-direction:column;gap:5px">
    <textarea id="members" rows="4" placeholder="সদস্য লিস্ট (যেমন: মেয়ে ১৬, ছেলে ৪)" style="width:100%;padding:6px;border-radius:6px;border:1px solid #64748b"></textarea>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
      <button id="s1" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 1</button>
      <button id="s2" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 2</button>
      <button id="s4" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 4</button>
      <button id="s5" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 5</button>
      <button id="s6" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 6</button>
      <button id="s7" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 7</button>
      <button id="s8" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 8</button>
      <button id="s9" style="padding:6px;border:0;border-radius:6px;background:#2563eb;color:#fff;cursor:pointer">Step 9 (2500)</button>
    </div>
  </div>
  <button id="amSave" style="background:#f59e0b;color:#111;border:0;padding:7px;border-radius:7px;font-weight:700;cursor:pointer">Save Local</button>
</div>
<div id="amSt" style="padding:5px 8px;font-size:11px;border-top:1px solid rgba(148,163,184,.25)">AL MUHID প্রস্তুত</div>`;
document.body.appendChild(dock);

const applyTheme=dark=>{
  localStorage[TK]=dark?'1':'0';
  dock.style.background=dark?'#0b1120':'#f8fafc';
  dock.style.color=dark?'#e2e8f0':'#0f172a';
  dock.style.border=dark?'1px solid #334155':'1px solid #cbd5e1';
  dock.querySelectorAll('input,select,textarea').forEach(i=>{
    i.style.background=dark?'#1e293b':'#fff';
    i.style.color=dark?'#f8fafc':'#0f172a';
  });
};
applyTheme(localStorage[TK]!=='0');

const syncInputs=()=>{const c=ld();for(const k in c){const i=dock.querySelector('#'+k);if(i)i.value=c[k];}};
const collectSave=()=>{const c=ld();for(const k in c){const i=dock.querySelector('#'+k);if(i)c[k]=i.value.trim();}sv(c);return c;};
syncInputs();

dock.querySelectorAll('.amTab').forEach(b=>b.onclick=()=>{
  const t=b.dataset.t;
  ['clip','area','steps'].forEach(x=>dock.querySelector('#t-'+x).style.display=x===t?'flex':'none');
});
dock.querySelector('#amAuto').onclick=autoDetectFill;
dock.querySelector('#amParse').onclick=()=>{
  const p=parseClip(dock.querySelector('#clip').value);
  const c=collectSave();Object.assign(c,p);sv(c);syncInputs();
  fillStep1(c);fillStep2(c);status('ক্লিপবোর্ড পার্স ও ফিল সম্পন্ন');
};
dock.querySelector('#amClear').onclick=()=>{dock.querySelector('#clip').value='';status('ক্লিয়ার হয়েছে');};
dock.querySelector('#amApplyArea').onclick=()=>{const c=collectSave();fillStep4(c);fillStep6(c);status('ধাপ ৪ ও ৬ প্রয়োগ হয়েছে');};
dock.querySelector('#amSave').onclick=()=>{collectSave();status('লোকাল সেটিংস সংরক্ষিত');};

dock.querySelector('#s1').onclick=()=>{fillStep1(collectSave());status('ধাপ ১ সম্পন্ন');};
dock.querySelector('#s2').onclick=()=>{fillStep2(collectSave());status('ধাপ ২ সম্পন্ন');};
dock.querySelector('#s4').onclick=()=>{fillStep4(collectSave());status('ধাপ ৪ সম্পন্ন');};
dock.querySelector('#s5').onclick=()=>{fillStep5();status('ধাপ ৫ সম্পন্ন');};
dock.querySelector('#s6').onclick=()=>{fillStep6(collectSave());status('ধাপ ৬ সম্পন্ন');};
dock.querySelector('#s7').onclick=()=>{fillStep7();status('ধাপ ৭ সম্পন্ন');};
dock.querySelector('#s8').onclick=()=>{fillStep8(collectSave());status('ধাপ ৮ সম্পন্ন');};
dock.querySelector('#s9').onclick=()=>{fillStep9();status('ধাপ ৯ সম্পন্ন');};

dock.querySelector('#amTh').onclick=()=>applyTheme(localStorage[TK]==='0');
let big=0;dock.querySelector('#amSz').onclick=()=>{big=!big;dock.style.width=big?'480px':'340px';dock.style.height=big?'630px':'460px';};
let min=0;dock.querySelector('#amMn').onclick=()=>{min=!min;dock.querySelector('#amBd').style.display=min?'none':'flex';dock.querySelector('#amTabs').style.display=min?'none':'grid';dock.style.height=min?'44px':'460px';};
dock.querySelector('#amCl').onclick=()=>dock.style.display='none';

let drag=0,dx=0,dy=0;const hd=dock.querySelector('#amHd');
hd.onmousedown=e=>{drag=1;dx=e.clientX-dock.offsetLeft;dy=e.clientY-dock.offsetTop;};
document.onmousemove=e=>{if(!drag)return;dock.style.left=Math.max(0,e.clientX-dx)+'px';dock.style.top=Math.max(0,e.clientY-dy)+'px';dock.style.right='auto';dock.style.bottom='auto';};
document.onmouseup=()=>drag=0;
})();
