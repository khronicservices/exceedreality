/* Exceed Reality — GitHub Pages data adapter.
   The PIN is a local preview gate, NOT authentication. The public site
   never writes to GitHub or receives any sensitive visitor data. */
(() => {
  "use strict";
  const ADMIN_CODE = "102938";
  const STORAGE_KEY = "exceed-reality:local:" + location.pathname.replace(/index\.html$/, "");
  let unlocked = false;
  let published = {};
  let local = {};
  try { local = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; }
  catch { local = {}; }
  const validId = /^(stats|about|socials|roster-[1-6]|foundation-[1-9]|sponsor-[1-3]|news-[1-5])$/;
  const validRecord = value => value && typeof value === "object" && !Array.isArray(value);
  function sanitize(value) {
    if (!validRecord(value)) return {};
    return Object.fromEntries(Object.entries(value).filter(([id, entry]) => validId.test(id) && validRecord(entry)).map(([id, entry]) => [id, Object.fromEntries(Object.entries(entry).filter(([k,v]) => typeof v === "string" && k !== "__proto__").map(([k,v]) => [k,v.slice(0,12000)]))]));
  }
  local = sanitize(local);
  const loaded = fetch("./content.json", {cache:"no-cache"})
    .then(res => res.ok ? res.json() : {})
    .then(data => { published = sanitize(data); })
    .catch(() => {});
  const merged = () => ({...published, ...local});
  const res = (data, status = 200) => new Response(JSON.stringify(data), {
    status, headers: {"Content-Type":"application/json"}
  });
  window.exceedRequest = async (options = {}) => {
    await loaded;
    if (!options.method || options.method === "GET")
      return res({data:merged(),admin:unlocked,messages:[]});
    let b;
    try { b = JSON.parse(options.body || "{}"); } catch { return res({error:"Invalid request."},400); }
    switch (b.action) {
      case "login":
        if (String(b.code) !== ADMIN_CODE) return res({error:"Incorrect admin code."},401);
        unlocked = true;
        return res({ok:true});
      case "logout":
        unlocked = false;
        return res({ok:true});
      case "save":
        if (!unlocked) return res({error:"Admin access required."},401);
        if (!validId.test(b.id) || !validRecord(b.data)) return res({error:"Invalid entry."},400);
        local[b.id] = sanitize({[b.id]:b.data})[b.id];
        try {localStorage.setItem(STORAGE_KEY,JSON.stringify(local));}
        catch {return res({error:"Browser storage is unavailable. Export content before closing the page."},500);}
        return res({ok:true});
      case "contact": {
        const name=String(b.name||"").trim(), email=String(b.email||"").trim(), message=String(b.message||"").trim();
        if (!name || !email.includes("@") || !message) return res({error:"Please complete all fields."},400);
        const configured = merged().socials?.email;
        const to = /^[-\w.+]+@[-\w.]+\.[a-z]+$/i.test(configured||"") ? configured : "exceedreality@outlook.com";
        location.href = "mailto:" + to + "?subject=" + encodeURIComponent("Exceed Reality inquiry from "+name) + "&body=" + encodeURIComponent("Name: "+name+"\nEmail: "+email+"\n\n"+message);
        return res({ok:true});
      }
      default: return res({error:"Unsupported action."},400);
    }
  };
  window.exceedExport = async () => {
    if(!unlocked) return;
    await loaded;
    const url=URL.createObjectURL(new Blob([JSON.stringify(merged(),null,2)+"\n"], {type:"application/json"}));
    const link=document.createElement("a");
    link.href=url; link.download="content.json";
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  window.exceedReset = async () => {
    if(!unlocked) return;
    local={};try{localStorage.removeItem(STORAGE_KEY)}catch{}
  };
})();
