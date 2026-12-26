const $=id=>document.getElementById(id);
let D;
const wa=text=>'https://wa.me/'+String(D.contact.whatsapp).replace(/\D/g,'')+'?text='+encodeURIComponent(text);
const amount=p=>{const n=Number(String(p.price).replace(/,/g,''));return String(p.price).trim()!==''&&isFinite(n)&&n>=0?n:null};

function render(){
  const {site,contact:c,products}=D;
  document.title=site.name;
  $('logo').textContent=site.name;
  $('tagline').textContent=site.tagline;
  $('about').textContent=site.about;
  const list=products.filter(p=>p.visible);
  $('products').innerHTML=list.map((p,i)=>{
    const a=amount(p), img=safeImg(p.image), dl=driveDirect(p.downloadUrl);
    const price=a===null?'Contact for price':a===0?'Free':'₹'+a.toLocaleString('en-IN');
    const action=a>0?`<button class="btn" data-buy="${i}">Buy now</button>`
      :`<a class="btn wa" target="_blank" rel="noopener" href="${esc(wa('Hello, I want to know about '+p.name))}">Ask on WhatsApp</a>`;
    const get=dl?`<a class="btn alt" target="_blank" rel="noopener" href="${esc(dl)}">${a===0?'Download':'Free trial'}</a>`:'';
    return `<article class="card">${img?`<img src="${esc(img)}" alt="${esc(p.name)}">`:''}
      <h3>${esc(p.name)}</h3>
      <div class="meta">${esc([p.version&&'Version '+p.version,p.platform].filter(Boolean).join(' · '))}</div>
      <p>${esc(p.summary)}</p>
      ${p.features.length?`<ul>${p.features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul>`:''}
      <div class="price">${price}</div>
      <div class="row">${a===0&&dl?get:action+get}</div></article>`;
  }).join('')||'<p>New software coming soon.</p>';
  $('products').onclick=e=>{const b=e.target.closest('[data-buy]');if(b)buy(list[b.dataset.buy])};

  $('contactCard').innerHTML=`<h3>${esc(c.person)}</h3>
    <p>Mobile: <a href="tel:${esc(c.phone)}">${esc(c.phone)}</a></p>
    <p>WhatsApp: <a target="_blank" rel="noopener" href="${esc(wa('Hello '+c.person))}">Chat now</a></p>
    <p>Email: <a href="mailto:${esc(c.email)}">${esc(c.email)}</a></p>
    ${c.address?`<p>${esc(c.address)}</p>`:''}`;
  $('foot').textContent='© '+new Date().getFullYear()+' '+site.name;
}

function buy(p){
  const a=amount(p), pay=D.payment, upi=pay.upiId.trim();
  $('buyTitle').textContent=p.name;
  $('buyPrice').textContent='₹'+a.toLocaleString('en-IN');
  const link='upi://pay?pa='+encodeURIComponent(upi).replace('%40','@')+'&pn='+encodeURIComponent(pay.payeeName)+'&am='+a.toFixed(2)+'&cu=INR&tn='+encodeURIComponent(p.name);
  $('qr').innerHTML='';
  if(upi){const q=qrcode(0,'M');q.addData(link);q.make();$('qr').innerHTML=q.createImgTag(5,8)}
  $('upiText').textContent=upi?'Scan with any UPI app, or pay to: '+upi:'';
  $('upiApp').href=link;$('upiApp').hidden=!upi;
  const pl=safeUrl(p.paymentLink);$('payLink').hidden=!pl;if(pl)$('payLink').href=pl;
  $('buyNote').textContent=upi||pl?pay.note:'Message us on WhatsApp to get payment details.';
  $('buyWa').textContent=upi||pl?'Confirm on WhatsApp':'Order on WhatsApp';
  $('buyWa').href=wa(`Hello, I want to buy ${p.name} (₹${a}). My email: `);
  $('buy').showModal();
}

$('enquiry').onsubmit=e=>{e.preventDefault();window.open(wa(`Hello, I am ${$('eName').value}.\n${$('eMsg').value}`),'_blank','noopener')};
$('eMail').onclick=()=>{if($('enquiry').reportValidity())location.href='mailto:'+D.contact.email+'?subject='+encodeURIComponent('Enquiry from '+$('eName').value)+'&body='+encodeURIComponent($('eMsg').value)};

loadData('').then(d=>{
  if(location.search.includes('preview')){try{d=JSON.parse(localStorage.getItem('aleesDraft'))||d}catch(e){}}
  D=d;render();
}).catch(()=>{$('products').textContent='Could not load the software list.'});
