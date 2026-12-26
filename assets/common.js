function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:''}
function safeImg(u){u=String(u||'');return /^data:image\/(png|jpe?g|webp);base64,/i.test(u)?u:safeUrl(u)}
// Turns a Google Drive share link into a direct download link; other links pass through.
function driveDirect(u){
  u=safeUrl(u);
  if(!/^https:\/\/drive\.google\.com\//i.test(u)) return u;
  const m=u.match(/\/file\/d\/([\w-]+)/)||u.match(/[?&]id=([\w-]+)/);
  return m?'https://drive.google.com/uc?export=download&id='+m[1]:u;
}
// data.js is loaded with a timestamp so visitors see updates without clearing the cache.
function loadData(prefix){return new Promise((ok,fail)=>{
  const s=document.createElement('script');s.src=prefix+'data.js?v='+Date.now();
  s.onload=()=>ok(normalize(window.SITE_DATA));s.onerror=fail;document.head.appendChild(s);
})}

// Fills in anything an older data.js does not have yet.
function normalize(d){
  d.faqs=d.faqs||[];d.reviews=d.reviews||[];d.analytics=d.analytics||{cloudflareToken:''};
  d.products.forEach(p=>{p.features=p.features||[];p.screenshots=p.screenshots||[]});
  return d;
}
