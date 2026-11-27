const translations = {
  "商业与效率": "Business & Productivity",
  "美妆与护肤": "Beauty & Skincare",
  "时尚与穿搭": "Fashion & Style",
  "健康与运动": "Health & Fitness",
  "美食与生活": "Food & Lifestyle",
  "旅行与户外": "Travel & Outdoors",
  "亲子与家庭": "Parenting & Family",
  "游戏与娱乐": "Gaming & Entertainment",
  "设计与创作": "Design & Creativity",
  "教育与知识": "Education",
  "未分类": "Uncategorized",
  "AI 与科技": "AI & Tech",
  "频道作品封面": "Channel video thumbnail",
  "主页头像": "Profile photo",
  "原表记录": "Source spreadsheet",
  "公开主页 · 2026-11-17": "Public profile · Nov 17, 2026",
  "原表达人类型": "Based on the source category.",
  "公开简介关键词归类，可手动调整": "Based on keywords in the public bio.",
  "同平台、同分类、粉丝数 0.5–2 倍的历史合作报价四分位区间；交付形式和权益未统一，不是达人承诺价。": "Middle 50% of historical rates for accounts on the same platform and in the same niche, with 0.5–2× the followers. Deliverables and rights vary.",
  "YTB-专属视频": "Dedicated YouTube video",
  "Short / 其他报价 USD": "Short / other rate (USD)",
  "Integration 报价 USD": "Integration rate (USD)",
  "达人报价": "Creator rate",
  "YTB-视频植入(60s-90s)": "YouTube integration (60–90s)",
  "报价": "Rate",
  "内部价格": "Internal rate",
  "Dedicated 报价 USD": "Dedicated video rate (USD)"
};
const translate = value => Object.hasOwn(translations, value) ? translations[value] : value;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=s=>{try{const u=new URL(s,location.href);return ['https:','http:'].includes(u.protocol)?escape(u.href):'#'}catch{return '#'}};
const int=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(n);
const compact=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,'')+'K':int(n);
const money=(n,c='USD')=>({USD:'$',EUR:'€',CNY:'¥'}[c]||c+' ')+int(n);
const platformLogos={YouTube:'youtube.png',Instagram:'instagram.webp',TikTok:'tiktok.png',X:'x.png',LinkedIn:'linkedin.png'};
const platformLogo=platform=>platformLogos[platform]?`<img class="platform-icon" src="assets/platforms/${platformLogos[platform]}" alt="${escape(platform)}" title="${escape(platform)}" width="18" height="18">`:'';
const baseCategories=['AI & Tech','Business & Productivity','Beauty & Skincare','Fashion & Style','Health & Fitness','Food & Lifestyle','Travel & Outdoors','Parenting & Family','Gaming & Entertainment','Design & Creativity','Education'];
let creators=[],filtered=[],limit=32,view='creators',selected=null,overrides={},custom=[];
try{overrides=JSON.parse(localStorage.getItem('influcio-categories-v1')||'{}');custom=JSON.parse(localStorage.getItem('influcio-custom-categories-v1')||'[]')}catch{}
custom = [...new Set(custom.map(translate))];
for (const id of Object.keys(overrides)) {
  if (Array.isArray(overrides[id])) overrides[id] = [...new Set(overrides[id].map(translate))];
}
const cats=r=>Array.isArray(overrides[r.id])?(overrides[r.id].length?overrides[r.id]:['Uncategorized']):r.categories;
const estimateFor=r=>r.estimate&&[...cats(r)].sort().join('|')===[...r.categories].sort().join('|')?r.estimate:null;
const allCategories=()=>[...new Set([...baseCategories,...custom,...creators.flatMap(cats)])];
const toast=message=>{$('#toast').textContent=message;$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2400)};
function store(){try{localStorage.setItem('influcio-categories-v1',JSON.stringify(overrides));localStorage.setItem('influcio-custom-categories-v1',JSON.stringify(custom));return true}catch{toast('Changes apply to this session only. Browser storage is unavailable.');return false}}
function option(el,values,first){const old=el.value;el.innerHTML=`<option value="">${first}</option>`+values.map(v=>`<option value="${escape(v)}">${escape(v)}</option>`).join('');if(values.includes(old))el.value=old}
function refreshOptions(){option($('#category'),allCategories().sort((a,b)=>a==='Uncategorized'?1:b==='Uncategorized'?-1:a.localeCompare(b,'en')),'All categories')}
function normalizeSearch(value) {
  return String(value || '').normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}
