(function(){
const cfg=window.SITE_CONFIG||{};const ready=window.supabase&&cfg.supabaseUrl&&cfg.supabaseAnonKey&&!cfg.supabaseUrl.includes('YOUR_');
const client=ready?window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseAnonKey):null;
const fallbackBooks=[{id:'the-dawn-of-the-puppets',title:'THE DAWN OF THE PUPPETS',series:'THE WILSON PUPPETS',series_book:'BOOK ONE',genre:'Psychological Science-Fiction Thriller',description:'Heather Scott awakens in an unfamiliar body after a tragic accident. Her memories remain intact, but everything else has changed. As she struggles to rebuild her life, she uncovers scientific ambition, manipulation, and hidden secrets that challenge her understanding of identity and human nature.',short_description:'A psychological science-fiction thriller about identity, memory, and the limits of science.',cover_url:'book-cover-en.jpg',amazon_url:'https://www.amazon.com/dp/B0HJB7YWHV',featured:true,published:true}];
const fallbackBanners=[
{id:'trailer-one',title:'THE DAWN OF THE PUPPETS',eyebrow:'OFFICIAL CINEMATIC TRAILER',description:'Her mind. His body. One prison. Discover the first book in The Wilson Puppets series.',media_type:'video',media_url:'TRAPPED_IN_A_MANS_BODY_Storyboard_Corrected_Final_ArticFoxMusic.mp4',button_text:'Explore the Novel',button_url:'https://www.amazon.com/dp/B0HJB7YWHV',active:true,sort_order:1},
{id:'trailer-two',title:'',eyebrow:'THE WILSON PUPPETS • BOOK ONE',description:'A story of identity, mystery, and unexpected twists that will keep you turning the pages.',media_type:'video',media_url:'TRAPPED_IN_A_MANS_BODY_Trailer_ENGLISH_REPAIRED_FINAL.mp4',button_text:'Discover the Book',button_url:'https://www.amazon.com/dp/B0HJB7YWHV',active:true,sort_order:2},
];
async function fetchRows(table,defaults,filter){if(!client)return defaults;try{let q=client.from(table).select('*');if(filter)q=filter(q);const {data,error}=await q;if(error)throw error;return data||[];}catch(e){console.warn('Content load fallback:',e.message);return defaults;}}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function bookCard(b){return `<article class="book-card"><img src="${esc(b.cover_url||'book-cover-en.jpg')}" alt="${esc(b.title)} cover"><p class="series">${esc([b.series,b.series_book].filter(Boolean).join(' • '))}</p><h3>${esc(b.title)}</h3><p>${esc(b.short_description||b.description||'Discover this story by Harlan Hawk.')}</p><a class="button" href="book.html?id=${encodeURIComponent(b.id)}">View Book</a></article>`;}
async function renderBooks(){const home=document.getElementById('featured-books');const all=document.getElementById('catalogue-books');if(!home&&!all)return;const books=await fetchRows('books',fallbackBooks,q=>q.eq('published',true).order('created_at',{ascending:false}));if(home){const featured=books.filter(b=>b.featured).slice(0,3);home.innerHTML=(featured.length?featured:books.slice(0,3)).map(bookCard).join('')||'<p class="empty-state">Books will be featured here soon.</p>';}}
async function renderCatalogue(){const el=document.getElementById('catalogue-books');if(!el)return;const books=await fetchRows('books',fallbackBooks,q=>q.eq('published',true).order('created_at',{ascending:false}));el.innerHTML=books.map(bookCard).join('')||'<p class="empty-state">New stories are coming soon.</p>';}
async function renderDetail(){const el=document.getElementById('book-detail');if(!el)return;const id=new URLSearchParams(location.search).get('id');const books=await fetchRows('books',fallbackBooks);const b=books.find(x=>String(x.id)===String(id))||books[0];if(!b){el.innerHTML='<p class="empty-state">Book not found.</p>';return;}document.title=`${b.title} | HARLAN HAWK`;
 const seoDescription=(b.short_description||b.description||'A book by Harlan Hawk.').slice(0,300);
 const setMeta=(selector,attribute,value)=>{let node=document.head.querySelector(selector);if(node)node.setAttribute(attribute,value);};
 setMeta('meta[name="description"]','content',seoDescription);
 setMeta('meta[property="og:title"]','content',`${b.title} | Harlan Hawk`);
 setMeta('meta[property="og:description"]','content',seoDescription);
 setMeta('meta[property="og:image"]','content',new URL(b.cover_url||'book-cover-en.jpg',location.href).href);
 const schema=document.getElementById('book-jsonld');if(schema){const data={"@context":"https://schema.org","@type":"Book",name:b.title,author:{"@type":"Person",name:'Harlan Hawk',url:'https://harlanhawk.github.io/'},inLanguage:'en',genre:b.genre||'Psychological Thriller',description:seoDescription,image:new URL(b.cover_url||'book-cover-en.jpg',location.href).href,isPartOf:{"@type":"BookSeries",name:b.series||'The Wilson Puppets'},url:location.href};if(b.amazon_url)data.sameAs=[b.amazon_url];schema.textContent=JSON.stringify(data);}
 el.innerHTML=`<img src="${esc(b.cover_url||'book-cover-en.jpg')}" alt="${esc(b.title)} cover"><div><p class="series">${esc([b.series,b.series_book,b.genre].filter(Boolean).join(' • '))}</p><h1>${esc(b.title)}</h1><p>${esc(b.description||'')}</p><div class="detail-actions">${b.amazon_url?`<a class="button" href="${esc(b.amazon_url)}" target="_blank" rel="noopener">Get the Book</a>`:''}${b.video_url?`<a class="button" href="${esc(b.video_url)}" target="_blank" rel="noopener">Watch Trailer</a>`:''}<a class="button" href="books.html">All Books</a></div></div>`;}
let slides=[],slideIndex=0,slideTimer;
const SLIDE_INTERVAL=9000;
function stopSlideTimer(){if(slideTimer){clearTimeout(slideTimer);slideTimer=null;}}
function scheduleSlideAdvance(){
  stopSlideTimer();
  const active=document.querySelector('.promo-slide.active');
  if(!active)return;
  // Video slides stay visible until the visitor finishes the video or chooses another slide.
  if(active.querySelector('video'))return;
  slideTimer=setTimeout(()=>showSlide(slideIndex+1),SLIDE_INTERVAL);
}
function drawSlides(){
  const host=document.getElementById('promo-slider'),dots=document.getElementById('slider-dots');if(!host)return;
  host.innerHTML=slides.map((s,i)=>`<article class="promo-slide ${i===0?'active':''}"><div class="promo-visual">${s.media_type==='video'?`<video controls playsinline preload="metadata" poster="book-cover-en.jpg"><source src="${esc(s.media_url)}" type="video/mp4">Your browser does not support HTML video.</video>`:`<img src="${esc(s.media_url)}" alt="${esc(s.title)}">`}</div><div class="promo-copy"><p class="eyebrow">${esc(s.eyebrow||'FEATURED')}</p>${s.title&&!/watch the english trailer/i.test(s.title)?`<h2>${esc(s.title)}</h2>`:''}<p>${esc(s.description||'')}</p>${s.button_url?`<a class="button" href="${esc(s.button_url)}" target="_blank" rel="noopener">${esc(s.button_text||'Discover More')}</a>`:''}</div></article>`).join('');
  dots.innerHTML=slides.map((_,i)=>`<button aria-label="Go to slide ${i+1}" class="${i===0?'active':''}" data-slide="${i}"></button>`).join('');
  dots.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>showSlide(+b.dataset.slide)));
  host.querySelectorAll('video').forEach(v=>{
    v.addEventListener('play',stopSlideTimer);
    v.addEventListener('ended',()=>{if(v.closest('.promo-slide')?.classList.contains('active'))showSlide(slideIndex+1);});
  });
}
function showSlide(n){
  if(!slides.length)return;
  const previous=document.querySelector('.promo-slide.active');
  if(previous){const oldVideo=previous.querySelector('video');if(oldVideo){oldVideo.pause();try{oldVideo.currentTime=0;}catch(e){}}}
  slideIndex=(n+slides.length)%slides.length;
  document.querySelectorAll('.promo-slide').forEach((s,i)=>s.classList.toggle('active',i===slideIndex));
  document.querySelectorAll('#slider-dots button').forEach((d,i)=>d.classList.toggle('active',i===slideIndex));
  scheduleSlideAdvance();
}
async function renderBanners(){
  const host=document.getElementById('promo-slider');if(!host)return;
  slides=await fetchRows('banners',fallbackBanners,q=>q.eq('active',true).order('sort_order',{ascending:true}));
  slides=slides.filter(s=>s.active!==false);drawSlides();
  document.querySelector('.slider-arrow.prev')?.addEventListener('click',()=>showSlide(slideIndex-1));
  document.querySelector('.slider-arrow.next')?.addEventListener('click',()=>showSlide(slideIndex+1));
  scheduleSlideAdvance();
}

