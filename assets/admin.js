const $=id=>document.getElementById(id);
let D, sha=null, dirty=false;
const say=t=>$('status').textContent=t;
const FIELDS=[
  ['site.name','Business name'],['site.tagline','Headline'],['site.about','About','area'],
  ['contact.person','Contact person'],['contact.phone','Mobile'],['contact.whatsapp','WhatsApp (with country code, e.g. 91…)'],
  ['contact.email','Email'],['contact.address','Address'],
  ['payment.upiId','UPI ID (for the QR code)'],['payment.payeeName','Name on UPI'],['payment.note','Message after payment','area']
];
const PF=[['name','Software name'],['version','Version'],['platform','Platform'],['price','Price in ₹'],
  ['summary','Short description','area'],['features','Features (one per line)','area'],
  ['downloadUrl','Free / trial download link (Google Drive)'],['paymentLink','Online payment link (optional)']];

function input(label,value,type,attr){
  return `<label>${label}${type==='area'?`<textarea rows="3" ${attr}>${esc(value)}</textarea>`:`<input ${attr} value="${esc(value)}">`}</label>`;
}
function render(){
  $('fields').innerHTML=FIELDS.map(([k,l,t])=>{const [a,b]=k.split('.');return input(l,D[a][b],t,`data-f="${k}"`)}).join('');
  $('list').innerHTML=D.products.map((p,i)=>`<details class="card" data-i="${i}" ${p._open?'open':''}>
    <summary><b>${esc(p.name||'New software')}</b> ${p.visible?'':'(hidden)'}</summary>
    <div class="two">${PF.map(([k,l,t])=>input(l,k==='features'?p.features.join('\n'):p[k],t,`data-p="${k}"`)).join('')}
    <label>Picture (screenshot or logo)<input type="file" accept="image/png,image/jpeg,image/webp" data-img></label></div>
    ${safeImg(p.image)?`<img src="${esc(safeImg(p.image))}" alt="" style="max-width:240px"><div><button class="btn alt" data-act="noimg">Remove picture</button></div>`:''}
    <label><input type="checkbox" data-vis ${p.visible?'checked':''}>Show on website</label>
    <div class="row"><button class="btn alt" data-act="up">Move up</button><button class="btn alt" data-act="down">Move down</button><button class="btn danger" data-act="del">Delete</button></div>
  </details>`).join('');
}
const clean=()=>({...D,products:D.products.map(({_open,...p})=>({...p,features:p.features.map(f=>f.trim()).filter(Boolean)}))});
const fileText=()=>'window.SITE_DATA = '+JSON.stringify(clean(),null,2)+';\n';

document.addEventListener('input',e=>{
  const t=e.target, box=t.closest('[data-i]'), p=box&&D.products[box.dataset.i];
  if(t.dataset.f){const [a,b]=t.dataset.f.split('.');D[a][b]=t.value;dirty=true}
  else if(t.dataset.p){const k=t.dataset.p;p[k]=k==='features'?t.value.split('\n'):t.value;dirty=true;
    if(k==='name')box.querySelector('summary b').textContent=t.value||'New software'}
});
$('list').addEventListener('change',async e=>{
  const t=e.target, box=t.closest('[data-i]');if(!box)return;const p=D.products[box.dataset.i];
  if(t.hasAttribute('data-vis')){p.visible=t.checked;dirty=true}
  if(t.hasAttribute('data-img')&&t.files[0]){
    try{const bmp=await createImageBitmap(t.files[0]), r=Math.min(1,800/bmp.width), c=document.createElement('canvas');
      c.width=bmp.width*r;c.height=bmp.height*r;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
      p.image=c.toDataURL('image/jpeg',.8);p._open=true;dirty=true;render();
    }catch(err){say('Could not read that picture.')}
  }
});
$('list').addEventListener('toggle',e=>{const i=e.target.dataset.i;if(i!==undefined&&D.products[i])D.products[i]._open=e.target.open},true);
$('list').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const i=+b.closest('[data-i]').dataset.i, L=D.products, act=b.dataset.act;
  if(act==='del'){if(!confirm('Delete "'+L[i].name+'"?'))return;L.splice(i,1)}
  if(act==='noimg')L[i].image='';
  if(act==='up'&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
  if(act==='down'&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
  dirty=true;render();
});
$('add').onclick=()=>{D.products.push({id:'p'+Date.now(),name:'',version:'',platform:'Windows',summary:'',features:[],price:'',image:'',downloadUrl:'',paymentLink:'',visible:true,_open:true});dirty=true;render()};

