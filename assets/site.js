const $=id=>document.getElementById(id);
let D, lang='en';
try{if(localStorage.getItem('aleesLang')==='ml')lang='ml'}catch(e){}

const TEXT={
 en:{software:'Software',faq:'Help / FAQ',contact:'Contact',view:'View software',ours:'Our software',reviews:'Customer reviews',contactUs:'Contact us',
  name:'Your name',message:'Message',sendWa:'Send on WhatsApp',sendMail:'Send by email',buy:'Buy now',ask:'Ask on WhatsApp',details:'Details',download:'Download',trial:'Free trial',
  priceAsk:'Contact for price',free:'Free',version:'Version',soon:'New software coming soon.',mobile:'Mobile',chat:'Chat now',email:'Email',
  upiApp:'Pay with UPI app',payOnline:'Pay online',confirmWa:'Confirm on WhatsApp',orderWa:'Order on WhatsApp',close:'Close',scan:'Scan with any UPI app, or pay to: ',
  askPay:'Message us on WhatsApp to get payment details.',back:'All software',shots:'Screenshots',video:'Demo video',req:'System requirements',history:'Version history',features:'Features',missing:'This software was not found.'},
 ml:{software:'സോഫ്റ്റ്‌വെയർ',faq:'സഹായം',contact:'ബന്ധപ്പെടുക',view:'സോഫ്റ്റ്‌വെയർ കാണുക',ours:'ഞങ്ങളുടെ സോഫ്റ്റ്‌വെയർ',reviews:'ഉപഭോക്താക്കളുടെ അഭിപ്രായങ്ങൾ',contactUs:'ഞങ്ങളെ ബന്ധപ്പെടുക',
  name:'നിങ്ങളുടെ പേര്',message:'സന്ദേശം',sendWa:'വാട്സ്ആപ്പിൽ അയയ്ക്കുക',sendMail:'ഇമെയിൽ അയയ്ക്കുക',buy:'വാങ്ങുക',ask:'വാട്സ്ആപ്പിൽ ചോദിക്കുക',details:'കൂടുതൽ വിവരങ്ങൾ',download:'ഡൗൺലോഡ്',trial:'സൗജന്യ ട്രയൽ',
  priceAsk:'വില അറിയാൻ ബന്ധപ്പെടുക',free:'സൗജന്യം',version:'പതിപ്പ്',soon:'പുതിയ സോഫ്റ്റ്‌വെയർ ഉടൻ വരുന്നു.',mobile:'മൊബൈൽ',chat:'ചാറ്റ് ചെയ്യുക',email:'ഇമെയിൽ',
  upiApp:'UPI ആപ്പ് വഴി പണമടയ്ക്കുക',payOnline:'ഓൺലൈനായി പണമടയ്ക്കുക',confirmWa:'വാട്സ്ആപ്പിൽ സ്ഥിരീകരിക്കുക',orderWa:'വാട്സ്ആപ്പിൽ ഓർഡർ ചെയ്യുക',close:'അടയ്ക്കുക',scan:'ഏതെങ്കിലും UPI ആപ്പ് ഉപയോഗിച്ച് സ്കാൻ ചെയ്യുക. UPI ID: ',
  askPay:'പണമടയ്ക്കാനുള്ള വിവരങ്ങൾക്ക് വാട്സ്ആപ്പിൽ സന്ദേശം അയയ്ക്കുക.',back:'എല്ലാ സോഫ്റ്റ്‌വെയറും',shots:'സ്ക്രീൻഷോട്ടുകൾ',video:'ഡെമോ വീഡിയോ',req:'ആവശ്യമായ സിസ്റ്റം',history:'പതിപ്പുകളുടെ ചരിത്രം',features:'സവിശേഷതകൾ',missing:'ഈ സോഫ്റ്റ്‌വെയർ കണ്ടെത്താനായില്ല.'}
};
const t=k=>TEXT[lang][k];
// Malayalam text from the admin page, falling back to English when empty.
const tr=(o,k)=>(lang==='ml'&&String(o[k+'_ml']||'').trim())||o[k]||'';
const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);
const bullets=a=>a.length?`<ul>${a.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:'';
const wa=text=>'https://wa.me/'+String(D.contact.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(text);
const amount=p=>{const n=Number(String(p.price).replace(/,/g,''));return String(p.price).trim()!==''&&isFinite(n)&&n>=0?n:null};
const priceText=a=>a===null?t('priceAsk'):a===0?t('free'):'₹'+a.toLocaleString('en-IN');
const meta=p=>[p.version&&t('version')+' '+p.version,p.platform].filter(Boolean).join(' · ');
const pageLink=p=>'product.html?id='+encodeURIComponent(p.id)+(location.search.includes('preview')?'&preview':'');
const home=()=>'index.html'+(location.search.includes('preview')?'?preview':'');
function actions(p){
  const a=amount(p), dl=driveDirect(p.downloadUrl);
  const main=a>0?`<button class="btn" data-buy="${esc(p.id)}">${t('buy')}</button>`
    :`<a class="btn wa" target="_blank" rel="noopener" href="${esc(wa('Hello, I want to know about '+p.name))}">${t('ask')}</a>`;
  const get=dl?`<a class="btn alt" target="_blank" rel="noopener" href="${esc(dl)}">${a===0?t('download'):t('trial')}</a>`:'';
  return a===0&&dl?get:main+get;
}
function youtubeId(u){const m=safeUrl(u).match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i);return m?m[1]:''}

function card(p){
  const img=safeImg(p.image);
  return `<article class="card">${img?`<img src="${esc(img)}" alt="${esc(p.name)}">`:''}
    <h3><a href="${esc(pageLink(p))}">${esc(p.name)}</a></h3>
    <div class="meta">${esc(meta(p))}</div>
    <p>${esc(tr(p,'summary'))}</p>${bullets(p.features)}
    <div class="price">${priceText(amount(p))}</div>
    <div class="row">${actions(p)}<a class="btn alt" href="${esc(pageLink(p))}">${t('details')}</a></div></article>`;
}
const reviewCards=list=>list.map(r=>{const n=Math.min(5,Math.max(0,parseInt(r.stars)||0));
  return `<figure class="card">${n?`<div class="stars" aria-label="${n}/5">${'★'.repeat(n)}${'☆'.repeat(5-n)}</div>`:''}
  <blockquote>${esc(r.text)}</blockquote><figcaption class="meta">${esc([r.name,r.place].filter(Boolean).join(', '))}</figcaption></figure>`}).join('');

function renderHome(){
  const {site,contact:c}=D;
  document.title=site.name;
  $('tagline').textContent=tr(site,'tagline');
  $('about').textContent=tr(site,'about');
  $('products').innerHTML=D.products.filter(p=>p.visible).map(card).join('')||`<p>${t('soon')}</p>`;
  const rv=D.reviews.filter(r=>String(r.text||'').trim());
  $('reviews').hidden=!rv.length;$('reviewList').innerHTML=reviewCards(rv);
  const faqs=D.faqs.filter(f=>f.q&&f.a);
  $('faq').hidden=$('faqNav').hidden=!faqs.length;
  $('faqList').innerHTML=faqs.map(f=>`<details class="card"><summary>${esc(tr(f,'q'))}</summary><p class="pre">${esc(tr(f,'a'))}</p></details>`).join('');
  $('contactCard').innerHTML=`<h3>${esc(c.person)}</h3>
    <p>${t('mobile')}: <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></p>
    <p>WhatsApp: <a target="_blank" rel="noopener" href="${esc(wa('Hello '+c.person))}">${t('chat')}</a></p>
    <p>${t('email')}: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
    ${c.address?`<p>${esc(c.address)}</p>`:''}`;
}

function renderProduct(){
  const id=new URLSearchParams(location.search).get('id');
  const p=D.products.find(x=>x.visible&&x.id===id);
  if(!p){$('detail').innerHTML=`<p>${t('missing')}</p><p><a href="${home()}">${t('back')}</a></p>`;return}
  document.title=p.name+' - '+D.site.name;
  const shots=[p.image,...p.screenshots].map(safeImg).filter(Boolean), vid=youtubeId(p.videoUrl);
  const rv=D.reviews.filter(r=>String(r.text||'').trim()&&String(r.product||'').trim().toLowerCase()===p.name.trim().toLowerCase());
  const block=(title,body)=>body?`<h2>${title}</h2>${body}`:'';
  const para=s=>s?`<p class="pre">${esc(s)}</p>`:'';
  $('detail').innerHTML=`<p><a href="${home()}">← ${t('back')}</a></p>
    <h1>${esc(p.name)}</h1><div class="meta">${esc(meta(p))}</div>
    <p>${esc(tr(p,'summary'))}</p>${para(tr(p,'description'))}
    <div class="price">${priceText(amount(p))}</div><div class="row">${actions(p)}</div>
    ${block(t('features'),bullets(p.features))}
    ${block(t('shots'),shots.length?`<div class="shots">${shots.map(s=>`<img src="${esc(s)}" alt="${esc(p.name)}">`).join('')}</div>`:'')}
    ${block(t('video'),vid?`<iframe class="video" src="https://www.youtube-nocookie.com/embed/${vid}" title="${t('video')}" referrerpolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`:'')}
    ${block(t('req'),bullets(lines(p.requirements)))}
    ${block(t('history'),para(p.history))}
    ${block(t('reviews'),rv.length?`<div class="grid">${reviewCards(rv)}</div>`:'')}`;
}

function render(){
  document.documentElement.lang=lang;
  document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t(e.dataset.t));
  $('langBtn').textContent=lang==='en'?'മലയാളം':'English';
  $('logo').textContent=D.site.name;$('logo').href=home();
  $('foot').textContent='© '+new Date().getFullYear()+' '+D.site.name;
  if($('detail'))renderProduct();else renderHome();
}

function buy(p){
  const a=amount(p), pay=D.payment, upi=pay.upiId.trim();
  $('buyTitle').textContent=p.name;
  $('buyPrice').textContent=priceText(a);
  const link='upi://pay?pa='+encodeURIComponent(upi).replace('%40','@')+'&pn='+encodeURIComponent(pay.payeeName)+'&am='+a.toFixed(2)+'&cu=INR&tn='+encodeURIComponent(p.name);
  $('qr').innerHTML='';
  if(upi){const q=qrcode(0,'M');q.addData(link);q.make();$('qr').innerHTML=q.createImgTag(5,8)}
  $('upiText').textContent=upi?t('scan')+upi:'';
  $('upiApp').href=link;$('upiApp').hidden=!upi;
  const pl=safeUrl(p.paymentLink);$('payLink').hidden=!pl;if(pl)$('payLink').href=pl;
  $('buyNote').textContent=upi||pl?tr(pay,'note'):t('askPay');
  $('buyWa').textContent=upi||pl?t('confirmWa'):t('orderWa');
  $('buyWa').href=wa(`Hello, I want to buy ${p.name} (₹${a}). My email: `);
  $('buy').showModal();
}

document.addEventListener('click',e=>{const b=e.target.closest('[data-buy]');if(b)buy(D.products.find(p=>p.id===b.dataset.buy))});
$('langBtn').onclick=()=>{lang=lang==='en'?'ml':'en';try{localStorage.setItem('aleesLang',lang)}catch(e){}if(D)render()};
if($('enquiry')){
  $('enquiry').onsubmit=e=>{e.preventDefault();window.open(wa(`Hello, I am ${$('eName').value}.\n${$('eMsg').value}`),'_blank','noopener')};
  $('eMail').onclick=()=>{if($('enquiry').reportValidity())location.href='mailto:'+D.contact.email+'?subject='+encodeURIComponent('Enquiry from '+$('eName').value)+'&body='+encodeURIComponent($('eMsg').value)};
}

loadData('').then(d=>{
  const preview=location.search.includes('preview');
  if(preview){try{d=normalize(JSON.parse(localStorage.getItem('aleesDraft')))}catch(e){}}
  D=d;render();
  const token=String(D.analytics.cloudflareToken||'').trim();
  if(!preview&&/^[a-f0-9]{32}$/i.test(token)){
    const s=document.createElement('script');s.defer=true;s.src='https://static.cloudflareinsights.com/beacon.min.js';
    s.setAttribute('data-cf-beacon',JSON.stringify({token}));document.body.appendChild(s);
  }
}).catch(()=>{($('detail')||$('products')).textContent='Could not load the software list.'});
