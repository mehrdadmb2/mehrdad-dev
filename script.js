(() => {
  'use strict';

  const CONFIG = Object.freeze({
    githubUser: 'mehrdadmb2',
    githubApi: 'https://api.github.com',
    repoCacheKey: 'mehrdad-dev:github:v4',
    cacheTTL: 15 * 60 * 1000,
    perPage: 100,
    maxPages: 10,
    requestTimeout: 9000,
    featuredProjects: 6,
    featuredSites: 3
  });

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reducedMotion = () => Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  const formatNumber = value => new Intl.NumberFormat().format(Number(value || 0));
  const relativeDate = date => {
    if (!date) return '—';
    const t = new Date(date).getTime();
    if (!Number.isFinite(t)) return '—';
    const seconds = Math.max(0, Math.round((Date.now() - t) / 1000));
    if (seconds < 60) return 'just now';
    const m = Math.floor(seconds / 60); if (m < 60) return `${m}m ago`;
    const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24); if (d < 30) return `${d}d ago`;
    return new Date(t).toLocaleDateString(undefined,{year:'numeric',month:'short',day:'numeric'});
  };

  const ACTIVITY_KEY = 'mehrdad-dev:activity:v1';
  let activityLog = [];
  let activityUnread = 0;
  const activityIcons = { success: 'fa-circle-check', error: 'fa-circle-xmark', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  const activityTitles = { success: 'Completed', error: 'Something went wrong', warning: 'Attention required', info: 'System notice' };

  function loadActivityLog() {
    try {
      const saved = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]');
      if (Array.isArray(saved)) activityLog = saved.filter(x => x && typeof x.message === 'string' && Number.isFinite(Number(x.at))).slice(0, 30);
    } catch (_) { activityLog = []; }
  }

  function saveActivityLog() {
    try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(activityLog.slice(0, 30))); } catch (_) {}
  }

  function activityTime(value) {
    try { return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Tehran' }).format(new Date(value)); }
    catch (_) { return new Date(value).toLocaleTimeString(); }
  }

  function renderActivityLog() {
    const list = $('#notification-list');
    const count = $('#notification-count');
    const connection = $('#notification-connection-label');
    const connectionDot = $('#notification-connection-dot');
    if (count) {
      count.textContent = activityUnread > 9 ? '9+' : String(activityUnread);
      count.hidden = activityUnread < 1;
    }
    if (connection) connection.textContent = navigator.onLine ? 'Connection available' : 'You are offline';
    if (connectionDot) connectionDot.classList.toggle('is-offline', !navigator.onLine);
    if (!list) return;
    list.replaceChildren();
    if (!activityLog.length) {
      const empty = document.createElement('div');
      empty.className = 'notification-empty';
      empty.innerHTML = '<i class="far fa-bell-slash"></i><strong>All clear</strong><span>No recent activity has been recorded.</span>';
      list.appendChild(empty);
      return;
    }
    activityLog.slice(0, 20).forEach(item => {
      const row = document.createElement('article');
      row.className = `notification-item notification-${item.type || 'info'}`;
      const icon = document.createElement('span'); icon.className = 'notification-item-icon';
      const glyph = document.createElement('i'); glyph.className = `fas ${activityIcons[item.type] || activityIcons.info}`; icon.appendChild(glyph);
      const body = document.createElement('div'); body.className = 'notification-item-body';
      const title = document.createElement('strong'); title.textContent = activityTitles[item.type] || activityTitles.info;
      const message = document.createElement('p'); message.textContent = item.message;
      const time = document.createElement('time'); time.dateTime = new Date(item.at).toISOString(); time.textContent = activityTime(item.at);
      body.append(title, message, time); row.append(icon, body); list.appendChild(row);
    });
  }

  function recordActivity(message, type='info') {
    const safeType = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
    const safeMessage = String(message ?? '').trim().slice(0, 240);
    if (!safeMessage) return;
    const now = Date.now();
    const previous = activityLog[0];
    if (previous && previous.message === safeMessage && previous.type === safeType && now - Number(previous.at) < 1800) return;
    activityLog.unshift({ id: `${now}-${activityLog.length}`, type: safeType, message: safeMessage, at: now });
    activityLog = activityLog.slice(0, 30);
    activityUnread = Math.min(99, activityUnread + 1);
    saveActivityLog();
    renderActivityLog();
  }

  function toast(message, type='info') {
    const host = $('#toast-container');
    if (!host) { recordActivity(message, type); return; }
    const safeType = ['success', 'error', 'warning', 'info'].includes(type) ? type : 'info';
    const safeMessage = String(message ?? '').trim().slice(0, 240);
    if (!safeMessage) return;
    recordActivity(safeMessage, safeType);
    while (host.children.length >= 3) host.firstElementChild?.remove();

    const el = document.createElement('div');
    el.className = `toast toast-${safeType}`;
    el.setAttribute('role', safeType === 'error' ? 'alert' : 'status');
    const icon = document.createElement('span'); icon.className = 'toast-icon';
    const glyph = document.createElement('i'); glyph.className = `fas ${activityIcons[safeType]}`; icon.appendChild(glyph);
    const copy = document.createElement('div'); copy.className = 'toast-copy';
    const title = document.createElement('strong'); title.textContent = activityTitles[safeType];
    const text = document.createElement('span'); text.className = 'toast-message'; text.textContent = safeMessage;
    copy.append(title, text);
    const close = document.createElement('button'); close.className = 'toast-close'; close.type = 'button'; close.setAttribute('aria-label', 'Dismiss notification');
    close.innerHTML = '<i class="fas fa-xmark"></i>';
    const progress = document.createElement('span'); progress.className = 'toast-progress';
    el.append(icon, copy, close, progress); host.appendChild(el);

    let remaining = 4800, started = 0, timer = 0, removed = false;
    const remove = () => {
      if (removed) return; removed = true; clearTimeout(timer); el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    };
    const resume = () => { if (removed || timer) return; started = Date.now(); progress.style.animationPlayState = 'running'; timer = setTimeout(remove, remaining); };
    const pause = () => { if (!timer) return; clearTimeout(timer); timer = 0; remaining = Math.max(0, remaining - (Date.now() - started)); progress.style.animationPlayState = 'paused'; };
    close.addEventListener('click', remove);
    el.addEventListener('mouseenter', pause); el.addEventListener('mouseleave', resume);
    el.addEventListener('focusin', pause); el.addEventListener('focusout', resume);
    requestAnimationFrame(() => { el.classList.add('show'); resume(); });
  }

  function initNotificationCenter() {
    loadActivityLog();
    const wrap = $('.notification-wrap');
    const trigger = $('#notification-toggle');
    const panel = $('#notification-center');
    const close = $('#notification-close');
    const clear = $('#notification-clear');
    if (!wrap || !trigger || !panel) return;
    const setOpen = open => {
      panel.hidden = !open;
      trigger.setAttribute('aria-expanded', String(open));
      if (open) { activityUnread = 0; renderActivityLog(); }
    };
    trigger.addEventListener('click', () => setOpen(panel.hidden));
    close?.addEventListener('click', () => setOpen(false));
    clear?.addEventListener('click', () => { activityLog = []; activityUnread = 0; saveActivityLog(); renderActivityLog(); });
    document.addEventListener('click', event => { if (!wrap.contains(event.target)) setOpen(false); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape' && !panel.hidden) { setOpen(false); trigger.focus(); } });
    renderActivityLog();
    window.addEventListener('online', () => toast('Connection restored. Live modules can refresh again.', 'success'));
    window.addEventListener('offline', () => toast('You are offline. Cached content remains available where possible.', 'warning'));
    window.addEventListener('unhandledrejection', () => recordActivity('A background task was interrupted. Retry the affected module if its data is unavailable.', 'warning'));
    window.addEventListener('error', event => { if (event.error) recordActivity('A script encountered an unexpected error. Some optional features may be unavailable.', 'error'); });
  }

  function setTheme(theme) {
    document.documentElement.classList.toggle('light', theme === 'light');
    try { localStorage.setItem('mehrdad-dev:theme', theme); } catch (_) {}
    const b = $('#theme-toggle');
    if (b) { b.title = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'; b.setAttribute('aria-label', b.title); const i=b.querySelector('i'); if(i)i.className=theme==='light'?'fas fa-sun':'fas fa-moon'; }
  }

  function initTheme() {
    let stored=null; try{stored=localStorage.getItem('mehrdad-dev:theme');}catch(_){}
    const light=stored || (matchMedia?.('(prefers-color-scheme: light)').matches?'light':'dark');
    setTheme(light);
    $('#theme-toggle')?.addEventListener('click',()=>setTheme(document.documentElement.classList.contains('light')?'dark':'light'));
  }

  function initMatrixLoader(){
    const loader=$('#loader'); const canvas=$('#matrix-canvas'); const status=$('#loader-status'); const bar=$('#loader-progress-bar');
    if(!loader)return;
    let raf=0;
    let closed=false;
    const MIN_DURATION=3600;
    const started=performance.now();
    if(canvas?.getContext && !reducedMotion()){
      const ctx=canvas.getContext('2d');
      const chars='アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789{}[]<>/\|';
      let w=0,h=0,size=16,cols=0,drops=[];
      const resize=()=>{
        const d=Math.min(devicePixelRatio||1,2);
        w=canvas.width=Math.floor(innerWidth*d); h=canvas.height=Math.floor(innerHeight*d);
        canvas.style.width=`${innerWidth}px`; canvas.style.height=`${innerHeight}px`;
        size=Math.max(15,Math.floor(16*d)); cols=Math.ceil(w/size);
        drops=Array.from({length:cols},()=>Math.random()*-h/size);
      };
      const draw=()=>{
        ctx.fillStyle='rgba(2,8,16,.16)'; ctx.fillRect(0,0,w,h);
        ctx.font=`${size}px Share Tech Mono,monospace`;
        for(let i=0;i<cols;i++){
          const ch=chars[(Math.random()*chars.length)|0], x=i*size, y=drops[i]*size;
          ctx.fillStyle=i%21===0?'rgba(255,255,255,.96)':'rgba(34,211,238,.7)'; ctx.fillText(ch,x,y);
          if(y>h&&Math.random()>.955)drops[i]=Math.random()*-24;
          drops[i]+=.78;
        }
        raf=requestAnimationFrame(draw);
      };
      resize(); addEventListener('resize',resize,{passive:true}); draw();
    }
    let p=0,idx=0;
    const messages=['BOOT SEQUENCE // 01','MATRIX LINK // 02','LOADING CORE // 03','SYNCING GITHUB // 04','SYSTEM READY // 05'];
    const timer=setInterval(()=>{
      p=Math.min(100,p+4+Math.round(Math.random()*7));
      if(bar)bar.style.width=`${p}%`;
      while(idx<messages.length && p>=Math.round((idx+1)*20)){if(status)status.textContent=messages[idx];idx++;}
      if(p>=100)clearInterval(timer);
    },120);
    const close=()=>{
      if(closed)return;
      const elapsed=performance.now()-started;
      const wait=Math.max(0,MIN_DURATION-elapsed);
      setTimeout(()=>{
        if(closed)return; closed=true;
        if(bar)bar.style.width='100%'; if(status)status.textContent='ACCESS GRANTED // WELCOME';
        loader.classList.add('hidden'); document.body.classList.remove('loading');
        setTimeout(()=>loader.remove(),650); if(raf)cancelAnimationFrame(raf);
      },wait);
    };
    addEventListener('load',close,{once:true});
    setTimeout(close,6500);
    if(document.readyState==='complete')setTimeout(close,650);
  }
  function initGalaxy(){
    const field=$('#stars');
    if(field&&!reducedMotion()){
      const frag=document.createDocumentFragment(),count=Math.min(220,Math.max(90,Math.floor(innerWidth/7)));
      for(let i=0;i<count;i++){const s=document.createElement('span');s.className='galaxy-star';s.style.left=`${Math.random()*100}%`;s.style.top=`${Math.random()*100}%`;const z=`${(.6+Math.random()*2.4).toFixed(2)}px`;s.style.width=z;s.style.height=z;s.style.opacity=(.15+Math.random()*.75).toFixed(2);s.style.animationDelay=`${(Math.random()*5).toFixed(2)}s`;s.style.animationDuration=`${(2+Math.random()*4).toFixed(2)}s`;frag.appendChild(s);}field.appendChild(frag);
    }
    if(typeof THREE==='undefined'||reducedMotion())return;
    const canvas=$('#particle-canvas');if(!canvas)return;
    try{const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,1000);camera.position.z=30;const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setSize(innerWidth,innerHeight);const count=innerWidth<700?350:750,geo=new THREE.BufferGeometry(),pos=new Float32Array(count*3),col=new Float32Array(count*3);for(let i=0;i<count*3;i+=3){pos[i]=(Math.random()-.5)*85;pos[i+1]=(Math.random()-.5)*85;pos[i+2]=(Math.random()-.5)*50;const r=Math.random();if(r<.34){col[i]=.75;col[i+1]=.52;col[i+2]=.98;}else if(r<.68){col[i]=.13;col[i+1]=.83;col[i+2]=.93;}else{col[i]=.96;col[i+1]=.45;col[i+2]=.71;}}geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('color',new THREE.BufferAttribute(col,3));const mat=new THREE.PointsMaterial({size:.15,vertexColors:true,transparent:true,opacity:.48,blending:THREE.AdditiveBlending,depthWrite:false});const pts=new THREE.Points(geo,mat);scene.add(pts);const loop=()=>{pts.rotation.x+=.00025;pts.rotation.y+=.00045;renderer.render(scene,camera);requestAnimationFrame(loop)};loop();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);},{passive:true});}catch(e){console.warn('Particles disabled',e);}
  }

  function initTravelAndBirthday(){
    const birthday=$('#birthday-star'); if(birthday){const birth=new Date(2001,9,13);const update=()=>{const now=new Date();let age=now.getFullYear()-birth.getFullYear();const md=now.getMonth()-birth.getMonth();if(md<0||(md===0&&now.getDate()<birth.getDate()))age--;let next=new Date(now.getFullYear(),birth.getMonth(),birth.getDate());if(next<now)next=new Date(now.getFullYear()+1,birth.getMonth(),birth.getDate());const days=Math.ceil((next-now)/86400000);birthday.dataset.tooltip=`${age} years old · ${days} days until birthday`;birthday.setAttribute('aria-label',`Birthday: ${age} years old, ${days} days until next birthday`);};update();setInterval(update,3600000);birthday.addEventListener('click',()=>toast(birthday.dataset.tooltip||'Birthday information'));}
    $$('.travel-float').forEach(x=>{x.addEventListener('click',()=>toast('A little travel energy for the portfolio ✈️'));});
  }

  function initNavigation(){
    const menu=$('#nav-links'),toggle=$('#mobile-menu-btn');if(!menu||!toggle)return;
    const setOpen=open=>{menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));const i=toggle.querySelector('i');if(i)i.className=open?'fas fa-xmark':'fas fa-bars';};
    toggle.addEventListener('click',()=>setOpen(!menu.classList.contains('open')));$$('#nav-links a').forEach(a=>a.addEventListener('click',()=>setOpen(false)));
    document.addEventListener('click',e=>{if(menu.classList.contains('open')&&!menu.contains(e.target)&&!toggle.contains(e.target))setOpen(false);});
    const links=$$('#nav-links a[href^="#"]'),sections=links.map(a=>$(a.getAttribute('href'))).filter(Boolean);if('IntersectionObserver'in window){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')===`#${e.target.id}`));}),{rootMargin:'-44% 0px -48% 0px'});sections.forEach(s=>io.observe(s));}
  }

  function initScroll(){const progress=$('#progress-bar'),top=$('#back-to-top');let busy=false;const u=()=>{const max=document.documentElement.scrollHeight-innerHeight;if(progress)progress.style.width=`${max>0?scrollY/max*100:0}%`;if(top)top.classList.toggle('show',scrollY>550);busy=false;};addEventListener('scroll',()=>{if(!busy){requestAnimationFrame(u);busy=true;}},{passive:true});u();top?.addEventListener('click',()=>scrollTo({top:0,behavior:'smooth'}));}

  function initTyping(){const el=$('.typing');if(!el)return;const words=['Embedded Developer','IoT Builder','Network Specialist','Python Developer','Automation Engineer','Open Source Enthusiast'];if(reducedMotion()){el.textContent=words[0];return;}let wi=0,ci=0,del=false;const tick=()=>{const w=words[wi];ci+=del?-1:1;el.textContent=w.slice(0,ci);let d=del?55:90;if(!del&&ci===w.length){del=true;d=1600;}else if(del&&ci===0){del=false;wi=(wi+1)%words.length;d=400;}setTimeout(tick,d)};tick();}

  async function fetchJSON(url,retries=1){for(let a=0;a<=retries;a++){const c=new AbortController(),timer=setTimeout(()=>c.abort(),CONFIG.requestTimeout);try{const r=await fetch(url,{signal:c.signal,headers:{Accept:'application/vnd.github+json'},cache:'no-store'});clearTimeout(timer);if(r.status===403||r.status===429)throw new Error('GitHub API rate limit reached');if(!r.ok)throw new Error(`GitHub request failed (${r.status})`);return await r.json();}catch(e){clearTimeout(timer);if(a>=retries)throw e;await sleep(650*(a+1));}}throw new Error('Request failed');}
  function readCache(stale=true){try{const raw=localStorage.getItem(CONFIG.repoCacheKey);if(!raw)return null;const p=JSON.parse(raw);if(!stale&&(!p.savedAt||Date.now()-p.savedAt>CONFIG.cacheTTL))return null;return p.value||null;}catch(_){return null;}}
  function writeCache(value){try{localStorage.setItem(CONFIG.repoCacheKey,JSON.stringify({savedAt:Date.now(),value}));}catch(_){} }

  let allRepos=[],allLiveSites=[];
  async function getRepos(){const fresh=readCache(false);if(fresh)return{repos:fresh,source:'cache'};const stale=readCache(true);try{const repos=[];for(let page=1;page<=CONFIG.maxPages;page++){const batch=await fetchJSON(`${CONFIG.githubApi}/users/${CONFIG.githubUser}/repos?per_page=${CONFIG.perPage}&page=${page}&sort=updated&direction=desc`);if(!Array.isArray(batch))throw new Error('Invalid repository response');repos.push(...batch);if(batch.length<CONFIG.perPage)break;}writeCache(repos);return{repos,source:'live'};}catch(e){if(stale)return{repos:stale,source:'stale-cache',error:e};throw e;}}

  function renderStats(user,repos,source){const stars=repos.reduce((n,r)=>n+Number(r.stargazers_count||0),0);const metrics=[['#repoCount',user?.public_repos??repos.length],['#followers',user?.followers??0],['#starsCount',stars],['#liveCount',allLiveSites.length]];metrics.forEach(([selector,value])=>{const el=$(selector);if(el){if(window.MDExperience?.animateCounter)window.MDExperience.animateCounter(el,value);else el.textContent=formatNumber(value);}});if($('#github-status'))$('#github-status').textContent=source==='live'?'GitHub synchronized':source==='stale-cache'?'Using cached GitHub data':'Using local cache';if($('#github-updated'))$('#github-updated').textContent=`Updated ${new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`;if($('#project-sync-label'))$('#project-sync-label').textContent=source==='live'?'Live GitHub data':'Cached GitHub data';if($('#site-sync-label'))$('#site-sync-label').textContent=`${allLiveSites.length} GitHub Pages discovered`;}
  function sortRepos(list,mode){const a=[...list];if(mode==='stars')return a.sort((x,y)=>y.stargazers_count-x.stargazers_count);if(mode==='forks')return a.sort((x,y)=>y.forks_count-x.forks_count);if(mode==='name')return a.sort((x,y)=>x.name.localeCompare(y.name));return a.sort((x,y)=>new Date(y.pushed_at||y.updated_at)-new Date(x.pushed_at||x.updated_at));}
  function repoText(r){return[r.name,r.description,r.language,...(r.topics||[])].filter(Boolean).join(' ').toLowerCase();}

  function projectVisual(repo){
    const text=`${repo?.name||''} ${repo?.description||''} ${(repo?.topics||[]).join(' ')}`.toLowerCase();
    if(/shiraz.?atlas|atlas|map|location|travel/.test(text))return 'atlas';
    if(/arz|market|currency|price|gold|exchange/.test(text))return 'market';
    if(/imdb|movie|cinema|film/.test(text))return 'cinema';
    if(/206|garage|vehicle|car|automotive/.test(text))return 'automotive';
    if(/smart.?home|iot|esp32|arduino|embedded/.test(text))return 'smart-home';
    if(/network|ping|dns|vpn|monitor/.test(text))return 'network';
    if(/cloud|worker|bot|automation|github.?action/.test(text))return 'automation';
    if(/blender|solidworks|3d|cad|design/.test(text))return 'cube';
    if(/security|auth|privacy|firewall/.test(text))return 'service-crest';
    return 'code';
  }
  function createProjectCard(repo){const card=document.createElement('article');card.className='project-card tilt-card reveal';const visual=projectVisual(repo);const tags=(repo.topics||[]).slice(0,5).map(t=>`<span>${escapeHTML(t)}</span>`).join('');card.innerHTML=`<div class="project-top"><div class="project-icon"><img src="assets/icons/${visual}.svg" alt="" loading="lazy" decoding="async"></div><span class="project-star"><i class="fas fa-star"></i> ${formatNumber(repo.stargazers_count)}</span></div><h3>${escapeHTML(repo.name)}</h3><p>${escapeHTML(repo.description||'No description yet — open the repository for details.')}</p><div class="project-meta"><span><i class="fas fa-code"></i>${escapeHTML(repo.language||'Mixed')}</span><span><i class="fas fa-code-branch"></i>${formatNumber(repo.forks_count)}</span><span><i class="far fa-clock"></i>${relativeDate(repo.pushed_at||repo.updated_at)}</span></div>${tags?`<div class="project-tags">${tags}</div>`:''}<div class="project-actions"><a href="${escapeHTML(repo.html_url)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-github"></i> Source</a>${repo.homepage?`<a href="${escapeHTML(repo.homepage)}" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> Demo</a>`:''}</div>`;bindTilt(card);return card;}
  function renderProjects(){const container=$('#projects-container'),all=$('#all-projects-container');if(!container)return;const q=($('#project-search')?.value||'').trim().toLowerCase(),mode=$('#project-sort')?.value||'updated',filtered=sortRepos(q?allRepos.filter(r=>repoText(r).includes(q)):allRepos,mode);container.innerHTML='';filtered.slice(0,CONFIG.featuredProjects).forEach(r=>container.appendChild(createProjectCard(r)));if($('#project-summary'))$('#project-summary').textContent=`${Math.min(CONFIG.featuredProjects,filtered.length)} featured · ${filtered.length} matching · ${allRepos.length} total`;if(all){all.innerHTML='';filtered.forEach(r=>all.appendChild(createProjectCard(r)));}}

  function pageURL(repo){if(repo.homepage&&/^https:\/\//i.test(repo.homepage))return repo.homepage.replace(/\/$/,'');return repo.name.toLowerCase()===`${CONFIG.githubUser}.github.io`.toLowerCase()?`https://${CONFIG.githubUser}.github.io`:`https://${CONFIG.githubUser}.github.io/${repo.name}`;}
  function discoverSites(repos){return repos.filter(r=>!r.fork&&!r.archived&&(r.has_pages||(r.homepage&&/github\.io|pages\./i.test(r.homepage)))).sort((a,b)=>Number(b.has_pages)-Number(a.has_pages)||new Date(b.updated_at)-new Date(a.updated_at)).map(repo=>({repo,url:pageURL(repo)}));}
  function bindSitePreview(frame){if(!frame)return;const load=()=>{if(frame.dataset.loaded==='1')return;frame.dataset.loaded='1';const url=frame.dataset.siteUrl,name=frame.dataset.siteName||'Live site';frame.innerHTML='<div class="portal-loading"><span class="spinner"></span><span>Loading preview…</span></div>';setTimeout(()=>{const f=document.createElement('iframe');f.src=url;f.loading='lazy';f.referrerPolicy='strict-origin-when-cross-origin';f.title=`${name} live preview`;f.sandbox='allow-scripts allow-same-origin allow-forms allow-popups';f.addEventListener('error',()=>{frame.innerHTML='<div class="portal-placeholder"><i class="fas fa-triangle-exclamation"></i><strong>Preview unavailable</strong><span>Open the site directly.</span></div>';});frame.innerHTML='';frame.appendChild(f);},80);};if(!('IntersectionObserver'in window)){setTimeout(load,200);return;}const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){load();io.disconnect();}},{rootMargin:'350px'});io.observe(frame);}
  function createSiteCard(site,preview){const card=document.createElement('article');card.className='website-card glass-card tilt-card reveal';card.innerHTML=`<div class="portal-frame" data-site-url="${escapeHTML(site.url)}" data-site-name="${escapeHTML(site.repo.name)}"><div class="portal-placeholder"><i class="fas fa-globe"></i><strong>${escapeHTML(site.repo.name)}</strong><span>Preview loads when needed</span></div></div><div class="website-body"><div class="website-head"><h3 class="font-tech">${escapeHTML(site.repo.name)}</h3><span class="site-status live">GITHUB PAGES</span></div><p>${escapeHTML(site.repo.description||'Live project hosted with GitHub Pages.')}</p><div class="website-links"><a href="${escapeHTML(site.url)}" target="_blank" rel="noopener noreferrer"><i class="fas fa-external-link-alt"></i> Open site</a><a href="${escapeHTML(site.repo.html_url)}" target="_blank" rel="noopener noreferrer"><i class="fab fa-github"></i> Repository</a></div></div>`;bindTilt(card);if(preview)bindSitePreview(card.querySelector('.portal-frame'));return card;}
  function renderSites(){const f=$('#websites-featured'),all=$('#all-sites-container');if(!f)return;f.innerHTML='';allLiveSites.slice(0,CONFIG.featuredSites).forEach(s=>f.appendChild(createSiteCard(s,true)));if(all){all.innerHTML='';allLiveSites.forEach(s=>all.appendChild(createSiteCard(s,false)));}if($('#all-sites-summary'))$('#all-sites-summary').textContent=`${allLiveSites.length} live site${allLiveSites.length===1?'':'s'} discovered automatically from GitHub.`;}

  function panel(openSel,panelSel,closeSel){const open=$(openSel),box=$(panelSel),close=$(closeSel);const set=v=>{if(!box)return;box.hidden=!v;if(open)open.setAttribute('aria-expanded',String(v));};open?.addEventListener('click',()=>set(box.hidden));close?.addEventListener('click',()=>set(false));}
  function initProjectControls(){ $('#project-search')?.addEventListener('input',renderProjects);$('#project-sort')?.addEventListener('change',renderProjects);panel('#show-all-projects','#all-projects-panel','#close-all-projects');panel('#show-all-sites','#all-sites-panel','#close-all-sites');$('#site-search')?.addEventListener('input',()=>{const q=$('#site-search').value.trim().toLowerCase();$$('#all-sites-container .website-card').forEach(x=>x.hidden=q&&!x.textContent.toLowerCase().includes(q));}); }

  function initCommandPalette(){
    const p=$('#command-palette'),openBtn=$('#palette-toggle'),closeBtn=$('#close-palette'),search=$('#palette-search'),list=$('#command-list');if(!p||!openBtn||!closeBtn||!search||!list)return;
    p.hidden=true;document.body.classList.remove('modal-open');
    const groups=[
      {label:'Profile',icon:'fa-user-astronaut',items:[['Home','#home','fa-house'],['About','#about','fa-user'],['Education','#education','fa-graduation-cap'],['Skills','#skills','fa-microchip']]},
      {label:'Live Intelligence',icon:'fa-satellite-dish',items:[['Live Hub','#live-hub','fa-chart-line'],['Visitor Statistics','#visitor-stats','fa-chart-area']]},
      {label:'Work & Builds',icon:'fa-code-branch',items:[['Projects','#projects','fa-code'],['Live Websites','#websites','fa-globe']]},
      {label:'Explore',icon:'fa-compass',items:[['More & Experiments','#extras','fa-wand-magic-sparkles'],['Support / Donate','#donate','fa-heart']]},
      {label:'Connect',icon:'fa-paper-plane',items:[['Contact','#contact','fa-envelope']]}
    ];
    const commands=groups.flatMap(g=>g.items);
    const close=()=>{p.hidden=true;document.body.classList.remove('modal-open');search.value='';};
    const navigate=(target)=>{close();$(target)?.scrollIntoView({behavior:reducedMotion()?'auto':'smooth',block:'start'});history.replaceState(null,'',target);};
    const render=q=>{
      const query=q.trim().toLowerCase();list.replaceChildren();let visibleIndex=0;
      groups.forEach((group,groupIndex)=>{
        const matches=group.items.filter(item=>!query||`${item[0]} ${item[1]} ${group.label}`.toLowerCase().includes(query));
        if(!matches.length)return;
        const details=document.createElement('details');details.className='branched-menu-group';details.open=Boolean(query)||groupIndex===0;
        const summary=document.createElement('summary');summary.className='branched-menu-summary';
        summary.innerHTML=`<span class="branched-menu-branch"><i class="fas ${group.icon}"></i></span><span>${escapeHTML(group.label)}</span><small>${String(matches.length).padStart(2,'0')}</small>`;
        const children=document.createElement('div');children.className='branched-menu-children';
        matches.forEach(([name,target,icon])=>{
          const button=document.createElement('button');button.type='button';button.className='command-item';button.dataset.commandIndex=String(visibleIndex++);button.innerHTML=`<span class="command-key">${String(visibleIndex).padStart(2,'0')}</span><i class="fas ${icon}"></i><span>${escapeHTML(name)}</span><small>${target}</small>`;button.addEventListener('click',()=>navigate(target));children.appendChild(button);
        });
        details.append(summary,children);list.appendChild(details);
      });
      if(!list.children.length){const empty=document.createElement('div');empty.className='branched-menu-empty';empty.innerHTML='<i class="fas fa-magnifying-glass"></i><strong>No matching destination</strong><span>Try a different section name.</span>';list.appendChild(empty);}
    };
    const open=()=>{p.hidden=false;document.body.classList.add('modal-open');render(search.value);setTimeout(()=>search.focus(),30);};
    openBtn.addEventListener('click',open);closeBtn.addEventListener('click',close);$('[data-close-palette]')?.addEventListener('click',close);search.addEventListener('input',()=>render(search.value));
    list.addEventListener('keydown',e=>{const buttons=[...list.querySelectorAll('.command-item')];const index=buttons.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!buttons.length)return;e.preventDefault();buttons[(index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length].focus();}else if(e.key==='Home'&&buttons.length){e.preventDefault();buttons[0].focus();}else if(e.key==='End'&&buttons.length){e.preventDefault();buttons[buttons.length-1].focus();}});
    document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();open();}if(e.key==='Escape'&&!p.hidden)close();});render('');
  }
  function bindTilt(el){if(!el||el.dataset.tiltBound==='1')return;el.dataset.tiltBound='1';el.classList.add('magic-bento-card');if(reducedMotion()||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;const move=e=>{const r=el.getBoundingClientRect(),x=Math.max(0,Math.min(r.width,e.clientX-r.left)),y=Math.max(0,Math.min(r.height,e.clientY-r.top));el.style.setProperty('--mx',`${x}px`);el.style.setProperty('--my',`${y}px`);const rx=((y/r.height)-.5)*-3.5,ry=((x/r.width)-.5)*4.5;el.style.transform=`perspective(1100px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-4px)`;};el.addEventListener('pointermove',move,{passive:true});el.addEventListener('pointerleave',()=>{el.style.transform='';el.style.setProperty('--mx','50%');el.style.setProperty('--my','50%');},{passive:true});}
  function initInteractions(){ $$('.tilt-card,.glass-card,.skill-card,.edu-card,.donate-card,.contact-card').forEach(bindTilt);const cursor=$('#cursor');if(cursor&&matchMedia('(hover:hover)').matches&&!reducedMotion()){document.addEventListener('pointermove',e=>{cursor.style.left=`${e.clientX}px`;cursor.style.top=`${e.clientY}px`;cursor.style.opacity='1';});document.addEventListener('pointerover',e=>cursor.classList.toggle('hover',!!e.target.closest('a,button,.glass-card,.travel-float,.birthday-star-floating')));}else cursor?.remove();}
  function initSkills(){const bars=$$('.skill-fill'),run=b=>b.style.width=b.dataset.width||'0%';if(!('IntersectionObserver'in window)){bars.forEach(run);return;}const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);io.unobserve(e.target);}}),{threshold:.25});bars.forEach(b=>io.observe(b));}
  const SERVICE_CONFIG = Object.freeze({
    start: '2025-08-23',
    // User-confirmed final discharge date after applying the exact 114-day credit.
    dischargeDate: '2027-01-27',
    reductionDays: 114,
    timezone: 'Asia/Tehran',
    holidayDataUrl: 'data/iran-holidays.json'
  });
  const SERVICE_DAY = 86400000;
  const jalaliPartsFormatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: SERVICE_CONFIG.timezone });
  const jalaliDisplayFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: SERVICE_CONFIG.timezone });
  const tehranDateTimeFormatter = new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: SERVICE_CONFIG.timezone });
  const tehranDateFormatter = new Intl.DateTimeFormat('en-CA', { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: SERVICE_CONFIG.timezone });
  const persianNumber = value => new Intl.NumberFormat('fa-IR').format(Math.max(0, Math.floor(Number(value) || 0)));
  const jalaliMonthNames = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];

  function isoParts(iso) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
    if (!match) throw new Error(`Invalid ISO date: ${iso}`);
    return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  }
  function isoToUtcDay(iso) {
    const p = isoParts(iso);
    return Date.UTC(p.year, p.month - 1, p.day, 12, 0, 0);
  }
  function utcDayToIso(value) { return new Date(value).toISOString().slice(0, 10); }
  function addIsoDays(iso, amount) { return utcDayToIso(isoToUtcDay(iso) + Number(amount) * SERVICE_DAY); }
  function dayDifference(fromIso, toIso) { return Math.round((isoToUtcDay(toIso) - isoToUtcDay(fromIso)) / SERVICE_DAY); }
  function subtractIsoDays(iso, amount) { return addIsoDays(iso, -Math.abs(Number(amount) || 0)); }
  function getJalaliParts(date) {
    const parts = jalaliPartsFormatter.formatToParts(date);
    const get = type => Number(parts.find(part => part.type === type)?.value || 0);
    return { year: get('year'), month: get('month'), day: get('day') };
  }
  function getJalaliKey(date) {
    const p = getJalaliParts(date);
    return `${p.year}-${String(p.month).padStart(2, '0')}-${String(p.day).padStart(2, '0')}`;
  }
  function jalaliLabel(key) {
    const p = isoParts(key);
    return `${persianNumber(p.day)} ${jalaliMonthNames[p.month - 1]} ${persianNumber(p.year)}`;
  }
  function getTehranTodayIso(now = new Date()) {
    const parts = tehranDateFormatter.formatToParts(now);
    const get = type => parts.find(part => part.type === type)?.value || '00';
    return `${get('year')}-${get('month')}-${get('day')}`;
  }
  function jalaliDateDifference(fromDate, toDate) {
    const from = getJalaliParts(fromDate);
    const to = getJalaliParts(toDate);
    let months = (to.year - from.year) * 12 + (to.month - from.month);
    let days = to.day - from.day;
    if (days < 0) {
      months -= 1;
      const firstDayOfTargetMonth = new Date(toDate.getTime() - (to.day - 1) * SERVICE_DAY);
      const previousMonthLastDay = new Date(firstDayOfTargetMonth.getTime() - SERVICE_DAY);
      days += getJalaliParts(previousMonthLastDay).day;
    }
    if (months < 0) return { years: 0, months: 0, totalMonths: 0, days: 0 };
    return { years: Math.floor(months / 12), months: months % 12, totalMonths: months, days: Math.max(0, days) };
  }
  function countServiceDays(fromIso, toIso, holidayMap) {
    if (dayDifference(fromIso, toIso) < 0) return { calendarDays: 0, fridays: 0, officialHolidays: 0, overlap: 0, daysOff: 0, dutyDays: 0, holidayDates: [] };
    let calendarDays = 0, fridays = 0, officialHolidays = 0, overlap = 0, dutyDays = 0;
    const holidayDates = [];
    for (let stamp = isoToUtcDay(fromIso), last = isoToUtcDay(toIso); stamp <= last; stamp += SERVICE_DAY) {
      const date = new Date(stamp);
      const isFriday = date.getUTCDay() === 5;
      const key = getJalaliKey(date);
      const holiday = holidayMap.get(key);
      const isHoliday = Boolean(holiday);
      calendarDays += 1;
      if (isFriday) fridays += 1;
      if (isHoliday) {
        officialHolidays += 1;
        holidayDates.push({ date: key, title: holiday.title, category: holiday.category || 'official' });
      }
      if (isFriday && isHoliday) overlap += 1;
      if (!isFriday && !isHoliday) dutyDays += 1;
    }
    return { calendarDays, fridays, officialHolidays, overlap, daysOff: fridays + officialHolidays - overlap, dutyDays, holidayDates };
  }
  function renderServiceHolidayList(items) {
    const container = $('#service-holiday-list');
    if (!container) return;
    container.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'service-calendar-empty';
      empty.textContent = 'در این بازه تعطیلی رسمی ثبت نشده است.';
      container.appendChild(empty);
      return;
    }
    const list = document.createElement('ul');
    list.className = 'service-holiday-items';
    items.forEach(item => {
      const row = document.createElement('li');
      const date = document.createElement('time');
      date.dateTime = item.date;
      date.textContent = jalaliLabel(item.date);
      const title = document.createElement('span');
      title.textContent = item.title;
      row.append(date, title);
      list.appendChild(row);
    });
    container.appendChild(list);
  }

  function findJalaliMonthStartISO(year, month) {
    // The Persian year begins around 20/21 March. A ±12-day scan absorbs leap-year
    // and civil-calendar differences without assuming a fixed month length.
    const approximate = Date.UTC(year + 621, 2, 20 + (month - 1) * 30, 12);
    for (let offset = -12; offset <= 12; offset += 1) {
      const stamp = approximate + offset * SERVICE_DAY;
      const parts = getJalaliParts(new Date(stamp));
      if (parts.year === year && parts.month === month && parts.day === 1) {
        return utcDayToIso(stamp);
      }
    }
    throw new Error(`Could not resolve Jalali month start: ${year}/${month}`);
  }

  function getJalaliMonthData(year, month, holidayMap, startISO, endISO) {
    const start = findJalaliMonthStartISO(year, month);
    const nextMonth = month === 12
      ? findJalaliMonthStartISO(year + 1, 1)
      : findJalaliMonthStartISO(year, month + 1);
    const days = dayDifference(start, nextMonth);
    let coveredDays = 0;
    let fridays = 0;
    let holidays = 0;
    let dutyDays = 0;

    for (let day = 0; day < days; day += 1) {
      const iso = addIsoDays(start, day);
      if (iso < startISO || iso > endISO) continue;
      coveredDays += 1;
      const isFriday = new Date(isoToUtcDay(iso)).getUTCDay() === 5;
      const key = getJalaliKey(new Date(isoToUtcDay(iso)));
      const isHoliday = holidayMap.has(key);
      if (isFriday) fridays += 1;
      if (isHoliday) holidays += 1;
      if (!isFriday && !isHoliday) dutyDays += 1;
    }

    return { start, days, coveredDays, fridays, holidays, dutyDays };
  }

  function initServiceMonthCalendar({ startISO, endISO, holidayMap }) {
    const grid = $('#service-month-grid');
    const label = $('#service-calendar-month-label');
    const summary = $('#service-calendar-month-summary');
    const selectedInfo = $('#service-calendar-selected');
    const previous = $('#service-month-prev');
    const next = $('#service-month-next');
    if (!grid || !label || !summary || !selectedInfo || !previous || !next) return;

    const first = getJalaliParts(new Date(`${startISO}T12:00:00Z`));
    const final = getJalaliParts(new Date(`${endISO}T12:00:00Z`));
    const minMonthIndex = first.year * 12 + first.month - 1;
    const maxMonthIndex = final.year * 12 + final.month - 1;
    let currentMonthIndex = maxMonthIndex;
    let selectedISO = endISO;
    const todayISO = getTehranTodayIso();
    const weekdayFormatter = new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long',
      timeZone: SERVICE_CONFIG.timezone
    });

    const monthParts = index => ({
      year: Math.floor(index / 12),
      month: index % 12 + 1
    });

    function renderSelectedDate() {
      const date = new Date(`${selectedISO}T12:00:00+03:30`);
      const key = getJalaliKey(date);
      const holiday = holidayMap.get(key);
      const friday = date.getUTCDay() === 5;
      const title = selectedISO === endISO
        ? 'روز ترخیص محاسباتی'
        : selectedISO === startISO
          ? 'روز شروع خدمت'
          : holiday
            ? `تعطیل رسمی · ${holiday.title}`
            : friday
              ? 'جمعه · روز غیرحضوری'
              : 'روز کاری محاسباتی';

      selectedInfo.replaceChildren();
      const iconWrap = document.createElement('span');
      iconWrap.className = 'service-calendar-selected-icon';
      const icon = document.createElement('i');
      icon.className = selectedISO === endISO ? 'fas fa-flag-checkered' : holiday ? 'fas fa-calendar-xmark' : friday ? 'fas fa-moon' : 'fas fa-calendar-day';
      icon.setAttribute('aria-hidden', 'true');
      iconWrap.appendChild(icon);

      const copy = document.createElement('div');
      const heading = document.createElement('strong');
      heading.textContent = title;
      const detail = document.createElement('span');
      detail.textContent = `${jalaliLabel(key)} · ${weekdayFormatter.format(date)} · ${selectedISO}`;
      copy.append(heading, detail);
      selectedInfo.append(iconWrap, copy);
    }

    function render() {
      const { year, month } = monthParts(currentMonthIndex);
      const monthData = getJalaliMonthData(year, month, holidayMap, startISO, endISO);
      const monthName = jalaliMonthNames[month - 1];
      label.textContent = `${monthName} ${persianNumber(year)}`;
      summary.textContent = `${persianNumber(monthData.days)} روز در ماه · در بازهٔ خدمت: ${persianNumber(monthData.coveredDays)} روز، ${persianNumber(monthData.fridays)} جمعه، ${persianNumber(monthData.holidays)} تعطیل رسمی و ${persianNumber(monthData.dutyDays)} روز حضور`;
      previous.disabled = currentMonthIndex <= minMonthIndex;
      next.disabled = currentMonthIndex >= maxMonthIndex;

      grid.replaceChildren();
      const firstWeekday = new Date(isoToUtcDay(monthData.start)).getUTCDay();
      const leadingCells = (firstWeekday + 1) % 7; // Iran week starts on Saturday.
      for (let blank = 0; blank < leadingCells; blank += 1) {
        const spacer = document.createElement('span');
        spacer.className = 'service-day-empty';
        spacer.setAttribute('aria-hidden', 'true');
        grid.appendChild(spacer);
      }

      for (let day = 1; day <= monthData.days; day += 1) {
        const iso = addIsoDays(monthData.start, day - 1);
        const date = new Date(isoToUtcDay(iso));
        const key = getJalaliKey(date);
        const holiday = holidayMap.get(key);
        const friday = date.getUTCDay() === 5;
        const inServiceRange = iso >= startISO && iso <= endISO;
        const isToday = iso === todayISO;
        const isStart = iso === startISO;
        const isDischarge = iso === endISO;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'service-day';
        button.setAttribute('role', 'gridcell');
        button.setAttribute('aria-pressed', String(iso === selectedISO));
        button.disabled = !inServiceRange;
        if (friday) button.classList.add('is-friday');
        if (holiday) button.classList.add('is-holiday');
        if (isToday) button.classList.add('is-today');
        if (isStart) button.classList.add('is-start');
        if (isDischarge) button.classList.add('is-discharge');
        if (iso === selectedISO) button.classList.add('is-selected');
        if (!inServiceRange) button.classList.add('is-out-of-range');

        const dayNumber = document.createElement('span');
        dayNumber.className = 'service-day-number';
        dayNumber.textContent = persianNumber(day);
        button.appendChild(dayNumber);

        if (friday || holiday || isStart || isDischarge) {
          const marker = document.createElement('span');
          marker.className = 'service-day-marker';
          marker.setAttribute('aria-hidden', 'true');
          button.appendChild(marker);
        }

        const state = isDischarge
          ? 'تاریخ ترخیص'
          : holiday
            ? `تعطیل رسمی: ${holiday.title}`
            : friday
              ? 'جمعه'
              : isStart
                ? 'شروع خدمت'
                : 'روز خدمت';
        button.setAttribute('aria-label', `${jalaliLabel(key)}، ${state}`);
        button.title = `${jalaliLabel(key)} · ${state}`;
        button.addEventListener('click', () => {
          if (!inServiceRange) return;
          selectedISO = iso;
          render();
        });
        grid.appendChild(button);
      }

      renderSelectedDate();
    }

    previous.addEventListener('click', () => {
      if (currentMonthIndex > minMonthIndex) {
        currentMonthIndex -= 1;
        render();
      }
    });
    next.addEventListener('click', () => {
      if (currentMonthIndex < maxMonthIndex) {
        currentMonthIndex += 1;
        render();
      }
    });

    render();
  }

  async function initRoadmap() {
    const root = $('#service-tracker');
    if (!root) return;

    const setText = (selector, value) => {
      const element = root.querySelector(selector);
      if (element) element.textContent = String(value ?? '—');
    };
    const fill = root.querySelector('#road-fill');
    const marker = root.querySelector('#road-car');
    const percent = root.querySelector('#progress-percent');
    const progressBar = root.querySelector('#service-progress-bar');
    const calendarChip = root.querySelector('#service-calendar-chip');
    const startISO = SERVICE_CONFIG.start;
    const endISO = SERVICE_CONFIG.dischargeDate;
    const originalEndISO = addIsoDays(endISO, SERVICE_CONFIG.reductionDays);
    const verifiedEndISO = subtractIsoDays(originalEndISO, SERVICE_CONFIG.reductionDays);
    if (verifiedEndISO !== endISO) {
      throw new Error(`Service date verification failed: ${verifiedEndISO} !== ${endISO}`);
    }
    const deadline = new Date(`${endISO}T00:00:00+03:30`);
    const start = new Date(`${startISO}T00:00:00+03:30`);
    const originalEnd = new Date(`${originalEndISO}T00:00:00+03:30`);
    const totalCalendar = Math.max(1, dayDifference(startISO, endISO) + 1);

    // Render core dates immediately; the countdown does not depend on the holiday request.
    setText('#service-start-date', jalaliDisplayFormatter.format(start));
    setText('#service-original-end-date', jalaliDisplayFormatter.format(originalEnd));
    setText('#service-end-date', jalaliDisplayFormatter.format(deadline));
    setText('#service-final-date-inline', jalaliDisplayFormatter.format(deadline));
    setText('#service-end-date-gregorian', endISO);
    setText('#service-end-date-weekday', new Intl.DateTimeFormat('fa-IR', {
      weekday: 'long', timeZone: SERVICE_CONFIG.timezone
    }).format(deadline));
    setText('#service-original-end-date-gregorian', originalEndISO);
    setText('#service-note-final-date', jalaliDisplayFormatter.format(deadline));
    setText('#service-note-original-date', jalaliDisplayFormatter.format(originalEnd));
    setText('#service-note-final-iso', endISO);
    setText('#service-total-days', persianNumber(totalCalendar));
    setText('#service-deduction-days', persianNumber(SERVICE_CONFIG.reductionDays));

    let holidayMap = new Map();
    let calendarLoadFailed = false;
    let calendarSourceLabel = 'تعطیلات رسمی بارگذاری نشد';
    let calendarError = '';

    try {
      const response = await fetch(new URL(SERVICE_CONFIG.holidayDataUrl, document.baseURI), {
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        credentials: 'same-origin'
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data || !Array.isArray(data.items) || !Array.isArray(data.coverage)) {
        throw new Error('ساختار فایل تقویم معتبر نیست');
      }
      const firstCalendarYear = getJalaliParts(new Date(`${startISO}T12:00:00Z`)).year;
      const finalCalendarYear = getJalaliParts(new Date(`${endISO}T12:00:00Z`)).year;
      const requiredCalendarYears = [...new Set([firstCalendarYear, finalCalendarYear])];
      if (!requiredCalendarYears.every(year => data.coverage.includes(year))) {
        throw new Error(`پوشش سال‌های ${requiredCalendarYears.join(' و ')} در فایل تقویم کامل نیست`);
      }
      const validItems = data.items.filter(item =>
        item && typeof item.date === 'string' && /^14\d{2}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(item.date) &&
        typeof item.title === 'string' && item.title.trim()
      );
      holidayMap = new Map(validItems.map(item => [item.date, item]));
      if (!holidayMap.size) throw new Error('هیچ تاریخ تعطیلی معتبری در فایل پیدا نشد');
      calendarSourceLabel = `تقویم رسمی ${data.coverage.join(' و ')} · ${holidayMap.size} تاریخ تعطیل`;
    } catch (error) {
      calendarLoadFailed = true;
      calendarError = error?.message || 'دریافت تقویم با خطا روبه‌رو شد';
      console.warn('Official holiday calendar could not be loaded; Fridays-only fallback is active:', error);
      recordActivity('تعطیلات رسمی بارگذاری نشد؛ برای جلوگیری از خالی‌ماندن داشبورد، فقط جمعه‌ها از روزهای حضور حذف شدند.', 'warning');
    }

    const fullRange = countServiceDays(startISO, endISO, holidayMap);
    renderServiceHolidayList(fullRange.holidayDates);
    initServiceMonthCalendar({ startISO, endISO, holidayMap });
    setText('#service-calendar-source', calendarLoadFailed
      ? `خطای بارگذاری تقویم: ${calendarError} · محاسبه موقت با حذف جمعه‌ها انجام می‌شود.`
      : calendarSourceLabel);
    setText('#service-calendar-meta', calendarLoadFailed
      ? 'برای شمارش تعطیلات رسمی، فایل data/iran-holidays.json باید همراه سایت منتشر شود. پس از اصلاح مسیر یا فایل، صفحه را تازه‌سازی کن.'
      : 'مبنای داده: تقویم رسمی مرکز تقویم مؤسسه ژئوفیزیک دانشگاه تهران؛ مناسبت‌های غیرتعطیل در شمارنده حضور لحاظ نمی‌شوند.');
    setText('#service-duty-total', persianNumber(fullRange.dutyDays));
    setText('#service-holiday-total', persianNumber(fullRange.officialHolidays));
    setText('#service-offday-total', persianNumber(fullRange.daysOff));
    if (calendarChip) {
      calendarChip.innerHTML = calendarLoadFailed
        ? '<i class="fas fa-triangle-exclamation" aria-hidden="true"></i> حالت جایگزین · فقط جمعه‌ها'
        : '<i class="fas fa-calendar-check" aria-hidden="true"></i> تقویم رسمی ایران · بارگذاری شد';
      calendarChip.classList.toggle('is-fallback', calendarLoadFailed);
    }

    const update = () => {
      const now = new Date();
      const todayISO = getTehranTodayIso(now);
      const elapsedCalendar = Math.min(totalCalendar, Math.max(0,
        todayISO < startISO ? 0 : dayDifference(startISO, todayISO) + 1));
      const remainingCalendar = Math.max(0, dayDifference(todayISO, endISO));
      const remainingMs = Math.max(0, deadline.getTime() - now.getTime());
      const elapsedMs = Math.max(0, Math.min(now.getTime(), deadline.getTime()) - start.getTime());
      const elapsedHours = Math.floor(elapsedMs / 3600000);
      const elapsedMinutes = Math.floor(elapsedMs / 60000);
      const elapsedSeconds = Math.floor(elapsedMs / 1000);

      const completedThroughISO = todayISO < startISO ? null : (todayISO > endISO ? endISO : todayISO);
      const elapsedDutyRange = completedThroughISO
        ? countServiceDays(startISO, completedThroughISO, holidayMap)
        : { dutyDays: 0 };
      const remainingStartISO = todayISO < startISO ? startISO : addIsoDays(todayISO, 1);
      const remainingRange = remainingStartISO <= endISO
        ? countServiceDays(remainingStartISO, endISO, holidayMap)
        : { calendarDays: 0, fridays: 0, officialHolidays: 0, overlap: 0, daysOff: 0, dutyDays: 0, holidayDates: [] };
      const completedDuty = Math.min(fullRange.dutyDays, elapsedDutyRange.dutyDays || 0);
      const remainingDuty = Math.max(0, fullRange.dutyDays - completedDuty);
      const progress = fullRange.dutyDays > 0
        ? Math.min(100, Math.max(0, completedDuty / fullRange.dutyDays * 100)) : 100;
      const pct = progress.toFixed(1);
      const remHours = Math.floor((remainingMs % SERVICE_DAY) / 3600000);
      const remMinutes = Math.floor((remainingMs % 3600000) / 60000);
      const remSeconds = Math.floor((remainingMs % 60000) / 1000);
      const completedDate = todayISO < startISO ? start : (todayISO > endISO ? deadline : new Date(`${todayISO}T12:00:00+03:30`));
      const completedCalendar = jalaliDateDifference(start, completedDate);

      if (fill) fill.style.width = `${pct}%`;
      if (marker) marker.style.left = `${pct}%`;
      if (percent) percent.textContent = `${new Intl.NumberFormat('fa-IR', { maximumFractionDigits: 1 }).format(progress)}٪`;
      if (progressBar) progressBar.setAttribute('aria-valuenow', String(Math.round(progress)));

      setText('#remaining-days', persianNumber(remainingCalendar));
      setText('#service-rem-days', persianNumber(Math.floor(remainingMs / SERVICE_DAY)));
      setText('#service-rem-hours', persianNumber(remHours).padStart(2, '۰'));
      setText('#service-rem-minutes', persianNumber(remMinutes).padStart(2, '۰'));
      setText('#service-rem-seconds', persianNumber(remSeconds).padStart(2, '۰'));
      setText('#service-countdown-calendar', remainingMs > 0
        ? `${persianNumber(remainingCalendar)} روز تقویمی · ${persianNumber(remainingDuty)} روز حضور تا ترخیص`
        : 'زمان محاسباتی پایان خدمت فرا رسیده است');
      setText('#service-elapsed-calendar', `${persianNumber(completedCalendar.years)} سال · ${persianNumber(completedCalendar.months)} ماه · ${persianNumber(completedCalendar.days)} روز`);
      setText('#service-elapsed-days', persianNumber(elapsedCalendar));
      setText('#service-elapsed-days-inline', persianNumber(elapsedCalendar));
      setText('#service-elapsed-hours', persianNumber(elapsedHours));
      setText('#service-elapsed-minutes', persianNumber(elapsedMinutes));
      setText('#service-elapsed-seconds', persianNumber(elapsedSeconds));
      setText('#service-duty-elapsed', persianNumber(completedDuty));
      setText('#service-duty-remaining', persianNumber(remainingDuty));
      setText('#service-duty-remaining-inline', persianNumber(remainingDuty));
      setText('#service-future-fridays', persianNumber(remainingRange.fridays));
      setText('#service-future-holidays', persianNumber(remainingRange.officialHolidays - remainingRange.overlap));
      setText('#service-future-offdays', persianNumber(remainingRange.daysOff));
      setText('#service-duty-progress-note', `${persianNumber(completedDuty)} از ${persianNumber(fullRange.dutyDays)} روز حضور محاسبه‌شده تکمیل شده است.`);
      setText('#service-last-update', tehranDateTimeFormatter.format(now));

      const completedService = todayISO >= endISO;
      root.classList.toggle('service-completed', completedService);
      setText('#service-summary-status-text', completedService ? 'COMPLETED' : 'LIVE TRACKER');
      setText('#service-live-label', completedService ? 'COMPLETE' : 'LIVE');
      if (completedService) setText('#service-countdown-calendar', 'به تاریخ پایان محاسباتی رسیده‌ایم؛ تاریخ نهایی را با یگان تطبیق بده.');
    };

    update();
    window.setInterval(() => { if (!document.hidden) update(); }, 1000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) update(); });
  }

  function initMaps(){const d=$('#journey-details');if(!d)return;let loaded=false;d.addEventListener('toggle',async()=>{if(!d.open||loaded)return;loaded=true;try{if(!window.L){const css=document.createElement('link');css.rel='stylesheet';css.href='https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';document.head.appendChild(css);await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';s.onload=res;s.onerror=rej;document.head.appendChild(s);});}const locations=[['map-school',29.623503,52.475145,'Tohidi High School'],['map-uni',29.625778,52.493417,'Zand Institute'],['map-service',29.62875,51.64139,'Service Location']];locations.forEach(([id,lat,lng,label])=>{const el=$(`#${id}`);if(!el||el.dataset.ready)return;const map=L.map(el).setView([lat,lng],14);L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'&copy; OpenStreetMap contributors'}).addTo(map);L.marker([lat,lng]).addTo(map).bindPopup(label);el.dataset.ready='1';setTimeout(()=>map.invalidateSize(),150);});}catch(_){toast('Map module could not be loaded.','error');}});}
  function initHaiku(){const jp=$('#haiku-jp'),en=$('#haiku-en'),a=$('#haiku-author');if(!jp||!en||!a)return;const hs=[{jp:'古池や\n蛙飛びこむ\n水の音',en:'Old pond —\na frog jumps in,\nsound of water.',a:'Matsuo Bashō'},{jp:'蛍の火や\n吹き消す風の\n恋しき',en:"Firefly's light —\nthe wind that blows it out\nis dear to me.",a:'Kobayashi Issa'},{jp:'我死なば\n筆を捨てよと\n蝉の声',en:'When I die,\nthrow away my brush —\nthe cicada’s cry.',a:'Miyamoto Musashi'},{jp:'荒海や\n佐渡によこたふ\n天の川',en:'Rough sea —\nstretching out towards Sado,\nthe Milky Way.',a:'Matsuo Bashō'}];let i=0;const show=()=>{jp.innerHTML=escapeHTML(hs[i].jp).replace(/\n/g,'<br>');en.textContent=hs[i].en;a.textContent=`— ${hs[i].a}`};show();if(!reducedMotion())setInterval(()=>{i=(i+1)%hs.length;show();},8000);}
  function initCopy(){ $$('[data-copy-target]').forEach(b=>b.addEventListener('click',async()=>{const t=$(`#${b.dataset.copyTarget}`);if(!t)return;try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(t.textContent.trim());else{const x=document.createElement('textarea');x.value=t.textContent.trim();document.body.appendChild(x);x.select();document.execCommand('copy');x.remove();}const old=b.innerHTML;b.innerHTML='<i class="fas fa-check"></i> Copied';b.classList.add('copied');toast('Wallet address copied.','success');setTimeout(()=>{b.innerHTML=old;b.classList.remove('copied');},1800);}catch(_){toast('Copy failed. Please copy manually.','error');}})); $('#copy-profile')?.addEventListener('click',async()=>{try{await navigator.clipboard.writeText('Mehrdad Behrouzi — Computer Engineer, IoT & Embedded Developer\nhttps://mehrdadmb2.github.io/mehrdad-dev/');toast('Profile link copied.','success');}catch(_){toast('Could not copy profile link.','error');}});}

  async function loadGithub(){const btn=$('#refresh-github');const run=async()=>{btn?.classList.add('spinning');try{const [{repos,source},user]=await Promise.all([getRepos(),fetchJSON(`${CONFIG.githubApi}/users/${CONFIG.githubUser}`)]);allRepos=repos.filter(r=>!r.private&&!r.archived);allLiveSites=discoverSites(allRepos);renderStats(user,allRepos,source);renderProjects();renderSites();}catch(e){console.warn(e);const stale=readCache(true);if(Array.isArray(stale)){allRepos=stale.filter(r=>!r.private&&!r.archived);allLiveSites=discoverSites(allRepos);renderStats(null,allRepos,'stale-cache');renderProjects();renderSites();}else{if($('#github-status'))$('#github-status').textContent='GitHub temporarily unavailable';toast('GitHub data could not be loaded. The rest of the site is still available.','error');}}finally{btn?.classList.remove('spinning');}};btn?.addEventListener('click',run);await run();}
  function initMotionEnhancements() {
    const selector = [
      '.project-card', '.website-card', '.contact-card', '.donate-card',
      '.service-hero-panel', '.service-countdown-card', '.service-progress-panel',
      '.service-duty-card', '.service-metric-card', '.service-detail-card',
      '.service-calendar-widget', '.location-card'
    ].join(',');
    const finePointer = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
    const shouldAnimate = finePointer && !reducedMotion();

    const enhance = element => {
      if (!(element instanceof HTMLElement) || element.classList.contains('reactbits-surface')) return;
      element.classList.add('reactbits-surface');
      const spotlight = document.createElement('span');
      spotlight.className = 'reactbits-spotlight';
      spotlight.setAttribute('aria-hidden', 'true');
      element.prepend(spotlight);

      if (!shouldAnimate) return;
      element.addEventListener('pointermove', event => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--spot-x', `${Math.max(0, Math.min(rect.width, event.clientX - rect.left))}px`);
        element.style.setProperty('--spot-y', `${Math.max(0, Math.min(rect.height, event.clientY - rect.top))}px`);
      }, { passive: true });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--spot-x', '50%');
        element.style.setProperty('--spot-y', '50%');
      }, { passive: true });
    };

    const enhanceTree = node => {
      if (!(node instanceof Element)) return;
      if (node.matches(selector)) enhance(node);
      node.querySelectorAll(selector).forEach(enhance);
    };

    document.querySelectorAll(selector).forEach(enhance);

    // GitHub project/site cards are created asynchronously after the first page paint.
    // Observe additions so dynamically rendered cards receive the same micro-interaction.
    if ('MutationObserver' in window && document.body) {
      const observer = new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(enhanceTree));
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  function initFooter(){if($('#current-year'))$('#current-year').textContent=new Date().getFullYear();}

  async function boot(){
    document.body.classList.add('loading');
    const safe=(fn)=>{
      const report = error => {
        console.warn('Optional module error:', error);
        recordActivity(`${fn.name || 'Optional module'} could not initialize. Other page features will continue running.`, 'error');
      };
      try {
        const result = fn();
        if (result && typeof result.then === 'function') result.catch(report);
      } catch (error) { report(error); }
    };
    safe(initNotificationCenter);safe(initTheme);safe(initMatrixLoader);safe(initGalaxy);safe(initTravelAndBirthday);safe(initNavigation);safe(initScroll);safe(initTyping);safe(initProjectControls);safe(initCommandPalette);safe(initSkills);safe(initRoadmap);safe(initMaps);safe(initHaiku);safe(initCopy);safe(initInteractions);safe(initMotionEnhancements);safe(initFooter);
    recordActivity('Portfolio initialized. Core interface modules are ready.', 'success');
    try{await loadGithub();}catch(e){console.warn(e);}
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
