const $=id=>document.getElementById(id)
const paths={
pin:'M20 10Q20 15 12 22Q4 15 4 10A8 8 0 0 1 20 10M15 10a3 3 0 1 0-6 0a3 3 0 1 0 6 0',
clock:'M22 12a10 10 0 1 0-20 0a10 10 0 1 0 20 0M12 6v6l4 2',
moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z',
cal:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18',
bag:'M5 7h14q2 0 2 2v10q0 2-2 2H5q-2 0-2-2V9q0-2 2-2M9 7V3h6v4M8 11v6m8-6v6',
grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
search:'M18 10.5a7.5 7.5 0 1 0-15 0a7.5 7.5 0 1 0 15 0M16 16l6 6',
person:'M16 7a4 4 0 1 0-8 0a4 4 0 1 0 8 0M4 21v-2a8 6 0 0 1 16 0v2'}
document.querySelectorAll('i').forEach(i=>i.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i.dataset.i]+'"/></svg>')
$('nav').onclick=()=>$('nav').classList.remove('open')
const panel=$('panel')
function show(title,html,wide=false){
 $('title').textContent=title
 $('body').innerHTML=html
 panel.classList.toggle('wide',wide)
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
const photos=['Kolam dan taman','Kamar Teduh','Kamar Taman','Kamar Serambi','Tepi kolam','Makan bersama']
let slide=0
function move(step){
 slide=(slide+step+photos.length)%photos.length
 $('slides').querySelector('.active').classList.remove('active')
 let pic=$('slides').children[slide] 
 if(!document.querySelector('[data-slide="'+slide+'"]')){
 pic=slide?new Image():$('slides').firstElementChild
 pic.src=slide+'.webp';pic.alt=photos[slide];pic.dataset.slide=slide
 if(slide)$('slides').append(pic)
 }else pic=document.querySelector('[data-slide="'+slide+'"]')
 pic.classList.add('active')
}
function gallery(i){
 i=(i+photos.length)%photos.length
 show(photos[i],`<img src="${i}.webp" alt="${photos[i]}"><div class="row"><button onclick="gallery(${i-1})">Sebelumnya</button>${i+1} / 6<button onclick="gallery(${i+1})">Berikutnya</button></div><small>Foto ilustrasi dari Unsplash. Setiap foto diambil di lokasi berbeda.</small>`,true)
}
const rooms=[
 {name:'Teduh',bed:'Double',size:16,desc:'Kamar ringkas di lantai dasar untuk satu orang. Ada lampu baca dan meja kecil di samping kasur.',rates:[45000,265000,3200000]},
 {name:'Taman',bed:'Queen',size:24,desc:'Pintu kaca menghadap taman. Cocok kalau kamu suka bangun pagi dan duduk di teras.',rates:[65000,385000,4500000]},
 {name:'Serambi',bed:'2 double',size:32,desc:'Dua tempat tidur di lantai atas, dengan ruang ekstra untuk buka koper. Akses lewat tangga.',rates:[85000,520000,5900000]}]
const money=v=>'Rp'+v.toLocaleString('id-ID')
const unit=['jam','malam','bulan'],H=3600000,D=24*H
const iso=t=>new Date(t).toISOString().slice(0,10)
const local=t=>new Date(t+8*H).toISOString().slice(0,10)
const when=t=>new Date(t).toLocaleString('id-ID',{timeZone:'Asia/Makassar',day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'})
const day=$('day'),end=$('end'),dur=$('dur'),hour=$('hour'),guests=$('guests')
day.min=local(Date.now()); day.value=local(Date.now()+D);end.value=local(Date.now()+2*D)
hour.innerHTML=Array.from({length:24},(_,i)=>'<option value="'+i+'">'+('0'+i).slice(-2)+'.00</option>').join('')
hour.value=10
let m=1,current=1,editing=null
function mode(k){
 m=k
 document.querySelectorAll('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',i===m))
 $('timeLabel').hidden=m!==0;$('durLabel').hidden=m===1;$('endLabel').hidden=end.disabled=m!==1
 dur.innerHTML=Array.from({length:12},(_,i)=>`<option value="${i+1}">${i+1} ${unit[m]}</option>`).join('')
 dur.value=m===0?3:1
 refresh()
}
function monthEnd(date,n){
 const d=new Date(date),last=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+n+1,0))
 last.setUTCDate(Math.min(last.getUTCDate(),d.getUTCDate()))
 return +last+4*H
}
function plan(){
 const date=Date.parse(day.value),a=date+(m?6:+hour.value-8)*H
 const n=m===1?(Date.parse(end.value)-date)/D:+dur.value
 const b=m===0?a+n*H:m===1?Date.parse(end.value)+4*H:monthEnd(date,n)
 return {a,b,n,m,g:+guests.value}
}
function refresh(){
 if(day.value){
 end.min=iso(Date.parse(day.value)+D)
 if(end.value<end.min)end.value=end.min
 }
 const p=plan()
 $('hint').textContent=!p.n?'Lengkapi tanggal':p.a<=Date.now()?'Pilih waktu masuk yang belum lewat.':p.n+' '+unit[m]+' · Masuk '+when(p.a)+' · Keluar '+when(p.b)+' WITA'
 room(current)
}
$('book').onchange=refresh
function room(i){
 current=i
 $('preview').innerHTML=`<img src="${i+1}.webp" alt="Kamar ${rooms[i].name}"><span>Lihat foto</span>`
 $('preview').onclick=()=>gallery(i+1)
 $('roomList').innerHTML=rooms.map((r,j)=>`<button class="room ${j===i?'chosen':''}" aria-expanded="${i===j}" onclick="toggleRoom(${j})">${r.name}<small>${money(r.rates[m])} / ${unit[m]} &nbsp; ${i===j?'−':'+'}</small></button>${j===i?`<p>${r.size} m² · ${r.bed} · Maks. ${i+1} tamu</p><p>${r.desc}</p><button class="line" style="margin-bottom:24px" onclick="choose(${i})">Cek jadwal ${r.name}</button>`:''}`).join('')
}
function compare(){
 show('Bandingkan kamar',`<div class="scroll"><table><tr><th>Kamar</th>${rooms.map(r=>'<th>'+r.name+'</th>').join('')}</tr>${['Kapasitas','Luas','Kasur','Per jam','Per malam','Per bulan'].map((label,j)=>'<tr><td>'+label+'</td>'+rooms.map((r,i)=>'<td>'+[i+1+' tamu',r.size+' m²',r.bed,...r.rates.map(money)][j]+'</td>').join('')+'</tr>').join('')}</table></div><p>Semua kamar punya AC, Wi-Fi, kamar mandi pribadi, air panas dan handuk. Deposit bulanan Rp500.000 per kamar.</p><button class="cta" onclick="search()">Cek ketersediaan</button>`,true)
}
const key='ksyncode.stay.1'
function records(){return JSON.parse(localStorage.getItem(key)||'[]')}
function available(i,p){
 return i+1>=p.g&&!records().some(o=>o.id!==editing&&!o.cancel&&o.i===i&&o.a<p.b+H&&p.a<o.b+H)
}
function schedule(p){return `<p>${p.n} ${unit[p.m]} · ${p.g} tamu<br>${when(p.a)} – ${when(p.b)} WITA</p>`}
function adjust(){panel.close();$('book').scrollIntoView({block:'center'})}
function valid(p){
 if(!(p.a>Date.now()&&p.b>p.a)){show('Cek waktu masuk','Pilih tanggal dan jam yang belum lewat.<button class="cta" onclick="adjust()">Atur jadwal</button>');return false}
 return true
}
function search(){
 const p=plan()
 if(!valid(p))return
 show(editing?'Ubah '+editing:'Kamar tersedia',schedule(p)+`<div class="row"><button class="line" onclick="adjust()">Ubah pencarian</button><button class="line" onclick="compare()">Bandingkan</button></div>`+rooms.map((r,i)=>i+1<p.g?'':`<article class="row"><button onclick="choose(${i})"><img src="${i+1}.webp" alt="${r.name}"></button><div style="flex:1"><strong>${r.name}</strong><br><small>${r.bed} · ${r.size} m²</small><br>${money(r.rates[m]*p.n)}</div><button class="line" onclick="choose(${i})" ${available(i,p)?'':'disabled'}>${available(i,p)?'Pilih':'Terisi'}</button></article>`).join('')+`<small>Harga sewa termasuk pajak. ${m===2?'Deposit terpisah Rp500.000. ':''}Ada jeda satu jam untuk pembersihan.</small>`)
}
$('book').onsubmit=e=>{e.preventDefault();search()}
mode(1)
function breakdown(o){
 const rent=rooms[o.i].rates[o.m]*o.n,deposit=o.m===2?500000:0
 const items=[['Sewa '+o.n+' '+unit[o.m],rent],['Sarapan hari pertama',o.meal?35000*o.g:0],['Jemput bandara',o.ride?125000:0],['Deposit yang bisa kembali',deposit]]
 const total=items.reduce((s,v)=>s+v[1],0)
 return items.filter(v=>v[1]).map(v=>`<div class="row"><span>${v[0]}</span>${money(v[1])}</div>`).join('')+`<strong class="row">Total saat datang<span>${money(total)}</span></strong>`
}
function choose(i){
 const p=plan(),r=rooms[i]
 if(!valid(p))return
 if(!available(i,p)){show('Coba kamar lain',(p.g>i+1?'Kapasitas kamar ini '+(i+1)+' tamu.':'Kamar terisi pada jadwal ini.')+'<button class="cta" onclick="search()">Lihat pilihan</button>');return}
 const old=records().find(o=>o.id===editing)
 show((old?'Ubah pesanan · ':'Kamar ')+r.name,`<form id="checkout"><img style="height:180px" src="${i+1}.webp" alt="${r.name}">${schedule(p)}<p>${r.desc} Wi-Fi, AC, kamar mandi pribadi dan air panas sudah termasuk.</p>
 <label>Nama tamu<input id="guest" required maxlength="60" placeholder="Gunakan nama contoh"></label>
 <label>Nomor HP<input id="phone" type="tel" required pattern="[+]?[0-9]{9,15}" placeholder="Contoh 081234567890"></label>
 <label>Permintaan khusus<textarea id="notes" rows="2" maxlength="300" placeholder="Parkir mobil, nomor penerbangan, dll."></textarea></label>
 ${m?'<label><input type="checkbox" id="meal"> Sarapan pertama · Rp35.000 per tamu</label>':''}
 <label><input type="checkbox" id="ride"> Jemput bandara · Rp125.000</label>
 <article id="bill"></article><small>Demo lokal. Gunakan data contoh. Tidak ada pembayaran nyata. Gratis ubah atau batal sebelum waktu masuk. ${m===2?'Deposit kembali setelah pemeriksaan kamar sesuai kondisi.':''}</small>
 <label><input required type="checkbox"> Saya setuju dengan ketentuan menginap.</label>
 <button class="cta">${old?'Simpan perubahan':'Pesan simulasi'}</button><button type="button" class="line" onclick="search()">Kembali ke daftar</button></form>`)
 if(old){
 for(const k of ['guest','phone','notes'])$(k).value=old[k]
 if(m)$('meal').checked=old.meal
 $('ride').checked=old.ride
 }
 function bill(){p.meal=!!$('meal')?.checked;p.ride=$('ride').checked;$('bill').innerHTML=breakdown({...p,i})}
 bill();$('checkout').onchange=bill
 $('checkout').onsubmit=e=>{
 e.preventDefault()
 if(!$('guest').value.trim()){$('guest').focus();return}
 if(!valid(p))return
 if(!available(i,p))return search()
 bill()
 const o={...p,i,id:editing||'KS-'+crypto.randomUUID().slice(0,8).toUpperCase(),guest:$('guest').value.trim(),notes:$('notes').value,phone:$('phone').value}
 localStorage.setItem(key,JSON.stringify([o,...records().filter(v=>v.id!==o.id)]))
 stopEdit();receipt(o.id)
 }
}
function stopEdit(){editing=null;$('cancelEdit')?.remove()}
function edit(id){
 const o=records().find(v=>v.id===id)
 stopEdit();editing=id
 day.value=local(o.a);end.value=local(o.b);guests.value=o.g;hour.value=new Date(o.a+8*H).getUTCHours()
 mode(o.m);if(m!==1)dur.value=o.n
 refresh()
 $('book').insertAdjacentHTML('beforeend',`<button class="line" id="cancelEdit" type="button" onclick="stopEdit()">Sedang mengubah ${id} · Batalkan perubahan</button>`)
 adjust()
}
function status(o){return o.cancel?'Dibatalkan':o.b<=Date.now()?'Selesai':o.a<=Date.now()?'Sedang menginap':'Terjadwal'}
function orders(){
 stopEdit()
 const list=records()
 show('Pesananku',`<p>Simulasi tersimpan di browser ini saja.</p>`+(list.length?list.map(o=>`<article><strong>${rooms[o.i].name} · ${status(o)}</strong>${schedule(o)}<button class="line" onclick="receipt('${o.id}')">Detail ${o.id}</button></article>`).join(''):'<p>Belum ada pesanan.</p>')+'<button class="cta" onclick="adjust()">Cari kamar</button>')
}
function receipt(id){
 const o=records().find(v=>v.id===id)
 show(status(o)+' · '+id,`<strong>ksyncode Guest House · ${rooms[o.i].name}</strong><p id="who"></p>${schedule(o)}<p id="request"></p>${o.cancel?'':breakdown(o)}<p>Simulasi portofolio. Tidak berlaku untuk menginap.</p><div class="row"><button class="line" onclick="orders()">Pesananku</button><button class="line" onclick="window.print()">Cetak / PDF</button></div>${!o.cancel&&o.a>Date.now()?`<button class="cta" onclick="edit('${id}')">Ubah jadwal</button><button class="line" onclick="cancelOrder('${id}')">Batalkan pesanan</button>`:''}`)
 $('who').textContent=o.guest+' · '+o.phone
 $('request').textContent=o.notes
}
function cancelOrder(id){
 show('Batalkan '+id+'?',`<p>Kamar akan tersedia kembali.</p><button class="cta" id="confirmCancel">Ya, batalkan</button><button class="line" onclick="receipt('${id}')">Kembali</button>`)
 $('confirmCancel').onclick=()=>{
 const list=records(),o=list.find(v=>v.id===id)
 if(o.a>Date.now())o.cancel=true
 localStorage.setItem(key,JSON.stringify(list));receipt(id)
 }
}

function toggleRoom(j){
 const expanded = j===current && !$('roomList').querySelector('p')?.hidden && $('roomList').querySelector('p')
 if(!expanded){room(j);return}
 const btn=$('roomList').querySelector('.chosen')
 btn.setAttribute('aria-expanded','false')
 btn.querySelector('small').textContent=btn.querySelector('small').textContent.replace('−','+')
 $('roomList').querySelectorAll('p,.line').forEach(el=>el.hidden=true)
}
