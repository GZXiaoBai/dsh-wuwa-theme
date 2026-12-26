import {test} from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {PassThrough,Writable} from 'node:stream'
import {setTimeout as delay} from 'node:timers/promises'
import {randomUUID} from 'node:crypto'
import {desktopPeer,PetHost,actionAllowed,validateState} from '../host/linked.js'
import {supported,checkPath,childEnv} from '../host/runtime.js'
import {petSnapshot,systemBridge} from '../src/duty/link.js'
import {signal} from '../src/duty/runtime.js'
import {blankLocal} from '../src/duty/model.js'
import {cast,defaults,lookOf,parseLook,styles} from '../catalog.js'
const client=randomUUID()
const state=petSnapshot(defaults,blankLocal(),[],false)
const sample={client,state}
async function until(check){
 for(let i=0;i<100;i++){if(check())return;await delay(6)}
 assert.fail('timed out waiting for '+check)
}
function engine(t,opt={}){
 let spawn=0,cleaned=0
 const frames=[],children=[]
 const host=new PetHost({platform:'win32',arch:'x64',timeout:2000,
  prepare:async()=>({remove:async()=>{cleaned++}}),
  run:()=>{
   spawn++
   const p=new EventEmitter()
   p.stdout=new PassThrough()
   p.repeat=obj=>p.stdout.write(JSON.stringify(obj)+'\n')
   p.kill=()=>p.emit('close')
   p.stdin=new Writable({write(body,_,done){
    const obj=JSON.parse(body);frames.push(obj)
    if(obj.type==='state'&&!opt.skipAck)setImmediate(()=>p.repeat({type:'ack',seq:obj.seq}))
    if(obj.type==='stop')setImmediate(()=>p.emit('close'))
    done()
   }})
   children.push(p)
   setImmediate(()=>{p.stdout.write('{"type":"rea');p.stdout.write('dy","v":1}\n')})
   return p
  },...opt})
 t.after(()=>host.dispose())
 return {host,frames,children,spawn:()=>spawn,clean:()=>cleaned}
}
test('desktop RPC verifies both host and authenticated owner peer, independently of URL',()=>{
 const peer={signal:{aborted:false},principal:{kind:'owner'},ctx:{fiber:{parent:{fiber:{runtime:{name:'host-authentication-desktop'}}}}}}
 for(const file of ['/A B/dsh-desktop-host/lib/index.js','C:\\A B\\dsh-desktop-host\\lib\\index.js']){
   const proc={connected:true,argv:['node',file]}
   assert.ok(desktopPeer(peer,proc))
   assert.ok(!desktopPeer({...peer,principal:{kind:'guest'}},proc))
   assert.ok(!desktopPeer({...peer,signal:{aborted:true}},proc))
   assert.ok(!desktopPeer({...peer,ctx:null},proc))
   assert.ok(!desktopPeer(peer,{...proc,connected:false}))
   assert.ok(!desktopPeer(peer,{...proc,argv:['node','web.js']}))
 }
})
test('native select is fixed to supported desktop combinations, without shell or secrets',()=>{
 assert.ok(supported('darwin','x64')&&supported('darwin','arm64')&&supported('win32','x64'))
 for(const args of [['linux','x64'],['darwin','ia32'],['win32','arm64']])assert.ok(!supported(...args))
 for(const s of ['../QuintetPet.exe','C:/other.exe','/tmp/Foo','QuintetPet.app/Contents/../../run','QuintetPet.app/Contents/\\x'])
  for(const os of ['win32','darwin'])assert.throws(()=>checkPath(os,s))
 assert.deepEqual(childEnv({HOME:'a',SystemRoot:'b',NODE_OPTIONS:'private',PATH:'private',DSH_HOME:'private',API_KEY:'private'}),{HOME:'a',SystemRoot:'b'})
})
test('no metadata, text, settings command or session ID reaches the companion',()=>{
 for(const character of cast)for(const style of styles)for(const type of ['idle','typing','ask','oops','mail']){
   const prefs={...defaults,systemPet:true,character,style,notes:'private'}
   const snap=petSnapshot(prefs,{clock:{id:'private',type:'work',hero:'private',paused:true,left:3000,end:9999},bookmark:'private'},[{type,title:'private',id:'private',workspace:'private'}],true)
   assert.ok(validateState(snap))
   assert.doesNotMatch(JSON.stringify(snap),/private/)
   assert.deepEqual(snap.clock,{type:'work',paused:true,end:0,left:3000})
   assert.equal(snap.character,character)
   assert.equal(snap.status,type)
   const look=lookOf(prefs)
   for(const k of ['systemPet','systemSize','systemQuiet'])assert.ok(!Object.hasOwn(look,k))
   assert.deepEqual(parseLook(look),look)
 }
 assert.equal(petSnapshot({...defaults,reactions:false},blankLocal(),[{type:'oops'}],false).status,'idle')
})
test('a malformed message cannot start a companion or execute a command',async t=>{
 const e=engine(t)
 for(const diff of [{file:'x'},{character:'other'},{size:3},{quiet:0},{status:'success'},{clock:{type:'work',paused:true,left:-1,end:123}}]){
   assert.deepEqual(await e.host.handle('sync',{client,state:{...state,...diff}}),{error:'invalid'})
 }
 assert.equal(e.spawn(),0)
 for(const ev of [{op:'start'},{op:'open'},{op:'approve'},{op:'character',value:'fake'},{op:'pause',value:1},{op:'desk',extra:true}]){
   assert.equal(actionAllowed({type:'action',...ev}),false)
 }
})
test('same-host clients never duplicate native processes and stale clients cannot stop a different one',async t=>{
 const e=engine(t),h=e.host,other=randomUUID()
 const one=h.handle('sync',sample)
 assert.deepEqual(await h.handle('sync',{client:other,state}),{error:'follower'})
 assert.deepEqual(await one,{linked:true,seq:1})
 assert.deepEqual(await h.handle('stop',{client:other}),{error:'follower'})
 assert.deepEqual(await h.handle('recover',{client}),{ok:true})
 assert.deepEqual(await h.handle('sync',{client,state:{...state,character:'quintet'}}),{linked:true,seq:2})
 assert.equal(e.spawn(),1)
 const waiting=h.handle('next',{client})
 await h.handle('stop',{client})
 assert.deepEqual(await waiting,{error:'closed'})
 assert.equal(e.clean(),1)
 assert.deepEqual(e.frames.map(f=>f.type),['state','recover','state','stop'])
 assert.ok((await h.handle('sync',{client:other,state})).linked)
 await h.dispose()
 assert.equal(e.clean(),2)
})
test('missing ACK, failed extraction, renderer loss and disabled-during-launch each clean up',async t=>{
 const e=engine(t,{timeout:50,skipAck:true})
 assert.equal((await e.host.handle('sync',sample)).error,'timeout')
 await e.host.dispose()
 assert.equal(e.clean(),1)
 const bad=engine(t,{prepare:async()=>{throw Error('damaged')}})
 assert.equal((await bad.host.handle('sync',sample)).error,'package')
 assert.equal(bad.spawn(),0)
 const lease=engine(t,{lease:80})
 assert.ok((await lease.host.handle('sync',sample)).linked)
 await until(()=>lease.clean()===1)
 let release,removed=false
 const slow=engine(t,{prepare:()=>new Promise(resolve=>{release=()=>resolve({remove:async()=>{removed=true}})})})
 const got=slow.host.handle('sync',sample)
 await until(()=>!!release)
 const close=slow.host.dispose();release()
 assert.equal((await got).error,'closed')
 await close;assert.equal(slow.spawn(),0);assert.ok(removed)
})
function fixture(t,e,web=false){
 const cfg=signal({...defaults,systemPet:true}),local=signal({...blankLocal(),loaded:true})
 const queue=signal([]),calendar=signal('now')
 const actions=[],visits=[]
 const duty={queue,calendar,navigate:x=>visits.push(x),timer:async(op,info)=>actions.push([op,info.id])}
 let dark=false,notify
 const ctx={connection:{rpc:{call:async(channel,method,payload,signal)=>{
  assert.equal(channel,'/quintet-pet')
  return {ok:true,value:await e.host.handle(method,payload,signal)}
 }}},theme:{getTheme:()=>({active:{colorScheme:dark?'dark':'light'}})},on:(name,fn)=>{notify=fn;return ()=>{}}}
 const env={location:{protocol:web?'http:':'dsh-app:',hostname:'app'},crypto:{randomUUID},addEventListener(){},removeEventListener(){}}
 const bridge=systemBridge(ctx,env,()=>({status:'ready',writable:true,value:cfg.get()}),cfg.subscribe,cfg.get,p=>p,local,duty,
 async (k,v)=>{cfg.set({...cfg.get(),...(k==='patch'?v:{[k]:v})});return true})
 const dispose=bridge.start()
 t.after(dispose)
 return {cfg,local,queue,actions,visits,bridge,dispose,dark(){dark=true;notify()}}
}
test('client deduplicates identical data and mirrors live queue, theme and clock both ways',async t=>{
 const e=engine(t),c=fixture(t,e)
 await until(()=>c.bridge.link.get().phase==='linked')
 assert.equal(e.frames.length,1)
 c.queue.set([{type:'ask',title:'sensitive'}]);c.dark()
 c.cfg.set({...c.cfg.get(),style:'pixel',character:'quintet'})
 c.local.set({...c.local.get(),clock:{id:18,type:'work',paused:false,end:Date.now()+12345}})
 await until(()=>c.bridge.link.get().seq===2)
 assert.equal(e.frames[1].dark,true)
 assert.equal(e.frames[1].character,'quintet')
 assert.equal(e.frames[1].status,'ask')
 c.queue.set([{type:'ask',title:'different'}]);await delay(12)
 assert.equal(e.frames.length,2)
 for(const [op,value] of [['character','xixi'],['size','small'],['style','sticker'],['focus'],['birds'],['desk'],['pause']])
   e.children[0].repeat({type:'action',op,value})
 await until(()=>c.actions.length===1)
 assert.deepEqual(c.actions,[['pause',18]])
 assert.deepEqual(c.visits,['focus','birds','desk'])
 assert.equal(c.cfg.get().character,'xixi')
 assert.equal(c.cfg.get().style,'sticker')
 assert.equal(c.cfg.get().systemSize,'small')
 e.children[0].repeat({type:'quit'})
 await until(()=>!c.cfg.get().systemPet)
 await until(()=>e.clean()===1)
 assert.equal(c.bridge.link.get().phase,'off')
})
test('web profile never contacts the native RPC even when systemPet is set',async t=>{
 const e=engine(t),c=fixture(t,e,true)
 await delay(10)
 assert.equal(c.bridge.link.get().phase,'unsupported')
 assert.equal(e.spawn(),0)
})

