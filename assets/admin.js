const $=id=>document.getElementById(id);
let D, sha=null, dirty=false;
const say=t=>$('status').textContent=t;
const FIELDS=[
  ['site.name','Business name'],['site.tagline','Headline'],['site.about','About','area'],['site.tagline_ml','Headline in Malayalam'],['site.about_ml','About in Malayalam','area'],
  ['contact.person','Contact person'],['contact.phone','Mobile'],['contact.whatsapp','WhatsApp (with country code, e.g. 91…)'],
  ['contact.email','Email'],['contact.address','Address'],
  ['payment.upiId','UPI ID (for the QR code)'],['payment.payeeName','Name on UPI'],['payment.note','Message after payment','area'],['payment.note_ml','Message after payment in Malayalam','area']
];
const PF=[['name','Software name'],['version','Version'],['platform','Platform'],['price','Price in ₹'],
  ['summary','Short description','area'],['summary_ml','Short description in Malayalam','area'],
  ['description','Full description (detail page)','area'],['description_ml','Full description in Malayalam','area'],
  ['videoUrl','Demo video (YouTube link)'],['requirements','System requirements (one per line)','area'],['history','Version history','area'],['features','Features (one per line)','area'],
  ['downloadUrl','Free / trial download link (Google Drive)'],['paymentLink','Online payment link (optional)']];

function input(label,value,type,attr){
  return `<label>${label}${type==='area'?`<textarea rows="3" ${attr}>${esc(value)}</textarea>`:`<input ${attr} value="${esc(value)}">`}</label>`;
}
const LISTS={
  faqs:[['q','Question'],['a','Answer','area'],['q_ml','Question in Malayalam'],['a_ml','Answer in Malayalam','area']],
  reviews:[['name','Customer name'],['place','Place or business'],['product','Software name (to show on its page)'],['stars','Stars (1 to 5)'],['text','What they said','area']]
};
function renderLists(){
  for(const [name,fields] of Object.entries(LISTS))
    $(name).innerHTML=D[name].map((o,i)=>`<div class="card" data-list="${name}" data-n="${i}"><div class="two">${fields.map(([k,l,t])=>input(l,o[k]??'',t,`data-k="${k}"`)).join('')}</div><div><button class="btn danger" data-remove>Delete</button></div></div>`).join('');
  $('cfToken').value=D.analytics.cloudflareToken;
}
function render(){
  renderLists();
  $('fields').innerHTML=FIELDS.map(([k,l,t])=>{const [a,b]=k.split('.');return input(l,D[a][b]??'',t,`data-f="${k}"`)}).join('');
  $('list').innerHTML=D.products.map((p,i)=>`<details class="card" data-i="${i}" ${p._open?'open':''}>
    <summary><b>${esc(p.name||'New software')}</b> ${p.visible?'':'(hidden)'}</summary>
    <div class="two">${PF.map(([k,l,t])=>input(l,k==='features'?p.features.join('\n'):p[k]??'',t,`data-p="${k}"`)).join('')}
    <label>Main picture (screenshot or logo)<input type="file" accept="image/png,image/jpeg,image/webp" data-img></label>
    <label>More screenshots (up to 6)<input type="file" accept="image/png,image/jpeg,image/webp" multiple data-shots></label></div>
    <div class="thumbs">${p.screenshots.map((s,n)=>`<div><img src="${esc(safeImg(s))}" alt=""><button class="btn danger" data-act="noshot" data-s="${n}">Remove</button></div>`).join('')}</div>
    ${safeImg(p.image)?`<img src="${esc(safeImg(p.image))}" alt="" style="max-width:240px"><div><button class="btn alt" data-act="noimg">Remove picture</button></div>`:''}
    <label><input type="checkbox" data-vis ${p.visible?'checked':''}>Show on website</label>
    <div class="row"><button class="btn alt" data-act="up">Move up</button><button class="btn alt" data-act="down">Move down</button><button class="btn danger" data-act="del">Delete</button></div>
  </details>`).join('');
}
const clean=()=>({...D,products:D.products.map(({_open,...p})=>({...p,features:p.features.map(f=>f.trim()).filter(Boolean)}))});
const fileText=()=>'window.SITE_DATA = '+JSON.stringify(clean(),null,2)+';\n';

document.addEventListener('input',e=>{
  const t=e.target, box=t.closest('[data-i]'), p=box&&D.products[box.dataset.i];
  const row=t.closest('[data-list]');
  if(row&&t.dataset.k){D[row.dataset.list][row.dataset.n][t.dataset.k]=t.value;dirty=true}
  else if(t.dataset.f){const [a,b]=t.dataset.f.split('.');D[a][b]=t.value;dirty=true}
  else if(t.dataset.p){const k=t.dataset.p;p[k]=k==='features'?t.value.split('\n'):t.value;dirty=true;
    if(k==='name')box.querySelector('summary b').textContent=t.value||'New software'}
});
$('list').addEventListener('change',async e=>{
  const t=e.target, box=t.closest('[data-i]');if(!box)return;const p=D.products[box.dataset.i];
  if(t.hasAttribute('data-vis')){p.visible=t.checked;dirty=true}
  try{
    if(t.hasAttribute('data-img')&&t.files[0]){p.image=await shrink(t.files[0],800);p._open=true;dirty=true;render()}
    if(t.hasAttribute('data-shots')&&t.files.length){
      const files=[...t.files], room=6-p.screenshots.length;
      for(const f of files.slice(0,room))p.screenshots.push(await shrink(f,1000));
      p._open=true;dirty=true;render();if(files.length>room)say('Only 6 screenshots are kept for each software.');
    }
  }catch(err){say('Could not read that picture.')}
});
async function shrink(file,max){
  const bmp=await createImageBitmap(file), r=Math.min(1,max/bmp.width), c=document.createElement('canvas');
  c.width=bmp.width*r;c.height=bmp.height*r;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(bmp,0,0,c.width,c.height);
  return c.toDataURL('image/jpeg',.8);
}
$('list').addEventListener('toggle',e=>{const i=e.target.dataset.i;if(i!==undefined&&D.products[i])D.products[i]._open=e.target.open},true);
$('list').addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b)return;
  const i=+b.closest('[data-i]').dataset.i, L=D.products, act=b.dataset.act;
  if(act==='del'){if(!confirm('Delete "'+L[i].name+'"?'))return;L.splice(i,1)}
  if(act==='noimg')L[i].image='';
  if(act==='noshot')L[i].screenshots.splice(+b.dataset.s,1);
  if(act==='up'&&i>0)[L[i-1],L[i]]=[L[i],L[i-1]];
  if(act==='down'&&i<L.length-1)[L[i+1],L[i]]=[L[i],L[i+1]];
  dirty=true;render();
});
document.addEventListener('click',e=>{
  const add=e.target.closest('[data-add]'), rm=e.target.closest('[data-remove]');
  if(add&&D){D[add.dataset.add].push({});dirty=true;renderLists()}
  if(rm&&confirm('Delete this entry?')){const row=rm.closest('[data-list]');D[row.dataset.list].splice(+row.dataset.n,1);dirty=true;renderLists()}
});
$('add').onclick=()=>{D.products.push({id:'p'+Date.now(),name:'',version:'',platform:'Windows',summary:'',features:[],screenshots:[],price:'',image:'',downloadUrl:'',paymentLink:'',visible:true,_open:true});dirty=true;render()};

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
    D=normalize(JSON.parse(s.slice(s.indexOf('{'),s.lastIndexOf('}')+1)));sha=f.sha;dirty=false;saveLogin();render();say('Connected. Latest data loaded.');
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