const formats = {
  'Dedicated YouTube video':'Dedicated video',
  'Dedicated video rate (USD)':'Dedicated video',
  'Integration rate (USD)':'Video integration',
  'YouTube integration (60–90s)':'Video integration',
  'IG reels':'Instagram Reel',
  'Short / other rate (USD)':'Short / other'
};
function matchingOffers(row) {
  const format = $('#format').value;
  const budget = $('#quote').value;
  const [low, high] = budget.split(':').map(Number);
  return row.quotes.filter(offer =>
    (!format || (formats[offer.label] || 'Unspecified format') === format) &&
    (!budget.includes(':') || (offer.currency === 'USD' && Number.isFinite(offer.amount) && offer.amount >= low && offer.amount < high))
  );
}
let shortlist = new Set();
try { shortlist = new Set(JSON.parse(localStorage.getItem('creator-shortlist') || '[]')); } catch {}
const shared = new URLSearchParams(location.hash.slice(1)).get('shortlist');
function renderShortlist() {
  const ids = shared === null ? shortlist : new Set(shared.split(','));
  const byId = new Map(creators.map(row => [row.id, row]));
  const rows = Array.from(ids, id => byId.get(id)).filter(Boolean);
  $('#list-title').textContent = (shared === null ? 'Shortlist' : 'Shared shortlist') + ' (' + rows.length + ')';
  $('#saved-grid').innerHTML = rows.map(row => card(row, false)).join('');
  wireImageErrors($('#saved-grid'));
  $('#no-saved').hidden = rows.length > 0;
  $('#share').hidden = !rows.length;
  $('#share-url').hidden = true;
}
$('#share').onclick = async () => {
  const url = new URL(location.href);
  url.hash = new URLSearchParams({shortlist: shared ?? [...shortlist].join(',')});
  try { await navigator.clipboard.writeText(url.href); toast('Link copied'); }
  catch { const field = $('#share-url'); field.hidden = false; field.value = url.href; field.select(); }
};
function toggleSaved(id) {
  if (shortlist.has(id)) shortlist.delete(id); else shortlist.add(id);
  try { localStorage.setItem('creator-shortlist', JSON.stringify([...shortlist])); }
  catch { toast('Shortlist saved for this session only'); }
  render(); renderShortlist();
}
function matches(r){
 const fields = [r.name, r.handle, r.url, r.platform, r.location, ...cats(r), r.bio, r.sourceName, ...r.lists];
 const searchable = normalizeSearch(fields.join(' '));
 if (!searchTerms.every(term => searchable.includes(term))) return false;
 const platform=$('#platform').value,category=$('#category').value,loc=$('#location').value,list=$('#list').value;
 if(platform&&platform!==r.platform||category&&!cats(r).includes(category)||loc&&loc!==r.location||list&&!r.lists.includes(list))return false;
 const f=$('#followers').value;if(f){const [min,max]=f.split(':').map(Number);if(r.followers==null||r.followers<min||r.followers>=max)return false}
 const q=$('#quote').value;if(q==='known'&&!r.quotes.length||q==='estimate'&&!estimateFor(r))return false;
 if(($('#format').value || q.includes(':')) && !matchingOffers(r).length)return false;return true}
function formatListedRate(price) {
  const amount = money(price.amount, price.currency);
  return price.isStartingPrice ? 'From ' + amount : amount;
}
function card(r, useFilters=true){const cat=cats(r).filter(x=>x!=='Uncategorized').slice(0,2).join(' · ');let price='';
 const listedRate = r.price ? formatListedRate(r.price) : '';
 if(r.price)price=`<span class="card-price" title="Listed rate · ${escape(r.price.label)}">${listedRate}</span>`;
 else if(estimateFor(r))price=`<span class="card-price estimate" title="Estimate based on historical rates">Est. ${money(r.estimate.low)}–${money(r.estimate.high)}</span>`;
 const showOffers = useFilters && ($('#format').value || $('#quote').value.includes(':'));
 const offerRows = showOffers ? [...new Set(matchingOffers(r).map(q => {
   const label = formats[q.label] ? q.label : 'Listed rate';
   const rate = Number.isFinite(q.amount) ? money(q.amount,q.currency) : q.text;
   return '<div class="offer-row"><span>'+escape(label)+'</span><strong>'+escape(rate)+'</strong></div>';
 }))].join('') : '';
 if(showOffers)price='';
 const save = shared === null ? `<button class="save-creator" data-save="${r.id}" aria-label="${shortlist.has(r.id)?'Remove from':'Add to'} shortlist" aria-pressed="${shortlist.has(r.id)}">${shortlist.has(r.id)?'✓':'+'}</button>` : '';
 const photo=r.cover?`<img src="${safeUrl(r.cover)}" alt="${escape(r.name)} · ${escape(r.coverType||'profile image')}" loading="lazy" decoding="async">`:`<span class="letter" aria-label="No public image">${escape((r.name||r.handle).trim().slice(0,1).toUpperCase())}</span>`;
 return `<div class="creator-wrap">${save}<article class="creator" tabindex="0" role="button" aria-label="View ${escape(r.name)}" data-id="${r.id}"><div class="portrait ${r.coverType==='Channel video thumbnail'?'video-cover':''}">${photo}<div class="portrait-info"><span class="platform-badge">${platformLogo(r.platform)} ${r.followers!=null?compact(r.followers):escape(r.platform)}</span><h3>${escape(r.name)}</h3></div></div><div class="card-row"><span class="card-category">${escape(cat||'@'+r.handle)}</span>${price}</div>${r.location?`<div class="card-footer">${escape(r.location)}</div>`:''}${offerRows}</article></div>`}
