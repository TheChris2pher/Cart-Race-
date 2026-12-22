const http=require('node:http'),fs=require('node:fs'),crypto=require('node:crypto'),race=require('./race')
const rooms=new Map(),files=new Map(['index.html','race.js','club.js','fgwf-ads.js'].map(f=>['/'+f,fs.readFileSync(__dirname+'/'+f)]))
function send(p,data){if(!p.res.destroyed&&!p.res.writableNeedDrain)p.res.write('data: '+JSON.stringify(data)+'\n\n')}
function lobby(r){for(const [i,p] of r.list.entries())send(p,{code:r.code,id:p.id,i,names:r.list.map(p=>p.name)})}
http.createServer((req,res)=>{
 let url=new URL(req.url,'http://localhost'),q=url.searchParams,path=url.pathname==='/'?'/index.html':url.pathname
 if(files.has(path)){res.setHeader('Content-Type',path.endsWith('html')?'text/html':'text/javascript');return res.end(files.get(path))}
 let code=q.get('code'),r=rooms.get(code)
 if(path==='/play'){
 res.writeHead(200,{'Content-Type':'text/event-stream','Cache-Control':'no-cache, no-transform','X-Accel-Buffering':'no'})
 if(!code){let m=Number(q.get('m'));if(![0,1,2,3,4,5].includes(m))return res.end()
 do{code=m+crypto.randomBytes(3).toString('hex').toUpperCase()}while(rooms.has(code))
 r={code,m,list:[],created:Date.now()};rooms.set(code,r)}
 if(!r||r.sim||r.list.length>=4)return res.end('data: {"error":"Room unavailable, full or racing"}\n\n')
 let p={id:crypto.randomUUID(),res,name:(q.get('name')||'').replace(/[^a-z0-9 _-]/gi,'').slice(0,12)||'Rider '+(r.list.length+1),d:[1,2].includes(+q.get('d'))?+q.get('d'):0,k:[1,2].includes(+q.get('k'))?+q.get('k'):0,seq:0}
 r.list.push(p);lobby(r)
 res.on('close',()=>{p.away=true;if(!r.sim){r.list=r.list.filter(x=>x!==p);lobby(r)}else r.sim.game.cars[r.list.indexOf(p)].bot=true
 if(r.list.every(x=>x.away))rooms.delete(code)})
 return
 }
 let p=r?.list.find(p=>p.id===req.headers['x-player'])
 if(!p||req.method!=='POST'){res.writeHead(404);return res.end()}
 if(path==='/start'&&p===r.list[0]&&!r.sim&&r.list.length>=2){r.sim=race(r.m,r.list);r.last=performance.now()}
 if(path==='/input'&&+q.get('seq')>p.seq){p.seq=+q.get('seq');p.keys=Number(q.get('keys'))&63;p.at=Date.now()}
 res.end('ok')
}).listen(process.env.PORT||3000,'0.0.0.0')
setInterval(()=>{
 for(let r of rooms.values()){
 if(Date.now()-r.created>1800000){for(let p of r.list)p.res.end();rooms.delete(r.code);continue}
 if(!r.sim){if(Date.now()-(r.ping||0)>12000){r.ping=Date.now();lobby(r)}continue}
 let now=performance.now(),keys=r.list.map(p=>Date.now()-p.at<900?p.keys:0)
 while(r.last+10<=now){r.sim.step(.01,keys);r.last+=10}
 for(let p of r.list)send(p,r.sim.game)
 }
},40)
