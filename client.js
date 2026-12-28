(() => {
  "use strict";
  const D=window.EDRData;
  const pages=["Home","Roster","Foundation","Sponsors","Contact"];
  const pageNames=Object.fromEntries(pages.map(p=>[p.toLowerCase(),p]));
  const slots=(prefix,count)=>Array.from({length:count},(_,i)=>prefix+"-"+(i+1));
  const groups={Roster:slots("roster",6),Foundation:slots("foundation",9),Sponsors:slots("sponsor",3),News:slots("news",5)};
  const defaultAbout="Exceed Reality is a competitive esports organization built around ambition, teamwork, and the pursuit of excellence. Our mission is to create a home for players who push beyond their limits.";
  const fields={
    roster:[["name","Player name"],["handle","Handle"],["role","Role"],["profile","Profile URL"],["profileLabel","Profile button name"],["secondary","Second profile URL"],["secondaryLabel","Second button name"]],
    foundation:[["name","Name"],["handle","Handle"],["role","Role"],["profile","Profile URL"],["profileLabel","Profile button name"],["secondary","Second profile URL (optional)"],["secondaryLabel","Second button name"]],
    sponsor:[["name","Sponsor name"],["description","Description"],["profile","Website URL"],["profileLabel","Website button name"],["secondary","Second URL (optional)"],["secondaryLabel","Second button name"],["code","Discount code"]],
    news:[["name","News title"],["description","Update"],["date","Date"]],
    stats:[["winnings","Winnings"],["qualifications","Championship qualifications"],["wins","Championship wins"],["players","Player count"]],
    about:[["description","About Exceed Reality"]],
    socials:[["x","X URL"],["discord","Discord URL"],["tiktok","TikTok URL"],["youtube","YouTube URL"],["email","Contact email"]]
  };
  const main=document.querySelector("#main"), footer=document.querySelector("#footer"), dialog=document.querySelector("#admin-dialog"), adminBody=document.querySelector("#admin-body"), heading=document.querySelector("#admin-heading");
  const searchPanel=document.querySelector("#search-panel"), searchInput=document.querySelector("#search-input"), searchResults=document.querySelector("#search-results");
  const menu=document.querySelector("#navigation"), menuToggle=document.querySelector("#menu-toggle");
  let page="home",observer=null,toastTimer=null,draftImage="",photoBusy=false,editingId=null;
  const e=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
  const val=(d,k,fallback="")=>d?.[k]??fallback;
  const safeURL=value=>{try{const u=new URL(value);return u.protocol==="https:"?u.href:""}catch{return ""}};
  const safeImage=value=>D.media(value)?value:"";
  const label=id=>({"stats":"Team statistics","about":"About us","socials":"Social links"}[id]||id.replace(/^sponsor-/,"partner-").replace("-"," "));
  const edit=id=>D.isAdmin()?'<button class="edit-inline" type="button" data-edit="'+e(id)+'">Edit</button>':"";
  const brand=()=>'<a class="brand" href="#home" aria-label="Exceed Reality home"><img src="./assets/logo.png" alt=""><span>EXCEED<span>REALITY</span></span></a>';
  const data=()=>D.get();
  const contactEmail=()=>D.safeEmail(data().socials?.email || D.DEFAULT_EMAIL);
  const buttonLink=(url,title)=>{const link=safeURL(url);return link?'<a class="button secondary" href="'+e(link)+'" target="_blank" rel="noopener noreferrer">'+e(title)+'</a>':""};
  function makeCards(group,home=false){
    const d=data(),ids=home&&!D.isAdmin()?groups[group].filter(id=>d[id]?.name):groups[group];
    if(!ids.length)return '<div class="empty-state" data-reveal><img src="./assets/logo.png" alt=""><span>No news has been published yet.</span></div>';
    return '<div class="cards">'+ids.map(id=>{
      const v=d[id]||{}, has=!!v.name;
      const fallback=group==="Roster"?"Open player slot":group==="Foundation"?"Open staff slot":group==="Sponsors"?"Partner slot":"Awaiting update";
      const meta=group==="News"?v.date||"Update":v.role||(group==="Roster"?"Player":group==="Foundation"?"Staff":"Partner");
      const src=safeImage(v.image);
      const links=(has?buttonLink(v.profile,v.profileLabel|| (group==="Sponsors"?"Visit website":"View profile"))+buttonLink(v.secondary,v.secondaryLabel||"Second profile"):"");
      return '<article class="card '+(has?"":"empty")+'" data-reveal>'+edit(id)+'<div class="card-image">'+(src?'<img loading="lazy" src="'+e(src)+'" alt="'+e(v.name||fallback)+'">':'<img class="placeholder" src="./assets/logo.png" alt="">')+'</div><div class="card-body"><span class="meta">'+e(meta)+'</span><h3>'+e(v.name||fallback)+'</h3>'+(v.handle?'<p>'+e(v.handle)+'</p>':"")+(v.description?'<p>'+e(v.description)+'</p>':"")+(links?'<div class="card-links">'+links+'</div>':"")+(v.code?'<button class="copy-code" data-copy="'+e(v.code)+'"><span>'+e(v.code)+'</span><span>Copy code</span></button>':"")+'</div></article>';
    }).join("")+'</div>';
  }
  const pageHero=(title,desc)=>'<section class="page-hero"><div class="page-hero-inner"><span class="eyebrow">Exceed Reality</span><h1>'+e(title)+'</h1><p>'+e(desc)+'</p></div></section>';
  function home(){
    const d=data();const metrics=[["Winnings","winnings"],["Championship qualifications","qualifications"],["Championship wins","wins"],["Player count","players"]];
    return '<section class="hero"><div class="hero-art" aria-hidden="true"></div><div class="hero-inner"><div class="hero-copy"><span class="hero-label">EXCEED REALITY ESPORTS</span><h1><span>EXCEED</span><span class="gradient">REALITY</span></h1><p>Beyond limits. Beyond expectations.</p><div class="hero-buttons"><a class="button primary" href="#roster">View roster</a><a class="button secondary" href="#foundation">Our foundation</a></div></div></div><button class="scroll-cue" data-action="explore" aria-label="Scroll to team statistics"><i aria-hidden="true"></i>Explore</button></section><section class="stats" id="team-stats"><div class="stats-inner">'+edit("stats")+metrics.map(([title,key])=>'<div class="stat" data-reveal><strong>'+e(d.stats?.[key]||(key==="players"?groups.Roster.filter(id=>d[id]?.name).length:"—"))+'</strong><span>'+e(title)+'</span></div>').join("")+'</div></section><section class="section about"><div class="about-copy" data-reveal><span class="eyebrow">About us</span><h2>Redefining the standard.</h2><p>'+e(d.about?.description||defaultAbout)+'</p><a class="text-link" href="#foundation">Meet the foundation</a>'+edit("about")+'</div><div class="about-art" data-reveal><img src="./assets/logo.png" alt="Exceed Reality emblem"></div></section><section class="section news"><div class="section-title" data-reveal><h2>Latest news</h2>'+(D.isAdmin()?'<button class="button secondary" data-edit="news-1">Manage news</button>':"")+'</div>'+makeCards("News",true)+'</section>';
  }
  function contact(){
    return pageHero("Contact us","Get in touch about partnerships, competition, or community.")+'<section class="section contact-grid"><div class="contact-info" data-reveal><span class="eyebrow">Contact</span><h2>Let’s connect.</h2><p>For business inquiries, partnerships, and other opportunities.</p><a href="mailto:'+e(contactEmail())+'">'+e(contactEmail())+'</a></div><form id="contact-form" class="contact-form" data-reveal action="'+e(D.FORM_ENDPOINT)+'" method="POST"><h2>Send a message</h2><div class="field"><label for="contact-name">Name</label><input id="contact-name" name="name" autocomplete="name" required maxlength="100"></div><div class="field"><label for="contact-email">Email</label><input id="contact-email" type="email" name="email" autocomplete="email" required maxlength="200"></div><div class="field"><label for="contact-message">Message</label><textarea id="contact-message" name="message" rows="6" required maxlength="4000"></textarea></div><div class="honey" aria-hidden="true"><label>Leave this empty<input name="_gotcha" tabindex="-1" autocomplete="off"></label></div><input type="hidden" name="_subject" value="Exceed Reality website inquiry"><button class="button primary" type="submit">Send message</button><p class="form-message" role="status" aria-live="polite"></p></form></section>';
  }
  function renderFooter(){
    const socials=data().socials||{}, links=[["X","x"],["Discord","discord"],["TikTok","tiktok"],["YouTube","youtube"]];
    footer.innerHTML='<div class="footer-inner"><div>'+brand()+'<p>Competitive esports organization.</p></div><div class="footer-links"><h3>Explore</h3>'+pages.map(p=>'<a href="#'+p.toLowerCase()+'">'+e(p)+'</a>').join("")+'</div><div class="footer-links"><h3>Connect</h3>'+links.map(([name,key])=>safeURL(socials[key])?'<a target="_blank" rel="noopener noreferrer" href="'+e(safeURL(socials[key]))+'">'+e(name)+'</a>':"").join("")+'<a href="mailto:'+e(contactEmail())+'">Email us</a></div></div><div class="foot-bottom"><span>© '+new Date().getFullYear()+' Exceed Reality</span><button data-action="admin" type="button">'+(D.isAdmin()?"Admin dashboard":"Admin mode")+'</button></div>';
  }
  function bindContact(){
    const form=document.querySelector("#contact-form");if(!form)return;
    form.addEventListener("submit",async ev=>{
      ev.preventDefault();const btn=form.querySelector("button[type=submit]"),status=form.querySelector(".form-message");
      if(btn.disabled)return;btn.disabled=true;btn.textContent="Sending…";status.className="form-message";status.textContent="";
      try{
        const response=await fetch(D.FORM_ENDPOINT,{method:"POST",body:new FormData(form),headers:{"Accept":"application/json"}});
        const result=await response.json().catch(()=>({}));
        if(!response.ok||result.ok===false)throw new Error(result.errors?.map(item=>item.message).join(" ")||"Your message could not be sent. Please try again.");
        form.reset();status.textContent="Thank you. Your message has been sent.";status.classList.add("success");
      }catch(err){status.textContent=err.message||"Unable to send. Please email "+contactEmail()+" directly.";status.classList.add("error")}
      finally{btn.disabled=false;btn.textContent="Send message"}
    });
  }
  function reveal(){
    observer?.disconnect();if(matchMedia("(prefers-reduced-motion: reduce)").matches||!window.IntersectionObserver)return;
    observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("visible");observer.unobserve(entry.target)}}),{threshold:.06,rootMargin:"0px 0px 85px 0px"});
    document.querySelectorAll("[data-reveal]").forEach((node,index)=>{node.classList.add("reveal");node.style.setProperty("--delay",(index%3)*70+"ms");observer.observe(node)});
  }
  function render(animate=false){
    const oldScroll=window.scrollY;
    if(page==="home")main.innerHTML=home();
    else if(page==="contact")main.innerHTML=contact();
    else{
      const group=pageNames[page];
      const desc=page==="roster"?"The players representing Exceed Reality.":page==="foundation"?"Meet the people building Exceed Reality behind the scenes.":"The brands that power our journey.";
      main.innerHTML=pageHero(group,desc)+'<section class="section listing">'+makeCards(group)+'</section>';
    }
    document.querySelectorAll("#navigation a").forEach(a=>{const active=a.hash==="#"+page;a.classList.toggle("active",active);if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});
    document.title=(page==="home"?"Exceed Reality | Esports":pageNames[page]+" | Exceed Reality");renderFooter();bindContact();reveal();
    if(animate){main.style.animation="none";void main.offsetWidth;main.style.animation="";scrollTo({top:0,behavior:"instant"})}
    else if(oldScroll)scrollTo({top:oldScroll,behavior:"instant"});
    updateScroll();
  }
  function navigate(){
    const name=location.hash.slice(1).toLowerCase();
    if(name==="main")return;
    page=pageNames[name]?name:"home";render(true);menu.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");searchPanel.hidden=true;
  }
  let scrollFrame=0;
  function updateScroll(){
    const doc=document.documentElement;const max=Math.max(1,doc.scrollHeight-innerHeight), y=scrollY;
    doc.style.setProperty("--progress",String(Math.min(1,y/max)));doc.style.setProperty("--parallax",matchMedia("(prefers-reduced-motion: reduce)").matches?"0px":Math.min(y*.14,80)+"px");doc.classList.toggle("scrolled",y>20);scrollFrame=0;
  }
  const scheduleScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateScroll)};
  function toast(msg){const node=document.querySelector("#toast");node.textContent=msg;node.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{node.hidden=true},4500)}
  function search(){
    const q=searchInput.value.trim().toLowerCase(), matches=[];
    for(const p of pages)if(!q||p.toLowerCase().includes(q))matches.push([p,p.toLowerCase()]);
    if(q)for(const [id,v] of Object.entries(data()))if(v.name?.toLowerCase().includes(q))matches.push([v.name,id.startsWith("roster")?"roster":id.startsWith("foundation")?"foundation":id.startsWith("sponsor")?"sponsors":"home"]);
    searchResults.innerHTML=matches.length?matches.map(([name,route])=>'<a class="search-result" href="#'+route+'">'+e(name)+'</a>').join(""):'<p>No matching results.</p>';
  }
  function openAdmin(){if(!dialog.open)dialog.showModal();document.body.style.overflow="hidden";if(D.isAdmin())dashboard();else loginScreen()}
  function closeAdmin(){dialog.close()}
  dialog.addEventListener("close",()=>{document.body.style.overflow="";editingId=null});
  dialog.addEventListener("click",ev=>{if(ev.target===dialog){const r=dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)closeAdmin()}});
  function loginScreen(){
    heading.textContent="Admin access";adminBody.innerHTML='<p class="admin-description">Enter your local editing code to manage your site content.</p><form id="login-form"><div class="field"><label for="admin-pin">Admin code</label><input id="admin-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="6" required></div><button class="button primary" type="submit">Unlock admin</button><p id="login-error" class="editor-status error" role="alert"></p></form>';
    document.querySelector("#login-form").addEventListener("submit",ev=>{ev.preventDefault();if(D.login(document.querySelector("#admin-pin").value)){render();dashboard();toast("Admin mode enabled.")}else document.querySelector("#login-error").textContent="Incorrect admin code."});
  }
  function dashboard(){
    editingId=null;heading.textContent="Admin dashboard";const d=data();
    const grid=(name,ids)=>'<div class="admin-group"><h3>'+e(name)+'</h3><div class="admin-grid">'+ids.map(id=>'<button type="button" class="admin-item" data-edit="'+e(id)+'" title="'+e(d[id]?.name||label(id))+'">'+e(d[id]?.name||label(id).replace(/^\w/,c=>c.toUpperCase()))+'</button>').join("")+'</div></div>';
    adminBody.innerHTML='<p class="admin-description">Make edits in this browser, then export <strong>content.js</strong> and commit it to GitHub to publish. Uploaded photos are embedded directly in the export.</p>'+grid("General",["stats","about","socials"])+Object.entries(groups).map(([name,ids])=>grid(name,ids)).join("")+'<div class="admin-group"><h3>Publish &amp; migrate</h3><div class="admin-actions"><button class="button primary" data-action="export">Export content.js</button><label class="button secondary" for="import-content">Import content file</label><input type="file" id="import-content" accept=".js,.json" hidden><button class="button secondary" data-action="reset">Reset local edits</button><button class="button secondary" data-action="logout">Sign out</button></div><p class="hint" style="margin-top:12px">The code is a local editing gate, not private online authentication. GitHub repository permissions control public publishing.</p><p id="dashboard-status" role="status" class="editor-status"></p></div>';
    document.querySelector("#import-content").addEventListener("change",async ev=>{const file=ev.target.files[0];if(!file)return;const status=document.querySelector("#dashboard-status");try{await D.importFile(file);render();dashboard();toast("Content imported. Export to publish.")}catch(err){status.textContent=err.message;status.classList.add("error")}});
  }
  function field(k,title,record){
    const tag=k==="description"?"textarea":"input";const type=tag==="textarea"?"":k==="email"?' type="email"':" type=\"text\"";
    return '<div class="field"><label for="edit-'+e(k)+'">'+e(title)+'</label>'+(tag==="textarea"?'<textarea id="edit-'+k+'" name="'+k+'" rows="5">'+e(record[k]||"")+'</textarea>':'<input id="edit-'+k+'" name="'+k+'"'+type+' value="'+e(record[k]||"")+'">')+'</div>';
  }
  function openEditor(id){
    if(!D.isAdmin())return openAdmin();if(!dialog.open)openAdmin();
    editingId=id;heading.textContent="Edit "+label(id);const group=id.split("-")[0],record=data()[id]||{},withImage=["roster","foundation","sponsor","news"].includes(group);
    draftImage=record.image||"";photoBusy=false;
    const imageHTML=withImage?'<div class="field"><label>Photo or image</label><label id="drop-zone" class="drop-zone" for="photo-file"><span><strong>Drop an image here</strong> or click to choose</span><small>PNG, JPEG, WebP or GIF · images are optimized and embedded</small><input type="file" id="photo-file" accept="image/png,image/jpeg,image/webp,image/gif"></label><div id="image-preview-wrap"></div><div class="image-actions"><label for="image-url">Or use an image URL</label><button type="button" id="remove-photo">Remove image</button></div><input type="text" id="image-url" placeholder="https://example.com/photo.png" value="'+e(draftImage.startsWith("data:")?"":draftImage)+'"><p class="hint">Uploaded image data is saved in content.js, not on an external image host.</p></div>':"";
    adminBody.innerHTML='<form id="edit-form"><h3 class="editor-subtitle">'+e(record.name||label(id))+'</h3>'+imageHTML+(fields[group]||[]).map(([k,title])=>field(k,title,record)).join("")+'<div class="admin-actions"><button class="button primary" id="save-content" type="submit">Save changes</button><button class="button secondary" data-action="back-admin" type="button">Back</button></div><p id="editor-status" class="editor-status" role="status"></p></form>';
    if(withImage)bindImage(id);
    document.querySelector("#edit-form").addEventListener("submit",async ev=>{
      ev.preventDefault();if(photoBusy)return;const save=document.querySelector("#save-content");save.disabled=true;const update={};
      for(const [key] of fields[group]||[])update[key]=document.querySelector("#edit-"+key).value.trim();
      if(withImage)update.image=draftImage;
      try{await D.save(id,update);render();dashboard();toast("Changes saved locally. Export content.js to publish.")}
      catch(err){const s=document.querySelector("#editor-status");s.classList.add("error");s.textContent=err.message||"Unable to save changes. Browser storage may be full.";save.disabled=false}
    });
  }
  function previewImage(){
    const wrap=document.querySelector("#image-preview-wrap");if(!wrap)return;
    const src=safeImage(draftImage);wrap.innerHTML=src?'<img class="image-preview" src="'+e(src)+'" alt="Selected photo preview">':"";
  }
  async function encodeImage(file){
    if(!["image/png","image/jpeg","image/webp","image/gif"].includes(file.type))throw new Error("Choose a PNG, JPEG, WebP or GIF file.");
    if(file.size>30*1024*1024)throw new Error("Choose a file smaller than 30 MB.");
    const url=URL.createObjectURL(file);
    try{
      const img=new Image();img.src=url;await img.decode();if(!img.naturalWidth||!img.naturalHeight)throw new Error("Invalid image.");
      const scale=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight));
      const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
      const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,canvas.width,canvas.height);
      let encoded=canvas.toDataURL("image/webp",.86);
      if(encoded.length>1600000)encoded=canvas.toDataURL("image/webp",.70);
      if(!D.media(encoded))throw new Error("Image remains too large. Try a smaller file.");
      return encoded;
    }finally{URL.revokeObjectURL(url)}
  }
  function bindImage(id){
    const input=document.querySelector("#photo-file"),drop=document.querySelector("#drop-zone"),url=document.querySelector("#image-url"),remove=document.querySelector("#remove-photo"),status=document.querySelector("#editor-status"),save=document.querySelector("#save-content");
    previewImage();
    const upload=async file=>{
      if(!file||photoBusy)return;photoBusy=true;save.disabled=true;status.classList.remove("error");status.textContent="Optimizing image…";
      try{const encoded=await encodeImage(file);if(editingId!==id)return;draftImage=encoded;url.value="";previewImage();status.textContent="Image ready. Save your changes."}
      catch(err){if(editingId!==id)return;status.textContent=err.message;status.classList.add("error")}
      finally{if(editingId===id){photoBusy=false;save.disabled=false;input.value=""}}
    };
    input.addEventListener("change",()=>upload(input.files[0]));
    for(const name of ["dragenter","dragover"])drop.addEventListener(name,ev=>{ev.preventDefault();drop.classList.add("dragover")});
    for(const name of ["dragleave","drop"])drop.addEventListener(name,ev=>{ev.preventDefault();drop.classList.remove("dragover")});
    drop.addEventListener("drop",ev=>upload(ev.dataTransfer.files[0]));
    url.addEventListener("change",()=>{const v=url.value.trim();if(v&&!D.media(v)){status.textContent="Enter a valid image URL.";status.classList.add("error");return}draftImage=v;status.textContent="";previewImage()});
    remove.addEventListener("click",()=>{draftImage="";url.value="";previewImage();status.textContent="Image removed."});
  }
  document.addEventListener("click",async ev=>{
    const target=ev.target.closest("[data-action],[data-edit],[data-copy]");if(!target)return;
    if(target.dataset.edit){openEditor(target.dataset.edit);return}
    if(target.dataset.copy){try{await navigator.clipboard.writeText(target.dataset.copy);toast("Code copied.")}catch{toast("Couldn't copy automatically.")}return}
    switch(target.dataset.action){
      case "admin":openAdmin();break;
      case "close-admin":closeAdmin();break;
      case "back-admin":dashboard();break;
      case "explore":document.querySelector("#team-stats")?.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});break;
      case "export":try{D.download();toast("content.js downloaded. Commit it to GitHub.")}catch(err){toast(err.message)}break;
      case "reset":if(confirm("Discard this browser’s unpublished edits? Published content will not change.")){try{await D.reset();render();dashboard();toast("Local edits discarded.")}catch(err){toast(err.message)}}break;
      case "logout":D.logout();render();loginScreen();toast("Admin mode locked.");break;
    }
  });
  document.querySelector("#search-toggle").addEventListener("click",()=>{searchPanel.hidden=!searchPanel.hidden;if(!searchPanel.hidden){searchInput.focus();search()}});
  searchInput.addEventListener("input",search);
  searchResults.addEventListener("click",ev=>{if(ev.target.closest("a"))searchPanel.hidden=true});
  menuToggle.addEventListener("click",()=>{const open=menu.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open))});
  document.addEventListener("keydown",ev=>{if(ev.key==="Escape"){searchPanel.hidden=true;menu.classList.remove("open");menuToggle.setAttribute("aria-expanded","false")}});
  window.addEventListener("hashchange",navigate);window.addEventListener("scroll",scheduleScroll,{passive:true});window.addEventListener("resize",scheduleScroll);
  D.ready.then(navigate);
})();
