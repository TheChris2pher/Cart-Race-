function course(m){
 if(m>=3){
 const j=m-3,L=[1380,1620,1880][j],hazards=[],coins=[]
 const Y=s=>-[.32,.4,.47][j]*s+[4,7,5][j]*Math.sin(s/[25,34,21][j])+1.1*Math.sin(s/10)+.045*Math.sin(s*1.4)
 const lines=[[0,-3,3,0],[0,3,-3,3,0,-3],[0,-3,0,3,-3,3]]
 for(let i=0,s=43;s<L-90;i++,s+=[145,132,116][j]){
 const line=lines[j],x=line[i%line.length]
 hazards.push({s,x,kind:'jump',wide:!i},{s:s+76,x:i%2?3:-3,kind:'rock'})
 if(j===2&&i%2)hazards.push({s:s+76,x:3,kind:'rock'})
 hazards.push({s:s+96,x:line[(i+1)%line.length],kind:i%3===1?'rock':'pad'})
 for(let k=1;k<=5;k++)coins.push({s:s-k*4,x})
 }
 return {L,Y,hazards,coins}
 }
 const L=[1240,1460,1720][m],Y=s=>-(.18+.04*m)*s+3.6*Math.sin(s/26)+.55*Math.sin(s/9),hazards=[],coins=[]
 const patterns=['jump bin pad rock hammer duck rock pad','pad rock jump rock hammer bin hammer jump','hammer rock pad hammer jump bin rock hammer pad rock'].map(x=>x.split(' '))[m]
 for(let i=0,s=48;s<L-18;i++,s+=44-m*7){
 let x=3.35*([-1,1,0,1,-1,0,-1,1,0,0,1][(i+3*m)%11]),kind=patterns[i%patterns.length]
 hazards.push({s,x,kind})
 for(let j=0;j<3;j++)coins.push({s:s-16+j*4,x:kind==='rock'?-Math.sign(x||1)*3.3:x})
 }
 return {L,Y,hazards,coins}
}
function swing(t,s,m){return .82*Math.sin(t*(1.75+m*.38)+s)}
function race(m,players){
 const {L,Y,hazards,coins}=course(m)
 const cars=players.map(({name,d,k,bot},i)=>({name,d,k,bot,i,x:(i-1.5)*2.45,s:0,v:0,u:0,h:0,dy:0,turn:0,air:0,flips:0,kick:0,spin:0,hits:0,done:0,n:65,push:0,blast:0,money:0,got:[],event:'',until:0}))
 const game={cars,time:-3}
 function step(dt,inputs){
 let t=game.time+=dt
 if(t<0)return
 for(let a of cars){
 if(a.done)continue
 let {s,i,d,k}=a,buttons=inputs[i]||0,dir=(buttons&2?1:0)-(buttons&1?1:0)
 const say=v=>{a.event=v;a.until=t+.72}
 if(a.bot){
 let o=hazards.find(o=>o.s>s-1),goal=Math.sin(i+t*.6)*3
 if(o&&o.s-s<24){goal=['jump','pad'].includes(o.kind)?o.x:o.kind==='hammer'?(i%2?4.9:-4.9):o.x>0?-2.8:2.8}
 dir=Math.max(-1,Math.min(1,(goal-a.x)*.65));buttons=(t+i)%8<1?8:0
 }
 a.push=Math.max(0,a.push-dt);a.blast=Math.max(0,a.blast-dt)
 if(buttons&16&&!a.push){
 a.push=d===2?2.2:3.4
 let hit=false
 for(let b of cars)if(b!==a&&!b.done&&Math.abs(b.s-s)<3&&Math.abs(b.x-a.x)<3.2&&Math.abs(a.h-b.h)<1.3){
 b.u=(b.x>a.x?1:-1)*(b.k===2?10:20);b.v*=.84;b.event='SHOVED!';b.until=t+.65;hit=true}
 say(hit?'SHOVE!':'OUT OF REACH')
 }
 const brake=buttons&4,gas=!brake&&buttons&8&&a.n>0
 a.jet=!!gas
 if(gas)a.n=Math.max(0,a.n-dt*29)
 let slope=Y(s)-Y(s+1)
 a.v=Math.max(0,Math.min(46,a.v+dt*((a.h?0:5.4+slope*22)-a.v*a.v*(k===1?.012:.014)+(gas?19:0)+(a.blast?14:0)-(brake?28:0))))
 a.u+=(dir*(k===0?10:8.6)-a.u)*dt*(a.h?2:6)
 a.x+=a.u*dt;a.s+=a.v*dt;a.spin=Math.max(0,a.spin-dt)
 a.kick=Math.max(0,a.kick-dt)
 if(a.h>0){
 if(a.air){
 a.air+=dt
 if(a.air<.22&&(buttons&32))a.forward=true
 let f=Math.min(1,Math.max(0,(a.air-.22)/1.03))
 a.turn=(a.forward?-1:1)*f*f*(3-2*f)
 }a.dy-=18*dt;a.h=Math.max(0,a.h+a.dy*dt)
 if(!a.h&&a.air){
 a.air=0;a.turn=0;a.kick=.32
 if(Math.abs(a.u)<=6.7||d===0){a.flips++;a.n=Math.min(100,a.n+12);say((a.forward?'FRONT':'BACK')+'FLIP +12 N₂O')}
 }
 if(!a.h&&Math.abs(a.u)>6.7&&d!==0){a.spin=.55;a.v*=.72;say('ROUGH LANDING')}}
 if(Math.abs(a.x)>5.12){a.x=Math.sign(a.x)*5.1;a.u*=-.56;a.v*=.87}
 for(let [j,c] of coins.entries())if(s<c.s&&a.s>=c.s&&Math.abs(a.x-c.x)<1.24){
 a.got.push(j);a.money+=2;a.n=Math.min(100,a.n+(d===1?12:7));say('+2 COINS')}
 for(let o of hazards)if(s<o.s-1&&a.s>=o.s-1){
 let angle=swing(t,o.s,m),hammer=o.kind==='hammer',x=hammer?5.35*Math.sin(angle):o.x
 if(Math.abs(a.x-x)>(o.wide?5.6:hammer?1.65:1.58)||(!hammer&&a.h>1.25))continue
 if(o.kind==='jump'){a.h=.32;a.dy=9;a.v+=3;say('AIR TIME!')
 if(m>=3){a.air=.001;a.forward=!!(buttons&32)||a.bot&&i%2===1;a.dy=12.6;say('LIFT OFF!')}}
 else if(o.kind==='pad'){a.blast=1.25;a.n=Math.min(100,a.n+20);say('TURBO!')}
 else{a.h=.08;a.dy=hammer?7:4;a.spin=.69;a.v*=k===2?.65:.37;a.u=a.x>x?13:-13;a.hits++;say(hammer?'WHACK!':o.kind==='rock'?'ROCK!':'BONK!')}
 }
 if(a.s>=L){a.done=t-(a.s-L)/a.v;a.s=L;a.v=0}
 }
 for(let a of cars)for(let b of cars)if(a.i<b.i&&!a.done&&!b.done&&Math.abs(a.s-b.s)<1.45&&Math.abs(a.x-b.x)<1.13&&Math.abs(a.h-b.h)<.85){
 let d=a.x>b.x?1:-1;a.u=6*d;b.u=-6*d;a.x+=.08*d;b.x-=.08*d}
 }
 return {game,step}
}
if(typeof module!=='undefined')module.exports=race
