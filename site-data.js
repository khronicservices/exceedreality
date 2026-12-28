(() => {
  "use strict";
  const PIN = "102938"; // Local editing gate only. Not secure authentication.
  const DEFAULT_EMAIL = "contact@exceedreality.org";
  const FORM_ENDPOINT = "https://formspree.io/f/xljnzrpk";
  const validId = /^(stats|about|socials|roster-[1-6]|foundation-[1-9]|sponsor-[1-3]|news-[1-5])$/;
  const textFields = new Set(["name","handle","role","description","profile","secondary","profileLabel","secondaryLabel","code","date","winnings","qualifications","wins","players","x","discord","tiktok","youtube","email"]);
  const plain = v => typeof v === "object" && v !== null && !Array.isArray(v);
  const media = v => typeof v === "string" && (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(v) && v.length <= 2800000 || /^https?:\/\//i.test(v) && v.length <= 4000 || /^\.?\/?assets\/[A-Za-z0-9_./%() -]+$/i.test(v) && !v.includes(".."));
  const clean = value => {
    if(!plain(value)) return {};
    const result = {};
    for (const [id,record] of Object.entries(value)) {
      if(!validId.test(id) || !plain(record)) continue;
      const item = {};
      for(const [key,v] of Object.entries(record)) {
        if(key === "image") { if(v === "" || media(v)) item.image = v; }
        else if(textFields.has(key) && typeof v === "string") item[key] = v.slice(0,key==="description"?10000:4000);
      }
      result[id] = item;
    }
    return result;
  };
  const merge = (...sets) => {
    const result={};
    for(const set of sets) for(const [id,record] of Object.entries(set)) result[id]={...(result[id]||{}),...record};
    return result;
  };
  let published={}, edits={}, unlocked=false, database=null;
  const oldKey = "exceed-reality:local:" + location.pathname.replace(/index\.html$/, "");
  const localKey = "edr:rebrand:" + location.pathname.replace(/index\.html$/, "");
  function openDb(){
    return new Promise((resolve,reject)=>{
      if(!window.indexedDB) return reject(new Error("IndexedDB unavailable"));
      const request=indexedDB.open("exceed-reality-editor-v3",1);
      request.onupgradeneeded=()=>request.result.createObjectStore("content");
      request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
      request.onblocked=()=>reject(new Error("Storage is blocked"));
    });
  }
  function readDb(){
    return new Promise((resolve,reject)=>{const tx=database.transaction("content","readonly"), req=tx.objectStore("content").get(localKey);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)});
  }
  function writeDb(data){
    return new Promise((resolve,reject)=>{const tx=database.transaction("content","readwrite");tx.objectStore("content").put(data,localKey);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)});
  }
  function readLocal(key){try{return JSON.parse(localStorage.getItem(key)||"{}")}catch{return {}}}
  async function persist(next){
    if(database){await writeDb(next);}
    else {localStorage.setItem(localKey,JSON.stringify(next));}
    edits=next;
  }
  const safeEmail = v => /^[-\w.+]+@[-\w.]+\.[a-z]+$/i.test(v||"")?v:DEFAULT_EMAIL;
  const normalizeEmail = values => {
    const s=values.socials;
    if(s && (!s.email || s.email==="exceedreality@outlook.com")) s.email=DEFAULT_EMAIL;
    return values;
  };
  const ready=(async()=>{
    let legacy={};
    try{const response=await fetch("./content.json",{cache:"no-cache"});if(response.ok)legacy=clean(await response.json())}catch{}
    published=normalizeEmail(merge(legacy,clean(window.EXCEED_CONTENT)));
    const previous=normalizeEmail(clean(readLocal(oldKey)));
    let current=clean(readLocal(localKey));
    try{database=await openDb();const stored=await readDb();if(stored!==undefined)current=clean(stored);else if(Object.keys(current).length||Object.keys(previous).length)await writeDb(merge(previous,current));}
    catch{database=null}
    edits=normalizeEmail(merge(previous,current));
  })();
  const get = () => normalizeEmail(merge(published,edits));
  const requireAdmin=()=>{if(!unlocked) throw new Error("Unlock admin mode first.")};
  async function save(id,record){requireAdmin();if(!validId.test(id))throw new Error("Invalid content entry.");const cleaned=clean({[id]:record})[id];if(!cleaned)throw new Error("Invalid content.");await persist({...edits,[id]:{...(get()[id]||{}),...cleaned}})}
  function download(){
    requireAdmin();
    const object=JSON.stringify(get(),null,2).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");
    const url=URL.createObjectURL(new Blob(["// Exceed Reality published content\nwindow.EXCEED_CONTENT = "+object+";\n"],{type:"text/javascript;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="content.js";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  async function importFile(file){
    requireAdmin();if(file.size>45000000)throw new Error("Content file is too large.");
    const raw=(await file.text()).trim();
    let data;
    if(raw.startsWith("{"))data=JSON.parse(raw);
    else {const match=raw.match(/^(?:\s*\/\/[^\n]*\n)*\s*window\.EXCEED_CONTENT\s*=\s*([\s\S]*?)\s*;?\s*$/);if(!match)throw new Error("Select an exported content.js or legacy content.json.");data=JSON.parse(match[1].replace(/;\s*$/,""));}
    if(!plain(data))throw new Error("Invalid content file.");
    await persist(merge(edits,clean(data)));
  }
  async function reset(){requireAdmin();await persist({});try{localStorage.removeItem(oldKey);localStorage.removeItem(localKey)}catch{}}
  function login(value){unlocked=String(value)===PIN;return unlocked}
  window.EDRData={ready,get,save,download,importFile,reset,login,logout:()=>{unlocked=false},isAdmin:()=>unlocked,media,safeEmail,DEFAULT_EMAIL,FORM_ENDPOINT};
})();
