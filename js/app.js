import {siteConfig,services,packages} from './config.js';
import {getPortfolio,getPublicReviews,submitReview} from './supabase.js';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
const whatsapp=`https://wa.me/${siteConfig.contact.phoneInternational}?text=${encodeURIComponent(siteConfig.contact.whatsappMessage)}`;
$$('.js-whatsapp').forEach(a=>{a.href=whatsapp;a.target='_blank';a.rel='noopener'}); $$('.js-phone').forEach(a=>a.href=`tel:${siteConfig.contact.phoneDisplay}`); $('#year').textContent=new Date().getFullYear();
let serviceIndex=0,serviceAnimating=false,servicePointer=null,suppressServiceClick=false;
function renderServiceDeck(){
 const track=$('#servicesDeckTrack');if(!track)return;
 const count=services.length;
 track.innerHTML=[0,1,2].map(offset=>{
  const index=(serviceIndex+offset)%count,[title,description]=services[index];
  return `<a class="service-deck-card glass deck-position-${offset}" href="${whatsapp}" target="_blank" rel="noopener" data-deck-offset="${offset}" aria-label="Discuss ${esc(title)} with Ad Hub on WhatsApp">
   <div class="service-deck-top"><span class="icon">${String(index+1).padStart(2,'0')}</span><span class="deck-index">SERVICE ${String(index+1).padStart(2,'0')}</span></div>
   <div class="service-deck-copy"><h3>${title}</h3><p>${description}</p></div>
   <div class="service-deck-bottom"><span>AD HUB · DISCUSS ON WHATSAPP</span><span>↗</span></div>
  </a>`;
 }).join('');
 $('#servicesCounter').textContent=`${String(serviceIndex+1).padStart(2,'0')} / ${String(count).padStart(2,'0')}`;
}
function moveServiceDeck(direction){
 if(serviceAnimating||!services.length)return;
 serviceAnimating=true;
 const top=$('.service-deck-card.deck-position-0');
 if(top)top.classList.add(direction>0?'deck-leave-next':'deck-leave-prev');
 window.setTimeout(()=>{
  serviceIndex=(serviceIndex+direction+services.length)%services.length;
  renderServiceDeck();serviceAnimating=false;
 },260);
}
$('#servicesNext').onclick=()=>moveServiceDeck(1);
$('#servicesPrev').onclick=()=>moveServiceDeck(-1);
const servicesDeck=$('#servicesDeckTrack');
servicesDeck.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;servicePointer={x:e.clientX,y:e.clientY};});
servicesDeck.addEventListener('pointerup',e=>{
 if(!servicePointer)return;
 const dx=e.clientX-servicePointer.x,dy=e.clientY-servicePointer.y;servicePointer=null;
 if(Math.max(Math.abs(dx),Math.abs(dy))<42)return;
 suppressServiceClick=true;
 moveServiceDeck((dx<0||dy<0)?1:-1);
});
servicesDeck.addEventListener('pointercancel',()=>servicePointer=null);
servicesDeck.addEventListener('click',e=>{if(suppressServiceClick){e.preventDefault();e.stopPropagation();suppressServiceClick=false;}},true);
renderServiceDeck();
packages.forEach(p=>$('#pricingGrid').insertAdjacentHTML('beforeend',`<article class="price-card glass reveal ${p.featured?'featured':''}">${p.featured?'<span class="popular">Popular format</span>':''}<h3>${p.duration}</h3><div class="price">${p.price}</div><ul class="features">${p.features.map(f=>`<li>${f}</li>`).join('')}</ul><a class="btn ${p.featured?'btn-primary':''}" target="_blank" rel="noopener" href="${whatsapp}">Choose Package</a></article>`));
const trust=['24 Hours Guaranteed Delivery','Professional Cinematic Visuals','AI-Powered Production','Creative Storytelling','Professional Voice Over','Custom Business Advertisements','Flexible Video Durations','Direct WhatsApp Support']; trust.forEach(t=>$('#trustGrid').insertAdjacentHTML('beforeend',`<article class="service-card glass reveal" style="min-height:150px"><div class="icon">✦</div><h3>${t}</h3></article>`));
async function renderPublicReviews(){
 const grid=$('#reviewsGrid');
 try{const reviews=await getPublicReviews();grid.innerHTML=reviews.map(r=>`<article class="review glass reveal"><div class="stars" aria-label="${r.rating} out of 5 stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div><blockquote>“${esc(r.review_text)}”</blockquote><strong>${esc(r.name)}</strong><span class="muted">${esc(r.business||'')}</span></article>`).join('')||'<div class="notice">No published reviews yet. Be the first to share your experience.</div>';observeReveals(grid)}catch(error){grid.innerHTML='<div class="notice">Client reviews are temporarily unavailable.</div>';console.error(error)}
}
renderPublicReviews();
const reviewForm=$('#reviewForm');
if(reviewForm){let chosenRating=5;const ratingInput=$('#reviewRating');$$('[data-rating]').forEach(b=>b.addEventListener('click',()=>{chosenRating=Number(b.dataset.rating);ratingInput.value=chosenRating;$$('[data-rating]').forEach(x=>{x.classList.toggle('selected',Number(x.dataset.rating)<=chosenRating);x.setAttribute('aria-pressed',String(Number(x.dataset.rating)===chosenRating))})}));
 reviewForm.addEventListener('submit',async e=>{e.preventDefault();const button=$('#submitReview');const status=$('#reviewStatus');button.disabled=true;button.textContent='Submitting…';status.textContent='';try{await submitReview({name:$('#reviewName').value.trim(),business:$('#reviewBusiness').value.trim(),review_text:$('#reviewText').value.trim(),rating:chosenRating});reviewForm.reset();chosenRating=5;ratingInput.value='5';$$('[data-rating]').forEach(x=>x.classList.toggle('selected',Number(x.dataset.rating)<=5));status.textContent='Thank you! Your review has been submitted and will appear after approval.'}catch(error){status.textContent=error.message}finally{button.disabled=false;button.textContent='Submit Review'}})}

