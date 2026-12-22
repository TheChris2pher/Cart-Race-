function club(m,keys,install,update,audio,state){
const $=id=>document.getElementById(id),card=$('card'),exit=$('exit'),touch=$('touch')
let profile={cash:0,d:0,k:0,owned:['d0','k0'],name:'',best:[]}
try{Object.assign(profile,JSON.parse(localStorage.cartClub||'{}'))}catch{}
function save(){try{localStorage.cartClub=JSON.stringify(profile)}catch{}}
let sim,stream,room,index=0,playing=false,paid=false,last=-1,seq=0,sent=0,started=false
const maps=['Summit Run · 1.24 km · Easy','Ember Ridge · 1.46 km · Hard','Frost Drop · 1.72 km · Expert','Mustang Scree · 1.38 km · Stunts','Kali Gorge · 1.62 km · Stunts','Khumbu Icefall · 1.88 km · Stunts']
const gear={d:['Pico · Safe landings','Mira · Extra nitro from coins','Bolt · Faster shove cooldown'],k:['Swift · Sharp steering','Comet · Higher speed','Tank · Impact protection']}
function rider(){let name=profile.name.replace(/[^a-z0-9 _-]/gi,'').slice(0,12);return {name:name||'Rider',d:profile.d,k:profile.k}}
function page(html){card.hidden=false;card.innerHTML=html}
function home(err=''){
 install(race(m,[rider()]).game.cars,0)
 page('<small>'+(m>=3?'ROCKY DESCENT':'DOWNHILL SERIES')+' &nbsp; / &nbsp; '+profile.cash+' C</small><h1>CART <em>RUSH</em></h1><select id=track>'+maps.map((v,i)=>'<option '+(i===m?'selected':'')+'>'+v+'</option>').join('')+'</select><input id=nick maxlength=12 placeholder="Your racer name"><button id=solo>Solo · Race 3 bots ▶</button><div class=row><button id=host class=alt>Create room</button><button id=join class=alt>Join room</button></div><button class=alt id=shop>Garage & shop · '+gear.d[profile.d].split(' ')[0]+' / '+gear.k[profile.k].split(' ')[0]+'</button><p>'+err+'</p><small>STEER / BRAKE / NITRO / PUSH</small><p>← → or A D / ↓ or S / Space / E<br>Left stick / LT / A / X · Touch supported</p>'+(m>=3?'<small>AUTO BACKFLIP · HOLD F / Y / FRONT AT TAKEOFF FOR A FRONTFLIP</small>':'')+'')
 $('nick').value=profile.name
 $('nick').oninput=e=>{profile.name=e.target.value;save()}
 $('track').onchange=e=>change(e.target.selectedIndex)
 $('solo').onclick=solo;$('shop').onclick=shop;$('host').onclick=()=>online('')
 $('join').onclick=()=>{page('<small>PRIVATE RACE</small><h2>Enter room code</h2><input id=code maxlength=7 placeholder="7 characters"><button id=connect>Join</button><button class=alt id=back>Back</button>')
 $('back').onclick=()=>home();$('connect').onclick=()=>{let code=$('code').value.trim().toUpperCase();if(!/^[0-5][A-F0-9]{6}$/.test(code))return $('code').placeholder='Check room code'
 if(+code[0]!==m)change(+code[0],code);else online(code)}}
}
function change(i,code=''){location.hash=i+code;location.reload()}
function shop(){
 page('<small>GARAGE &nbsp; / &nbsp; '+profile.cash+' COINS</small><p>Each gold pickup gives 2 coins and nitro. Finish for 20 more and win for another 10.</p>'+['d','k'].map(key=>'<small>'+(key==='d'?'DRIVERS':'CARTS')+'</small>'+gear[key].map((v,i)=>'<button id='+key+i+' class="'+(profile[key]===i?'':'alt')+'">'+v+' · '+(profile[key]===i?'✓':profile.owned.includes(key+i)?'Equip':i*40+' C')+'</button>').join('')).join('')+'<p id=hint></p><button id=back>Back to race</button>')
 for(let key of ['d','k'])gear[key].forEach((_,i)=>$(key+i).onclick=()=>{
 if(!profile.owned.includes(key+i)){if(profile.cash<i*40)return $('hint').textContent='Earn '+(i*40-profile.cash)+' more coins'
 profile.cash-=i*40;profile.owned.push(key+i)}
 profile[key]=i;save();install(race(m,[rider()]).game.cars,0);shop()})
 $('back').onclick=()=>home()
}
function begin(g){audio();playing=true;paid=false;state(1);card.hidden=true;exit.hidden=false;touch.style.display=navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches?'flex':'none';install(g.cars,index)}
function solo(){sim=race(m,[rider(),...['Juno','Kai','Rin'].map((name,i)=>({name,d:i,k:i,bot:true}))]);begin(sim.game)}
function leave(err=''){stream?.close();sim=room=stream=null;index=0;playing=started=false;state(0);touch.style.display='none';exit.hidden=true;home(err)}
exit.onclick=()=>leave()
function post(path){fetch('/'+path+'&code='+room.code,{method:'POST',headers:{'X-Player':room.id}}).catch(()=>{})}
function online(code){
 if(location.protocol==='file:')return home('Online races need the Node server. Run npm start and visit localhost:3000.')
 audio();page('<p>Connecting…</p>');exit.hidden=false
 stream=new EventSource('/play?'+new URLSearchParams({...rider(),code,m}))
 stream.onerror=()=>leave('Connection lost. Create or join a new room.')
 stream.onmessage=e=>{
 let g=JSON.parse(e.data)
 if(g.error)return leave(g.error)
 if(g.cars){if(!started){started=true;begin(g)}if(playing)show(g);return}
 room=g;index=g.i
 page('<small>'+maps[m]+'</small><h2>Room · '+g.code+'</h2><p>Share this code with friends</p>'+g.names.map((n,i)=>'<p>'+['🔴','🔵','🟡','🟣'][i]+' '+n+(i===index?' · YOU':'')+'</p>').join('')+(index===0&&g.names.length>1?'<button id=launch>Start race ▶</button>':'<p>Waiting for '+(index?'host':'another rider')+'…</p>')+'<button class=alt id=back>Leave</button>')
 $('back').onclick=()=>leave();if($('launch'))$('launch').onclick=()=>post('start?go=1')
 }}
function show(g){
 update(g);let a=g.cars[index];if(!a.done)return
 let list=g.cars.slice().sort((a,b)=>(a.done||Infinity)-(b.done||Infinity)),place=list.indexOf(a)+1,gain=a.money+20+(place===1?10:0)
 if(!paid){paid=true;profile.cash+=gain;profile.best[m]=Math.min(profile.best[m]||Infinity,a.done);save();audio();if(window.FGWF_ADS)FGWF_ADS.breakAd('race_end')}
 touch.style.display='none';state(2)
 let end=sim||list.every(x=>x.done)
 page('<small>'+maps[m]+'</small><h1>#'+place+' <em>/ '+list.length+'</em></h1>'+list.map(x=>'<p>'+x.name+' · '+(x.done?x.done.toFixed(2)+' s':Math.ceil(courseLength-x.s)+' m left')+'</p>').join('')+'<small>+'+gain+' C · '+(m>=3?a.flips+' FLIPS · ':'')+'BEST '+profile.best[m].toFixed(2)+' S</small>'+(sim?'<button id=again>Race again</button>':'')+'<button class=alt id=back>Home</button>')
 if(end){playing=false;stream?.close()}
 if(sim)$('again').onclick=solo
 $('back').onclick=()=>leave()
}
let courseLength=course(m).L
onkeydown=e=>{if(!playing||!sim&&paid)return;keys[e.code]=1;if(e.code==='KeyR'&&sim&&!e.repeat)solo()}
onkeyup=e=>keys[e.code]=0
onblur=()=>Object.keys(keys).forEach(k=>keys[k]=0)
for(let [id,k] of Object.entries({front:'KeyF',l:'KeyA',r:'KeyD',br:'KeyS',sh:'KeyE',b:'Space'})){
 let el=$(id);el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[k]=1};el.onlostpointercapture=()=>keys[k]=0}
$('front').hidden=m<3
home()
let invite=location.hash.slice(2)
if(/^[0-5][A-F0-9]{6}$/.test(invite)){history.replaceState(null,'','#'+m);online(invite)}
return dt=>{
 if(!playing||paid)return
 let pad=Array.from(navigator.getGamepads?.()||[]).find(Boolean),hit=i=>pad?.buttons[i]?.pressed,axis=pad?.axes[0]||0
 let mask=(keys.KeyA||keys.ArrowLeft||axis<-.2||hit(14)?1:0)|(keys.KeyD||keys.ArrowRight||axis>.2||hit(15)?2:0)|(keys.KeyS||keys.ArrowDown||hit(6)?4:0)|(keys.Space||hit(0)?8:0)|(keys.KeyE||hit(2)?16:0)|(keys.KeyF||hit(3)?32:0)
 if(sim){while(dt>0){sim.step(Math.min(.01,dt),[mask]);dt-=.01}show(sim.game)}
 else if(room&&(mask!==last||performance.now()-sent>350)){sent=performance.now();last=mask;post('input?keys='+mask+'&seq='+(++seq))}
}
}