test('cancelling startup releases the role before the next renderer takes over',async t=>{
 const e=engine(t),ctrl=new AbortController()
 const first=e.host.handle('sync',sample,ctrl.signal)
 ctrl.abort()
 assert.equal((await first).error,'aborted')
 assert.equal(e.host.current,null)
 assert.equal(e.spawn(),0)
 assert.ok((await e.host.handle('sync',{client:randomUUID(),state})).linked)
})

test('a delayed pause cannot act on a new timer even when timing values are identical',async t=>{
 const e=engine(t)
 let release,got=false
 const normal=e.host.handle.bind(e.host)
 e.host.handle=async(...args)=>{
   const v=await normal(...args)
   if(v.event?.op==='pause'&&!got){
     got=true;await new Promise(r=>{release=r})
   }
   return v
 }
 const c=fixture(t,e)
 const a={type:'work',paused:false,end:Date.now()+5000,id:12}
 c.local.set({...c.local.get(),clock:a})
 await until(()=>c.bridge.link.get().seq===1)
 e.children[0].repeat({type:'action',op:'pause'})
 await until(()=>got)
 c.local.set({...c.local.get(),clock:{...a,id:13}})
 await until(()=>c.bridge.link.get().seq===2)
 release()
 e.children[0].repeat({type:'action',op:'pause'})
 await until(()=>c.actions.length>0)
 assert.deepEqual(c.actions,[['pause',13]])
})

test('loss of an owner RPC stream shortens the lease and leaves no listeners',async t=>{
 const e=engine(t,{lease:20000})
 await e.host.handle('sync',sample)
 const ctrl=new AbortController()
 const pending=e.host.handle('next',{client},ctrl.signal)
 ctrl.abort()
 assert.equal((await pending).error,'aborted')
 assert.equal(e.host.current.waiter,null)
 assert.ok(!e.host.current.expiry.hasRef())
 await delay(2600)
 assert.equal(e.clean(),1)
 assert.equal(e.host.current,null)
})

test('stopping a slow launch never opens a hidden process later',async t=>{
 let done=false,removed=false
 const e=engine(t,{prepare:async()=>{await delay(25);done=true;return {remove:async()=>{removed=true}}}})
 const a=new AbortController()
 const call=e.host.handle('sync',sample,a.signal)
 await delay(5);a.abort()
 assert.equal((await call).error,'aborted')
 await e.host.dispose()
 assert.ok(done&&removed)
 assert.equal(e.spawn(),0)
})