Object.entries(siteConfig.social).filter(([,url])=>url).forEach(([name,url])=>$('#socialLinks').insertAdjacentHTML('beforeend',`<a href="${url}" target="_blank" rel="noopener">${name}</a>`));
let state={categories:[],videos:[],active:'Featured'};
function card(v){const media=v.video_url?`<video class="card-video" muted autoplay loop playsinline preload="metadata" poster="${esc(v.thumbnail_url||'./assets/poster.svg')}" aria-label="${esc(v.title)} preview"><source src="${esc(v.video_url)}"></video>`:`<img loading="lazy" src="${esc(v.thumbnail_url||'./assets/poster.svg')}" alt="${esc(v.title)} video thumbnail">`;return `<article class="work-card glass reveal" data-video="${esc(v.id)}"><div class="thumb">${media}<span class="play">▶</span>${v.is_demo?'<span class="demo-badge">DEMO PLACEHOLDER</span>':''}</div><div class="work-info"><small>${esc(v.category)}</small><h3>${esc(v.title)}</h3></div></article>`}
function renderFilters(){const names=['Featured',...state.categories.map(c=>c.name)];$('#portfolioFilters').innerHTML=names.map(n=>`<button class="chip ${state.active===n?'active':''}" data-filter="${esc(n)}">${esc(n)}</button>`).join('')}
function visible(){if(state.active!=='Featured')return state.videos.filter(v=>v.category===state.active).slice(0,6);const realEstate=state.videos.filter(v=>/real estate/i.test(v.category));const featured=state.videos.filter(v=>v.featured&&!realEstate.includes(v));return [...realEstate,...featured].slice(0,6)}
function render(){renderFilters();const ordered=[...visible()].sort((a,b)=>Number(/real estate/i.test(b.category))-Number(/real estate/i.test(a.category))||Number(b.featured)-Number(a.featured));$('#portfolioGrid').innerHTML=ordered.map(card).join('')||'<div class="notice">No videos in this collection yet. Add projects from the admin panel.</div>';bindCards();observeReveals($('#portfolioGrid'));bindVideoRatios($('#portfolioGrid'))}
function bindCards(root=document){$('[data-video]',root).forEach(el=>el.onclick=()=>openVideo(state.videos.find(v=>String(v.id)===el.dataset.video)));observeReveals(root);bindVideoRatios(root)}
function openVideo(v){if(!v)return;$('#videoTitle').textContent=v.title;$('#videoContent').innerHTML=v.video_url?`<video class="video-frame" controls playsinline preload="metadata" poster="${esc(v.thumbnail_url||'./assets/poster.svg')}"><source src="${esc(v.video_url)}">Your browser does not support video.</video><p class="muted">${esc(v.description||'')}</p>`:`<div class="video-frame" style="display:grid;place-items:center"><div class="notice">Video URL not added yet. Manage this entry in the admin panel.</div></div>`;const player=$('#videoContent video');if(player)player.addEventListener('loadedmetadata',()=>{player.style.aspectRatio=`${player.videoWidth}/${player.videoHeight}`});openModal('#videoModal')}
function openCollection(category){$('#modalTitle').textContent=category==='All'?'Complete Portfolio':category;const vids=category==='All'?state.videos:state.videos.filter(v=>v.category===category);$('#modalGrid').innerHTML=vids.map(card).join('')||'<div class="notice">No videos in this collection yet.</div>';bindCards($('#modalGrid'));openModal('#portfolioModal')}
function openModal(s){$(s).classList.add('open');document.body.style.overflow='hidden'}function closeAll(){$$('.modal').forEach(m=>m.classList.remove('open'));document.body.style.overflow=''}
$('#portfolioFilters').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;state.active=b.dataset.filter;render();if(state.active!=='Featured')openCollection(state.active)};$('#viewAll').onclick=()=>openCollection('All');$$('[data-close]').forEach(b=>b.onclick=closeAll);$$('.modal').forEach(m=>m.onclick=e=>{if(e.target===m)closeAll()});document.addEventListener('keydown',e=>{if(e.key==='Escape')closeAll()});
function setHeroShowreel(){
  const featured=state.videos.find(v=>v.featured&&v.video_url)||state.videos.find(v=>v.video_url);
  const host=$('#heroShowreel');
  if(!host)return;
  const sound=$('#heroSoundToggle');
  const poster=featured?.thumbnail_url||'./assets/poster.svg';
  if(featured?.video_url){
    const video=document.createElement('video');
    video.className='hero-showreel-video';
    video.src=featured.video_url;
    video.poster=poster;
    video.autoplay=true;video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='auto';
    video.setAttribute('autoplay','');video.setAttribute('muted','');video.setAttribute('playsinline','');
    video.setAttribute('aria-label',featured.title+' featured video preview');
    const image=host.querySelector('img');
    if(image)image.replaceWith(video);else host.prepend(video);
    $('#heroVideoTitle').textContent=featured.title;
    host.dataset.featuredVideo=String(featured.id);
    video.addEventListener('loadedmetadata',()=>{host.style.aspectRatio=`${video.videoWidth}/${video.videoHeight}`;host.style.height='auto';video.style.aspectRatio=`${video.videoWidth}/${video.videoHeight}`},{once:true});
    const startPreview=()=>{if(!document.hidden&&video.paused)video.play().catch(()=>{});};
    video.addEventListener('playing',()=>{const playButton=host.querySelector('[data-open-showreel]');if(playButton)playButton.hidden=true;},{once:true});
    video.addEventListener('canplay',startPreview,{once:true});
    video.addEventListener('error',()=>console.warn('Hero preview video could not be loaded:',featured.title),{once:true});
    video.load();startPreview();
    document.addEventListener('visibilitychange',startPreview);
    video.addEventListener('click',()=>{if(video.paused)video.play().catch(()=>{});});
    sound.hidden=false;sound.textContent='Unmute sound';sound.setAttribute('aria-pressed','false');
    sound.onclick=()=>{video.muted=!video.muted;sound.textContent=video.muted?'Unmute sound':'Mute sound';sound.setAttribute('aria-pressed',String(!video.muted));if(!video.muted)video.play().catch(()=>{});};
  }else{
    $('#heroVideoTitle').textContent='Upload your first video from the admin panel';
    host.dataset.featuredVideo='';
    sound.hidden=true;
  }
}
$('[data-open-showreel]').onclick=()=>{const id=$('#heroShowreel')?.dataset.featuredVideo;const first=state.videos.find(v=>String(v.id)===id)||state.videos.find(v=>v.featured&&v.video_url)||state.videos.find(v=>v.video_url);if(first)openVideo(first);else{$('#videoTitle').textContent='Ad Hub · Best Creation';$('#videoContent').innerHTML='<div class="video-frame" style="display:grid;place-items:center"><div class="notice">Your featured video will appear here as soon as you upload it in the admin panel.</div></div>';openModal('#videoModal')}};
const nav=$('#nav');addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>20));$('.menu-btn').onclick=()=>$('.nav-links').classList.toggle('open');$$('.nav-links a').forEach(a=>a.onclick=()=>$('.nav-links').classList.remove('open'));
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target)}}),{threshold:.12});function observeReveals(root=document){root.querySelectorAll('.reveal').forEach(el=>observer.observe(el))}function bindVideoRatios(root=document){$('.card-video',root).forEach(video=>video.addEventListener('loadedmetadata',()=>{video.style.aspectRatio=`${video.videoWidth}/${video.videoHeight}`;video.closest('.thumb').style.aspectRatio=`${video.videoWidth}/${video.videoHeight}`},{once:true}))}observeReveals();
getPortfolio().then(data=>{state.categories=data.categories;state.videos=[...data.videos].sort((a,b)=>Number(b.category==='Real Estate')-Number(a.category==='Real Estate'));render();setHeroShowreel()}).catch(error=>console.error('Portfolio could not be loaded',error));