function wireImageErrors(root){root.querySelectorAll('img').forEach(img=>img.addEventListener('error',()=>{if(img.classList.contains('platform-icon')){img.replaceWith(document.createTextNode(img.closest('.platform-badge') && !img.parentElement.textContent.includes(img.alt) ? img.alt : ''));return}img.hidden=true;const p=img.closest('.portrait');if(img.parentElement===p && p && !p.querySelector('.letter')){const e=document.createElement('span');e.className='letter';e.textContent='◌';p.prepend(e)}},{once:true}))}
let searchTerms = [];
function render(){searchTerms=normalizeSearch($('#search').value).split(' ').filter(Boolean);filtered=creators.filter(matches);const sort=$('#sort').value;if(sort==='followers-desc')filtered.sort((a,b)=>(b.followers??-1)-(a.followers??-1));else if(sort==='followers-asc')filtered.sort((a,b)=>(a.followers??Infinity)-(b.followers??Infinity));else if(sort==='name')filtered.sort((a,b)=>a.name.localeCompare(b.name));
 $('#result-title').textContent=`Discover ${int(filtered.length)} creator accounts`;$('#grid').innerHTML=filtered.slice(0,limit).map(r=>card(r)).join('');wireImageErrors($('#grid'));$('#empty').hidden=filtered.length>0;$('#scroll-end').hidden=limit>=filtered.length;$('#shown-count').textContent=filtered.length?`Showing ${int(Math.min(limit,filtered.length))} / ${int(filtered.length)}`:'';
 $('#clear').hidden=!document.querySelector('#search').value && !Array.from(document.querySelectorAll('.filterbar select:not(#sort)')).some(el=>el.value);$$('.filterbar select').forEach(select => {
   const button = select.nextElementSibling;
   button.classList.toggle('applied', select.selectedIndex > 0);
   button.textContent = select.selectedOptions[0]?.text || select.getAttribute('aria-label');
   button.setAttribute('aria-label', select.getAttribute('aria-label') + ', ' + button.textContent);
 });}