const gh=()=>({owner:$('ghOwner').value.trim(),repo:$('ghRepo').value.trim(),branch:$('ghBranch').value.trim()||'main',token:$('ghToken').value.trim()});
async function api(method,body){
  const g=gh();
  if(!g.owner||!g.repo||!g.token)throw new Error('Fill in username, repository and token first.');
  let url=`https://api.github.com/repos/${encodeURIComponent(g.owner)}/${encodeURIComponent(g.repo)}/contents/data.js`;
  if(method==='GET')url+='?ref='+encodeURIComponent(g.branch);
  const r=await fetch(url,{method,cache:'no-store',headers:{Authorization:'Bearer '+g.token,Accept:'application/vnd.github+json'},body:body&&JSON.stringify({...body,branch:g.branch})});
  if(!r.ok){
    const why={401:'Token is wrong or expired.',403:'Token has no permission. It needs Contents: Read and write.',404:'Repository, branch or data.js not found (or the token cannot see it).',409:'The website was changed elsewhere. Download data.js as a backup, then Connect and load again.'};
    throw new Error(why[r.status]||'GitHub error '+r.status);
  }
  return r.json();
}
const b64=s=>{const u=new TextEncoder().encode(s);let o='';for(let i=0;i<u.length;i+=32768)o+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(o)};
const unb64=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0)));

function saveLogin(){
  const g=gh(), keep=$('ghRemember').checked;
  try{localStorage.setItem('aleesRepo',JSON.stringify({owner:g.owner,repo:g.repo,branch:g.branch}));
    if(keep)localStorage.setItem('aleesToken',g.token);else localStorage.removeItem('aleesToken');
    sessionStorage.setItem('aleesToken',g.token)}catch(e){}
}
$('connect').onclick=async()=>{
  if(dirty&&!confirm('Discard your unpublished changes and load from GitHub?'))return;
  try{say('Connecting…');
    let f=await api('GET'), text=f.content;
    if(!text){ // files over 1 MB come without content
      const g=gh(), r=await fetch(f.git_url,{headers:{Authorization:'Bearer '+g.token}});if(!r.ok)throw new Error('Could not read data.js');text=(await r.json()).content;
    }
    const s=unb64(text);
    D=JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1));sha=f.sha;dirty=false;saveLogin();render();say('Connected. Latest data loaded.');
  }catch(e){say(e.message)}
};
$('publish').onclick=async()=>{
  if(!sha){say('Press "Connect and load" first.');return}
  $('publish').disabled=true;
  try{say('Publishing…');const sent=fileText();
    const r=await api('PUT',{message:'Update website from admin panel',content:b64(sent),sha});
    sha=r.content.sha;dirty=fileText()!==sent;say('Published. The website updates in 1 to 2 minutes.');
  }catch(e){say(e.message)}
  $('publish').disabled=false;
};
$('forget').onclick=()=>{try{localStorage.removeItem('aleesToken');sessionStorage.removeItem('aleesToken')}catch(e){}$('ghToken').value='';$('ghRemember').checked=false;sha=null;say('Token removed from this device.')};
$('preview').onclick=()=>{try{localStorage.setItem('aleesDraft',JSON.stringify(clean()));window.open('index.html?preview','_blank')}catch(e){say('Preview is not available in this browser.')}};
$('download').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([fileText()],{type:'text/javascript'}));a.download='data.js';a.click();URL.revokeObjectURL(a.href)};
addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});

try{
  const g=JSON.parse(localStorage.getItem('aleesRepo'))||{};
  // On username.github.io/repo the repository details can be read from the address.
  const m=location.hostname.match(/^(.+)\.github\.io$/), seg=location.pathname.split('/').filter(Boolean)[0];
  $('ghOwner').value=g.owner||(m?m[1]:'');
  $('ghRepo').value=g.repo||(m?(seg&&seg!=='admin.html'?seg:location.hostname):'');
  $('ghBranch').value=g.branch||'main';
  const kept=localStorage.getItem('aleesToken');
  $('ghToken').value=sessionStorage.getItem('aleesToken')||kept||'';$('ghRemember').checked=!!kept;
}catch(e){}
loadData('').then(d=>{D=d;render();say('Edit below, then publish.')}).catch(()=>say('Could not load data.js'));
