(async () => {
  const config = document.createElement('script');
  config.src = 'assets/config.js';
  await new Promise(resolve => { config.onload = resolve; config.onerror = resolve; document.head.appendChild(config); });
  const map = L.map('map').setView([-25.4, -57.4], 8);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {attribution:'&copy; OpenStreetMap contributors', maxZoom:19}).addTo(map);
  const layer = L.layerGroup().addTo(map);
  const els = Object.fromEntries(['city','type','maxPrice','listings','status','reset'].map(id=>[id,document.getElementById(id)]));
  let all = [];
  const clean = value => String(value ?? '');
  const safeUrl = value => { try {const u=new URL(value);return ['https:','http:'].includes(u.protocol)?u.href:'';}catch{return '';} };
  function populate(select, values) {
    const selected=select.value;
    select.replaceChildren(new Option(select.id==='city'?'All cities':'All types',''));
    [...new Set(values.filter(Boolean))].sort().forEach(v=>select.add(new Option(v,v)));
    select.value=[...select.options].some(o=>o.value===selected)?selected:'';
  }
  function render() {
    layer.clearLayers(); els.listings.replaceChildren();
    const max=els.maxPrice.value===''?Infinity:Number(els.maxPrice.value);
    const visible=all.filter(p=>p.Status==='Active' && (!els.city.value||p.City===els.city.value) && (!els.type.value||p.Type===els.type.value) && Number(p.PriceUSD)<=max);
    const bounds=[];
    for(const p of visible){
      const lat=Number(p.Latitude),lng=Number(p.Longitude);
      const card=document.createElement('article');card.className='listing';
      const photo=safeUrl(p.PhotoURL);
      if(photo){const img=document.createElement('img');img.src=photo;img.alt='Property photograph';img.loading='lazy';card.append(img);}
      const h=document.createElement('h3');h.textContent=`${clean(p.Type)} in ${clean(p.City)}`;card.append(h);
      const price=document.createElement('p');price.className='price';price.textContent=`USD ${Number(p.PriceUSD).toLocaleString('en-US')}`;card.append(price);
      const details=document.createElement('p');details.textContent=`${clean(p.Bedrooms)} bedrooms · ${clean(p.AreaM2)} m²`;card.append(details);
      const desc=document.createElement('p');desc.textContent=clean(p.Description);card.append(desc);
      const phone=clean(p.WhatsApp).replace(/\D/g,'');
      if(phone){const a=document.createElement('a');a.href=`https://wa.me/${phone}?text=${encodeURIComponent('Hello, I am interested in property '+clean(p.ID))}`;a.textContent='Contact on WhatsApp';a.target='_blank';a.rel='noopener noreferrer';card.append(a);}
      els.listings.append(card);
      if(Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=-90&&lat<=90&&lng>=-180&&lng<=180){
        const marker=L.marker([lat,lng]).addTo(layer);
        const popup=document.createElement('div');const title=document.createElement('strong');title.textContent=`${clean(p.Type)} in ${clean(p.City)}`;popup.append(title,document.createElement('br'),document.createTextNode(`USD ${Number(p.PriceUSD).toLocaleString('en-US')}`));
        marker.bindPopup(popup);bounds.push([lat,lng]);
      }
    }
    if(bounds.length)map.fitBounds(bounds,{padding:[25,25],maxZoom:12});
    els.status.textContent=`${visible.length} active properties shown`;
  }
  async function refresh(){
    try{
      const url=window.MLS_API_URL||'data/properties.json';
      const response=await fetch(url,{cache:'no-store'});
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      const data=await response.json();if(!Array.isArray(data))throw new Error('Invalid listing feed');
      all=data;populate(els.city,all.filter(p=>p.Status==='Active').map(p=>p.City));populate(els.type,all.filter(p=>p.Status==='Active').map(p=>p.Type));render();
    }catch(err){els.status.textContent=`Unable to refresh listings: ${err.message}`;}
  }
  ['city','type','maxPrice'].forEach(k=>els[k].addEventListener('input',render));
  els.reset.addEventListener('click',()=>{els.city.value='';els.type.value='';els.maxPrice.value='';render();});
  await refresh();setInterval(refresh,60000);
})();