function filterChanged(){limit=32;render()}
function clear(){['search','platform','category','followers','location','format','quote','list'].forEach(id=>$('#'+id).value='');filterChanged()}
function showView(v){view=v;$('#shortlist-view').hidden=v!=='shortlist';if(v==='shortlist')renderShortlist();$('#creators-view').hidden=v!=='creators';$('#categories-view').hidden=v!=='categories';$$('.nav').forEach(n=>n.classList.toggle('active',n.dataset.view===v));if(v==='categories')renderCategories();window.scrollTo({top:0,behavior:'instant'})}
function renderCategories(){const categories=allCategories();$('#categories-grid').innerHTML=categories.map(c=>{const rows=creators.filter(r=>cats(r).includes(c)),photos=rows.filter(r=>r.cover).slice(0,3);return `<button class="category-card" data-category="${escape(c)}"><div class="category-mosaic">${photos.length?photos.map(r=>`<img src="${safeUrl(r.cover)}" loading="lazy" alt="${escape(r.name)}">`).join(''):`<span class="category-placeholder">${escape(c.slice(0,1))}</span>`}</div><div class="category-label"><strong>${escape(c)}</strong><span>${int(rows.length)} accounts →</span></div></button>`}).join('');wireImageErrors($('#categories-grid'))}
function dismiss(dialog) {
  if (!dialog.open || dialog.classList.contains('leaving')) return;
  dialog.classList.add('leaving');
  Promise.allSettled(dialog.getAnimations().map(animation => animation.finished)).then(() => {
    dialog.close();
    dialog.classList.remove('leaving');
  });
}
for (const dialog of $$('dialog')) {
  dialog.addEventListener('cancel', event => { event.preventDefault(); dismiss(dialog); });
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-dismiss]')) return dismiss(dialog);
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dismiss(dialog);
  });
}
let activeFilter;
function closeFilter() {
  if (!activeFilter) return;
  activeFilter.classList.remove('expanded');
  activeFilter.querySelector('button').setAttribute('aria-expanded', 'false');
  activeFilter.querySelector('.choices').inert = true;
  activeFilter = null;
}
for (const select of $$('.filterbar select')) {
  const wrap = document.createElement('div');
  wrap.className = 'filter-control';
  select.before(wrap);
  const trigger = document.createElement('button');
  trigger.className = 'filter-trigger';
  trigger.setAttribute('aria-expanded', 'false');
  const menu = document.createElement('div');
  menu.className = 'choices';
  menu.inert = true;
  menu.id = select.id + '-choices';
  trigger.setAttribute('aria-controls', menu.id);
  wrap.append(select, trigger, menu);
  select.hidden = true;
  trigger.onclick = () => {
    const reopen = activeFilter !== wrap;
    closeFilter();
    if (!reopen) return;
    activeFilter = wrap;
    menu.replaceChildren(...Array.from(select.options, opt => {
      const item = document.createElement('button');
      item.textContent = opt.text;
      item.classList.toggle('current', opt.selected);
      item.onclick = () => {
        select.value = opt.value;
        select.dispatchEvent(new Event('change'));
        closeFilter();
        trigger.focus();
      };
      return item;
    }));
    const available = document.documentElement.clientWidth - wrap.getBoundingClientRect().left - 8;
    menu.style.maxWidth = Math.max(wrap.clientWidth, Math.min(220, available)) + 'px';
    menu.inert = false;
    wrap.classList.add('expanded');
    trigger.setAttribute('aria-expanded', 'true');
    menu.querySelector('.current')?.focus({preventScroll:true});
  };
  menu.onkeydown = event => {
    const step = {ArrowDown:1, ArrowUp:-1}[event.key];
    if (!step) return;
    event.preventDefault();
    const items = [...menu.children];
    items[(items.indexOf(document.activeElement)+step+items.length)%items.length].focus();
  };
  wrap.onfocusout = event => { if (!wrap.contains(event.relatedTarget) && activeFilter === wrap) closeFilter(); };
}
document.addEventListener('pointerdown', event => { if (!activeFilter?.contains(event.target)) closeFilter(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeFilter) {
    const trigger = activeFilter.querySelector('button');
    closeFilter();
    trigger.focus();
  }
});
function openProfile(id){const r=creators.find(x=>x.id===id);if(!r)return;selected=r;
 const quoteHtml=r.quotes.length?`<section class="detail-section"><h3>Listed rate</h3>${r.quotes.map(q=>`<div class="quote-item"><div>${escape(q.label)}<small>${escape(q.source)} · ${escape(q.currency)}</small></div><div class="quote-value">${q.amount?money(q.amount,q.currency):escape(q.text)}</div></div>`).join('')}</section>`:'';
 const est=estimateFor(r)?`<section class="detail-section" id="estimate-section"><h3>Estimated rate</h3><div class="estimate-panel"><strong>${money(r.estimate.low)} – ${money(r.estimate.high)}</strong><p>Estimated campaign budget · ${r.estimate.sampleCount} comparable accounts · low confidence</p><p>${escape(r.estimate.basis)}</p></div></section>`:'';
 $('#profile-content').innerHTML=`<div class="profile-top"><div>${r.cover?`<img class="profile-photo" src="${safeUrl(r.cover)}" alt="${escape(r.name)}">`:`<div class="profile-initial">${escape(r.name.slice(0,1))}</div>`}</div><div class="profile-main"><span class="tag platform-tag">${platformLogo(r.platform)}${escape(r.platform)}</span><h2>${escape(r.name)}</h2><div class="handle">@${escape(r.handle)}</div><div class="profile-tags">${cats(r).filter(c=>c!=='Uncategorized').map(c=>`<span class="tag">${escape(c)}</span>`).join('')}</div><div class="facts">${r.followers!=null?`<div class="fact"><strong>${compact(r.followers)}</strong><small>Followers / subscribers</small></div>`:''}${r.price?`<div class="fact"><strong>${formatListedRate(r.price)}</strong><small>Listed rate</small></div>`:''}</div>${r.location?`<div class="handle">${escape(r.location)}</div>`:''}<div class="profile-actions"><a class="solid" href="${safeUrl(r.url)}" target="_blank" rel="noopener noreferrer">Open profile ↗</a><button class="outline" id="edit-categories">Edit categories</button></div></div></div><div class="profile-body">${r.bio?`<section class="detail-section"><p class="bio">${escape(r.bio)}</p></section>`:''}${quoteHtml}${est}<section class="detail-section" id="category-edit-section" hidden><h3>Categories</h3><div class="category-editor">${allCategories().filter(c=>c!=='Uncategorized').map(c=>`<button class="category-toggle ${cats(r).includes(c)?'on':''}" data-category-toggle="${escape(c)}">${escape(c)}</button>`).join('')}</div></section></div>`;
 $('#edit-categories').onclick=()=>{const s=$('#category-edit-section');s.hidden=!s.hidden;if(!s.hidden)s.scrollIntoView({behavior:'smooth',block:'nearest'})};if(!$('#profile-dialog').open){$('#profile-dialog').showModal();$('#profile-dialog').scrollTop=0;}}
