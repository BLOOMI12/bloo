(()=> {
  const cfg=window.SIOO_CONFIG||{};
  const sb=window.supabase.createClient(cfg.supabaseUrl,cfg.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  let works=[],years=[],shown=48;
  const $=s=>document.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
  function roles(w){const a=[];if(w.produced)a.push('PRODUCED');if(w.arranged)a.push('ARRANGED');if(w.recorded)a.push('RECORDED');if(w.mixed)a.push('MIXED');if(w.mastered)a.push('MASTERED');return a.join(' · ')}
  function gotoPage(id){document.querySelectorAll('.page').forEach(x=>x.classList.toggle('active',x.id===id));document.querySelectorAll('[data-page]').forEach(x=>x.classList.toggle('active',x.dataset.page===id));history.replaceState(null,'','#'+id);window.scrollTo(0,0)}
  document.querySelectorAll('[data-page]').forEach(x=>x.addEventListener('click',e=>{e.preventDefault();gotoPage(x.dataset.page)}));

  function ensureModal(){
    if($('#workDetailBackdrop')) return;
    document.body.insertAdjacentHTML('beforeend',`
      <div id="workDetailBackdrop" class="work-detail-backdrop" aria-hidden="true">
        <article class="work-detail" role="dialog" aria-modal="true" aria-labelledby="workDetailTitle">
          <button id="workDetailClose" class="work-detail-close" type="button" aria-label="Close">×</button>
          <div class="work-detail-grid">
            <div class="work-detail-art"><img id="workDetailArt" alt=""></div>
            <div class="work-detail-content">
              <div id="workDetailKicker" class="work-detail-kicker"></div>
              <h2 id="workDetailTitle" class="work-detail-title"></h2>
              <p id="workDetailArtist" class="work-detail-artist"></p>
              <div id="workDetailMeta" class="work-detail-meta"></div>
              <section id="workDetailDescSec" class="work-detail-section"><div class="work-detail-label">DESCRIPTION / TRACKLIST</div><div id="workDetailDesc"></div></section>
              <section id="workDetailCreditsSec" class="work-detail-section"><div class="work-detail-label">CREDITS</div><p id="workDetailCredits" class="work-detail-text"></p></section>
              <div id="workDetailActions" class="work-detail-actions"></div>
            </div>
          </div>
        </article>
      </div>`);
    $('#workDetailClose').onclick=closeDetail;
    $('#workDetailBackdrop').addEventListener('click',e=>{if(e.target.id==='workDetailBackdrop')closeDetail()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')closeDetail()});
  }
  function openDetail(id){
    const w=works.find(x=>Number(x.id)===Number(id)); if(!w)return;
    ensureModal();
    const art=$('#workDetailArt');
    if(w.artwork_url){art.src=w.artwork_url;art.style.display='block'}else{art.removeAttribute('src');art.style.display='none'}
    $('#workDetailKicker').textContent=[w.release_type,w.release_date].filter(Boolean).join(' · ');
    $('#workDetailTitle').textContent=w.title||'UNTITLED';
    $('#workDetailArtist').textContent=w.artist||'';
    $('#workDetailMeta').innerHTML=[w.year,roles(w)].filter(Boolean).map(x=>`<span>${esc(x)}</span>`).join('');
    const tracklist=Array.isArray(w.tracklist)?w.tracklist.filter(Boolean):[];
    const desc=(w.description||'').trim();
    if(tracklist.length){
      $('#workDetailDesc').innerHTML=`<ul class="work-detail-tracklist">${tracklist.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`;
      $('#workDetailDescSec').style.display='block';
    }else if(desc){
      $('#workDetailDesc').innerHTML=`<p class="work-detail-text">${esc(desc)}</p>`;
      $('#workDetailDescSec').style.display='block';
    }else{
      $('#workDetailDescSec').style.display='none';
    }
    const credits=(w.credits||'').trim();
    $('#workDetailCredits').textContent=credits;
    $('#workDetailCreditsSec').style.display=credits?'block':'none';
    $('#workDetailActions').innerHTML=w.source_url?`<a class="work-detail-link" href="${esc(w.source_url)}" target="_blank" rel="noopener">VIEW ORIGINAL POST ↗</a>`:'';
    $('#workDetailBackdrop').classList.add('show');
    $('#workDetailBackdrop').setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
  }
  function closeDetail(){
    const m=$('#workDetailBackdrop'); if(!m)return;
    m.classList.remove('show');m.setAttribute('aria-hidden','true');document.body.classList.remove('modal-open');
  }

  function hero(){
    const g=$('#heroGrid');g.innerHTML='';
    if(!works.length){for(let i=0;i<40;i++){const d=document.createElement('div');d.className='hero-tile';g.append(d)}return}
    const pool=works.filter(w=>w.artwork_url);
    for(let i=0;i<40;i++){
      const w=pool[i%pool.length]||works[i%works.length],d=document.createElement('div');
      d.className='hero-tile';d.dataset.workId=w.id;
      d.innerHTML=w?.artwork_url?`<img src="${esc(w.artwork_url)}" alt="" loading="eager">`:'';
      d.onclick=()=>openDetail(w.id);g.append(d)
    }
    setInterval(()=>{
      const tiles=[...g.children];if(!tiles.length||!pool.length)return;
      const t=tiles[Math.floor(Math.random()*tiles.length)];t.classList.add('off');
      setTimeout(()=>{
        const w=pool[Math.floor(Math.random()*pool.length)],img=t.querySelector('img');
        t.dataset.workId=w.id;t.onclick=()=>openDetail(w.id);
        if(img)img.src=w.artwork_url;else t.innerHTML=`<img src="${esc(w.artwork_url)}" alt="">`;
        t.classList.remove('off')
      },620)
    },1150)
  }
  function filtered(){const y=$('#yearFilter').value,q=$('#workSearch').value.trim().toLowerCase(),mode=$('#sortOrder').value;let arr=works.filter(w=>(!y||String(w.year)===y)&&(!q||`${w.artist} ${w.title} ${w.credits||''}`.toLowerCase().includes(q)));arr.sort((a,b)=>{if(mode==='added-desc')return Number(b.id)-Number(a.id);const da=(a.release_date||'0000-00-00'),db=(b.release_date||'0000-00-00');const c=da.localeCompare(db)||Number(a.id)-Number(b.id);return mode==='date-asc'?c:-c});return arr}
  function render(){
    const arr=filtered();$('#workCount').textContent=`${arr.length} WORKS`;const slice=arr.slice(0,shown);
    $('#workGrid').innerHTML=slice.length?slice.map(w=>`<button class="work-card" type="button" data-work-id="${w.id}">${w.artwork_url?`<img src="${esc(w.artwork_url)}" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><div class="work-placeholder" style="display:none">${esc((w.artist||'S').slice(0,1))}</div>`:`<div class="work-placeholder">${esc((w.artist||'S').slice(0,1))}</div>`}<div class="work-info"><h3>${esc(w.title||'UNTITLED')}</h3><p>${esc(w.artist||'')}</p><small>${esc([w.release_date,roles(w)].filter(Boolean).join(' · '))}</small></div></button>`).join(''):'<div class="empty-state">NO WORKS FOUND</div>';
    document.querySelectorAll('#workGrid [data-work-id]').forEach(b=>b.onclick=()=>openDetail(Number(b.dataset.workId)));
    $('#loadMore').style.display=shown<arr.length?'inline-flex':'none'
  }
  function yearOptions(){const s=$('#yearFilter');s.innerHTML='<option value="">ALL YEARS</option>'+years.map(y=>`<option value="${y.year}">${y.year}</option>`).join('')}
  async function boot(){
    try{
      const [{data:w,error:we},{data:y,error:ye}]=await Promise.all([
        sb.from('works').select('*').order('release_date',{ascending:false,nullsFirst:false}).order('id',{ascending:false}),
        sb.from('work_years').select('*').order('sort_order',{ascending:false}).order('year',{ascending:false})
      ]);
      if(we)throw we;works=w||[];
      years=!ye&&y?.length?y:[...new Set(works.map(x=>x.year).filter(Boolean))].sort((a,b)=>b-a).map(year=>({year}));
      yearOptions();hero();render()
    }catch(e){console.error(e);$('#workGrid').innerHTML='<div class="empty-state">SUPABASE CONNECTION / DATA CHECK REQUIRED</div>';hero()}
  }
  ['workSearch','yearFilter','sortOrder'].forEach(id=>$('#'+id).addEventListener(id==='workSearch'?'input':'change',()=>{shown=48;render()}));
  $('#loadMore').onclick=()=>{shown+=48;render()};
  {const p=(location.hash||'#home').slice(1);gotoPage(['home','work','contact'].includes(p)?p:'home')}
  ensureModal();boot();window.SIOO_PUBLIC={supabase:sb,openDetail}
})();