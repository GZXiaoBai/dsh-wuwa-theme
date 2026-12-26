import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {cast,styles,defaults,lookOf,parseLook,choices,solo,collection} from '../catalog.js'
import {Config} from '../index.js'
import {scriptsByMood,talkMood} from '../src/duty/talk.js'
import {localStore} from '../src/duty/storage.js'
import {blankLocal,clockAction,remaining,dayKey,trimDays,assignment,rowsFor,transitions,insertTemplate,medalList,clearLocal,observeLook} from '../src/duty/model.js'
import {focused} from '../src/duty/runtime.js'
const base=new Date(2026,11,17,10).getTime()
const small={hero:'phoebe',work:5,rest:1}
const read=p=>readFileSync(p,'utf8')
test('v1.1 and v2 settings still resolve including the original 13 fields',()=>{
  const old={style:'pixel',density:'normal',portrait:'tea',scenery:false,reactions:false}
  for(const raw of [old,{...old,character:'yaya',yayaPortrait:'debug',nuoPortrait:'love',aiPortrait:'star',groupPortrait:'break',quartetPortrait:'midnight',motion:false,dialogue:false}]){
    const next=Config({...raw})
    for(const [k,v] of Object.entries({...defaults,...raw}))assert.equal(next[k].get(),v)
  }
})
test('day schedule has stable local date boundaries and reproducible favorite pool',()=>{
  const s={...blankLocal(),loaded:true},d={...defaults,rotation:'daily'}
  assert.equal(new Set([0,1,2,3,4].map(i=>assignment(d,s,base+i*86400000))).size,5)
  assert.equal(assignment(d,s,base),assignment(d,s,base+300000))
  d.rotation='random';s.heroes=['nuo','ai']
  const today=assignment(d,s,base)
  assert.ok(s.heroes.includes(today))
  assert.equal(assignment(d,s,base+180000),today)
  s.offset++;assert.notEqual(assignment(d,s,base),today)
})
test('work pauses, resumes, settles by deadline even on wake, no auto restart',()=>{
 const s=blankLocal()
 assert.equal(clockAction(s,'start',base,small),'started')
 assert.ok(focused(s,defaults))
 clockAction(s,'pause',base+120000,{id:base})
 assert.equal(remaining(s.clock,base+900000),180000)
 assert.ok(!focused(s,defaults))
 clockAction(s,'resume',base+1200000,{id:base})
 assert.equal(s.clock.end,base+1380000)
 assert.equal(clockAction(s,'settle',base+86400000),'completed')
 assert.equal(s.days[dayKey(base)].minutes,5)
 assert.equal(s.clock,null)
 assert.ok(s.card.offered)
 clockAction(s,'rest',base+86400000,{id:s.card.id})
 assert.equal(s.clock.type,'rest')
 assert.equal(clockAction(s,'settle',base+86470000),'rested')
 assert.equal(s.clock,null);assert.equal(s.stats.rounds,1)
 assert.ok(s.badges.first&&s.badges.morning&&s.badges.break)
})
test('early stop and stale actions cannot count or affect another round',()=>{
 const s=blankLocal()
 clockAction(s,'start',base,small)
 assert.equal(clockAction(s,'stop',base+1,{id:base-1}),false)
 clockAction(s,'stop',base+1,{id:base})
 assert.equal(s.stats.rounds,0);assert.equal(s.card,null)
 for(const data of [{work:4},{rest:31},{hero:'quartet'},{work:121},{work:23.1}])assert.throws(()=>clockAction(s,'start',base,{...small,...data}))
})
test('two simultaneous IndexedDB writers settle once; reopening retains data',async()=>{
 const env={indexedDB},db='clock-transaction'
 const a=localStore(env,db),b=localStore(env,db)
 await Promise.all([a.ready,b.ready])
 await a.update(s=>clockAction(s,'start',base,small))
 const results=await Promise.all([a,b].map(x=>x.update(s=>clockAction(s,'settle',base+310000))))
 assert.deepEqual(results.sort(),['completed',false])
 a.close();b.close()
 const c=localStore(env,db);await c.ready
 assert.equal(c.get().temporary,undefined)
 assert.equal(c.get().stats.minutes,5)
 assert.equal(c.get().stats.rounds,1);c.close()
})
test('no local database falls back to memory; clear by category and prune ninety days',async()=>{
 const db=localStore({});await db.ready;assert.ok(db.get().temporary)
 await db.update(s=>{s.heroes=['ai'];s.days[dayKey(base,-90)]={};s.days[dayKey(base,-89)]={};trimDays(s,base)})
 assert.deepEqual(Object.keys(db.get().days),[dayKey(base,-89)])
 await db.update(s=>clearLocal(s,'focus'));assert.deepEqual(db.get().heroes,['ai'])
 db.close()
})
test('queue deduplicates and filters noncatalog, archived, blank and child rows',()=>{
 const rows=[{id:'mail'},{id:'busy'},{id:'bad'},{id:'ask'},{id:'archived'},{id:'blank',blank:true},{id:'sub',origin:'subagent'}]
 const list={ids:[...rows.map(x=>x.id),'ask'],byId:Object.fromEntries(rows.map(x=>[x.id,x]))}
 const ws={items:[{workspaceId:'w',sessionIds:['ask'],title:'Example'}],archivedSessionIds:['archived']}
 const map=new Map(rows.map(r=>[r.id,{completionUnread:true}]))
 map.set('ask',{pendingInteraction:{},running:true})
 map.set('bad',{completionFailed:true,completionUnread:true})
 map.set('busy',{running:true})
 map.set('foreign',{running:true})
 const starts=new Map(),first=rowsFor(list,ws,map,starts,base)
 assert.deepEqual(first.map(x=>x.id),['ask','bad','busy','mail'])
 assert.equal(first[0].label,'Example')
 const later=rowsFor(list,ws,map,starts,base+601000)
 assert.equal(later[2].start,base);assert.equal(transitions(first,later).length,0)
 map.set('busy',{completionUnread:true})
 assert.equal(transitions(first,rowsFor(list,ws,map,starts))[0].id,'busy')
 assert.equal(starts.has('busy'),false)
})
test('insert uses captured revision and appends at selection end, no whole-draft replacement',()=>{
 const calls=[],action={insertText:(t,s)=>{calls.push([t,s]);return s.draftRev===5}}
 assert.equal(insertTemplate(action,{start:2,end:4,draftRev:5},'x'),true)
 assert.deepEqual(calls[0],['x',{start:4,end:4,draftRev:5}])
 assert.equal(insertTemplate(action,{start:0,end:1,draftRev:6},'x'),false)
 assert.equal(insertTemplate(action,null,'x'),false)
 assert.doesNotMatch(read('src/lazy/prompts.js'),/\.submit\(|\.setDraft\(/)
})
test('JSON is a closed, plain appearance format and rejects active content',()=>{
 const v=lookOf(defaults)
 assert.deepEqual(parseLook(JSON.parse(JSON.stringify(v))),v)
 for(const bad of [{css:'body{}'},{url:'https://invalid'},{character:'<script>'},{customColor:'red;background:url(x)'},{icons:1},{style:null},{clock:true},{style:['pixel']}]){
   assert.throws(()=>parseLook({...v,...bad}))
 }
 assert.throws(()=>parseLook(JSON.parse('{"__proto__":{}}')))
 assert.throws(()=>Config({customColor:'url(test)'}))
})
test('all presets and extreme custom colors meet 4.5:1 on paper, cards and code',()=>{
 const {tokens,contrastPair}=vm.runInNewContext(read('src/palette.js')+';({tokens,contrastPair})')
 for(const ch of cast)for(const style of styles)for(const reading of [true,false])
 for(const accent of [...choices.accent,'#ffffff','#000000','#ffff00','#888888']){
  const p=tokens(style,ch,{reading,accent:accent.startsWith('#')?'custom':accent,customColor:accent.startsWith('#')?accent:'#ff00dd'})
  for(const mode of ['light','dark']){
    const get=k=>p['--pb-'+k][mode]
    for(const fg of ['ink','blue','caption','muted','purple','green'])for(const bg of ['paper','card','code','panel','side'])
      assert.ok(contrastPair(get(fg),get(bg))>=4.5,[ch,style,accent,fg,bg,mode].join('/'))
    assert.ok(contrastPair(get('action'),'#ffffff')>=4.5)
  }
 }
})
test('daily conversations, medals, stickers and chunks are complete',()=>{
 const lines=Object.values(scriptsByMood).flat(2)
 assert.ok(new Set(lines).size>=120)
 assert.equal(talkMood(new Date(base),[{type:'ask'}],null),'attention')
 assert.equal(medalList.length,24)
 const s=blankLocal()
 solo.forEach((ch,i)=>observeLook(s,ch,styles[i%2],base))
 assert.ok(s.badges.four&&s.badges.two)
 assert.equal(cast.reduce((n,k)=>n+collection(k).length,0)*2,290)
 for(const name of ['room','studio','card','prompts','album','birds']){
  let module
  vm.runInNewContext(read('client.'+name+'.js'),{window:{__ModuleLoader__:{load:m=>module=m}}})
  assert.equal(module.chunk,'client.'+name+'.js')
  assert.equal(typeof module.factory().create,'function')
 }
 assert.doesNotMatch(read('src/lazy/card.js'),/sessionId|workspaces|displayTitle|cwd|promptText/)
})


import {dutyRuntime,signal} from '../src/duty/runtime.js'
test('multiple sessions coalesce into one notice and do not replay on repeated snapshots',async()=>{
 const db=localStore({})
 await db.ready
 const src=v=>{const s=signal(v);return {...s,getSnapshot:s.get}}
 const list=src({phase:'ready',ids:['a','b'],byId:{a:{title:'ephemeral'},b:{title:'temp'}}})
 const ws=src({phase:'ready',items:[]})
 const status=src(new Map())
 const opened=[]
 const ctx={sessions:{list},workspaces:{list:ws},uiSession:{sessionStatus:status},uiWorkspace:{openSession:id=>opened.push(id)}}
 const env={addEventListener(){},removeEventListener(){}}
 env.document=env
 const r=dutyRuntime(ctx,db,()=>defaults,env)
 const stop=r.start()
 try{
  const events=[]
  r.notice.subscribe(()=>events.push(r.notice.get()))
  const both=new Map([['a',{completionFailed:true,completionUnread:true}],['b',{pendingInteraction:{id:1}}]])
  status.set(both);status.set(both)
  await new Promise(done=>setTimeout(done,540))
  assert.deepEqual(events,[{kind:'ask',msg:'2 个会话有更新'}])
  assert.deepEqual(opened,[])
  assert.equal(r.open('other'),false)
  assert.ok(r.open('b'));assert.ok(r.open('a'))
  assert.deepEqual(opened,['b','a'])
  status.set(new Map([['b',{}]]))
  await db.update(()=>false)
  assert.ok(db.get().badges.return&&db.get().badges.answer)
  assert.doesNotMatch(JSON.stringify(db.get()),/ephemeral/)
  stop()
  status.set(both)
  assert.deepEqual(r.queue.get(),[])
 }finally{stop();db.close()}
})
test('new portraits and group photos have distinct local assets in both styles',async()=>{
 const files=new Set()
 for(const actor of cast)for(const style of styles)for(const name of collection(actor)){
   const file=readFileSync('assets/'+(actor==='phoebe'?'':actor+'/')+style+'/'+name+'.webp')
   files.add(file.toString('base64'))
   assert.equal(file.subarray(8,12).toString(),'WEBP')
 }
 assert.equal(files.size,290)
})