$('#profile-content').addEventListener('click',e=>{const b=e.target.closest('[data-category-toggle]');if(!b||!selected)return;const c=b.dataset.categoryToggle;let values=cats(selected).filter(x=>x!=='Uncategorized');values=values.includes(c)?values.filter(x=>x!==c):[...values,c];overrides[selected.id]=values;store();b.classList.toggle('on',values.includes(c));$('.profile-main .profile-tags').innerHTML=values.map(c=>`<span class="tag">${escape(c)}</span>`).join('');openProfile(selected.id);$('#category-edit-section').hidden=false;refreshOptions();render();if(view==='categories')renderCategories()});
for(const grid of [$('#grid'),$('#saved-grid')]) {
grid.addEventListener('click',e=>{const save=e.target.closest('[data-save]');if(save){toggleSaved(save.dataset.save);return}const card=e.target.closest('[data-id]');if(card)openProfile(card.dataset.id)});grid.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-id]')){e.preventDefault();openProfile(e.target.dataset.id)}});
}
$('#categories-grid').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(!b)return;clear();$('#category').value=b.dataset.category;showView('creators');filterChanged()});
$('#profile-dialog .close').onclick=()=>dismiss($('#profile-dialog'));
$$('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));$('#searchform').onsubmit=e=>{e.preventDefault();filterChanged()};let debounce;$('#search').oninput=()=>{clearTimeout(debounce);debounce=setTimeout(filterChanged,160)};
['platform','category','followers','location','format','quote','list','sort'].forEach(id=>$('#'+id).onchange=filterChanged);$('#clear').onclick=clear;$('#empty-clear').onclick=clear;new IntersectionObserver(entries => {
  if (!entries.some(entry => entry.isIntersecting) || view !== 'creators' || limit >= filtered.length) return;
  const next = filtered.slice(limit, limit + 32);
  const batch = document.createElement('template');
  batch.innerHTML = next.map(row => card(row)).join('');
  wireImageErrors(batch.content);
  $('#grid').append(batch.content);
  limit += next.length;
  $('#shown-count').textContent = `Showing ${int(limit)} / ${int(filtered.length)}`;
  $('#scroll-end').hidden = limit >= filtered.length;
}, {rootMargin:'0px 0px 400px 0px'}).observe($('#scroll-end'));
$('#new-category').onclick=()=>{$('#category-name').value='';$('#category-dialog').showModal()};$('#cancel-category').onclick=()=>dismiss($('#category-dialog'));$('#category-form').onsubmit=e=>{e.preventDefault();const name=$('#category-name').value.trim();if(!name)return;if(allCategories().includes(name)){toast('This category already exists');return}custom.push(name);const saved=store();refreshOptions();renderCategories();dismiss($('#category-dialog'));if(saved)toast('Category created')};
try{const response=await fetch('creators.json');if(!response.ok)throw Error(response.status);const data=await response.json();creators=data.creators.map(row => ({...row, categories: row.categories.map(translate), coverType: translate(row.coverType), categoryBasis: translate(row.categoryBasis), followersSource: translate(row.followersSource), quotes: row.quotes.map(q => ({...q, label: translate(q.label)})), estimate: row.estimate && {...row.estimate, basis: translate(row.estimate.basis)}}));option($('#format'),[...new Set([...Object.values(formats),'Unspecified format'])],'All formats');option($('#platform'),[...new Set(creators.map(r=>r.platform))].sort(),'All platforms');refreshOptions();option($('#location'),[...new Set(creators.map(r=>r.location).filter(Boolean))].sort(),'Location');option($('#list'),[...new Set(creators.flatMap(r=>r.lists))].sort(),'Source list');render();if(shared!==null)showView('shortlist')}catch(error){$('#result-title').textContent='Unable to load creators';$('#grid').innerHTML='<p>Refresh to try again.</p>';console.error(error)}