const fallbackSettings={
 coming_eyebrow:'THE WILSON PUPPETS',coming_title:'CLASH OF THE PUPPETS',
 coming_description:'The story continues.',coming_status:'Coming Next',
 contact_intro:'For author, publishing, and business inquiries:',
 contact_email:'h.hawk1976@gmail.com',
 contact_facebook:'https://www.facebook.com/HarlanHawkAuthor',
 contact_instagram:'https://www.instagram.com/HarlanHawkAuthor/'
};
async function renderSiteSettings(){
 const settings=await fetchRows('site_settings',Object.entries(fallbackSettings).map(([key,value])=>({key,value})));
 const values={...fallbackSettings};settings.forEach(x=>{if(x.key in values)values[x.key]=x.value;});
 const coming=document.getElementById('coming-content');
 if(coming)coming.innerHTML=`<p class="series">${esc(values.coming_eyebrow)}</p><h2>${esc(values.coming_title)}</h2><p>${esc(values.coming_description)}</p><span>${esc(values.coming_status)}</span>`;
 const contact=document.getElementById('contact');if(contact){
  const intro=contact.querySelector('.section-content > p:nth-of-type(1)');
  if(intro)intro.textContent=values.contact_intro;
  const email=contact.querySelector('a[href^="mailto:"]');if(email){email.href='mailto:'+values.contact_email;email.textContent=values.contact_email;}
  const fb=contact.querySelector('a[href*="facebook.com"]');if(fb){fb.href=values.contact_facebook;fb.textContent='Facebook — HARLAN HAWK';}
  const ig=document.getElementById('contact-instagram');if(ig)ig.href=values.contact_instagram;
  const footerFb=document.querySelector('.footer-social a[href*="facebook.com"]');if(footerFb)footerFb.href=values.contact_facebook;
  const footerIg=document.querySelector('.footer-social a[href*="instagram.com"]');if(footerIg)footerIg.href=values.contact_instagram;
 }
}

function counter(){const out=document.getElementById('visitor-count-number');if(!out)return;fetch('https://harlanhawk.goatcounter.com/counter/TOTAL.json').then(r=>r.ok?r.json():Promise.reject()).then(d=>out.textContent=d.count).catch(()=>out.textContent='Currently unavailable');}
document.addEventListener('DOMContentLoaded',()=>{renderBooks();renderCatalogue();renderDetail();renderBanners();renderSiteSettings();counter();});
window.HH={client,ready};
})();
