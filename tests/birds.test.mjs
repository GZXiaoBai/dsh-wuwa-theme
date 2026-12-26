import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
import {indexedDB,IDBKeyRange,IDBObjectStore} from 'fake-indexeddb'
import {defaults,solo,styles,lookOf,parseLook,legacyLook,castName} from '../catalog.js'
import {localStore} from '../src/duty/storage.js'
import {blankLocal,clockAction,clearLocal,dayKey,assignment,observeLook,medalList} from '../src/duty/model.js'
import {dutyRuntime,signal} from '../src/duty/runtime.js'

const date=new Date(2026,11,25,10,0).getTime()
const env={indexedDB,IDBKeyRange}
const testRound={work:5,rest:1,hero:'xixi',style:'pixel',journal:true}
const file=name=>readFileSync(new URL('../src/lazy/'+name+'.js',import.meta.url),'utf8')
const boot=async(t,name,backend=env)=>{
  const store=localStore(backend,name)
  await store.ready
  t.after(()=>store.close())
  return store
}
const tick=(db,op,now,arg={},collect=true)=>db.update((s,write)=>clockAction(s,op,now,arg,collect,write))
async function complete(db,ts,round=testRound,collect=true){
  assert.equal(await tick(db,'start',ts,round,collect),'started')
  assert.equal(await tick(db,'settle',ts+round.work*60000,{},collect),'completed')
}

test('three full rounds produce three photographs and a single unchanged bookmark',async t=>{
  const db=await boot(t,'v4-rounds')
  await complete(db,date)
  assert.equal(await db.writeBookmark('从这里继续',0,true),true)
  await complete(db,date+360000)
  await complete(db,date+720000)
  const state=db.get()
  assert.equal(state.stats.rounds,3)
  assert.equal(state.book.total,3)
  assert.equal(state.book.counts.reduce((a,b)=>a+b),3)
  assert.ok(state.badges.firstBird&&state.badges.bookmark)
  assert.deepEqual(await db.readBookmark(),{text:'从这里继续',rev:1})
  const photos=await db.listPhotos()
  assert.deepEqual(photos.map(p=>p.id),[date+720000,date+360000,date])
  assert.equal(new Set(photos.map(v=>v.subject)).size,3)
  assert.ok(photos.every(p=>p.hero==='xixi'&&p.style==='pixel'&&p.work===5))
  assert.doesNotMatch(JSON.stringify([photos,state]),/从这里继续/)
})

test('two real runtime timers settle in one transaction across windows and midnight',async t=>{
  const ts=new Date(2026,11,19,23,58).getTime()
  const db1=await boot(t,'v4-cross-window'),db2=await boot(t,'v4-cross-window')
  const mock={sessions:{},workspaces:{},uiSession:{}}
  const runtime=[db1,db2].map(db=>dutyRuntime(mock,db,()=>({...defaults,clock:false}),{}))
  await tick(db1,'start',ts,testRound)
  const results=await Promise.all(runtime.map(r=>r.timer('settle')))
  assert.deepEqual(results.sort(),['completed',false])
  db1.close();db2.close()
  const db3=await boot(t,'v4-cross-window')
  assert.equal(db3.get().book.total,1)
  assert.equal(db3.get().stats.minutes,5)
  const [photo]=await db3.listPhotos()
  assert.equal(photo.day,dayKey(ts+300000))
  assert.equal(photo.id,ts)
  assert.equal(photo.style,'pixel')
  assert.equal(await tick(db3,'settle',date),false)
  assert.equal((await db3.listPhotos()).length,1)
})

test('paused, cancelled, resting and journal-disabled clocks never add photos',async t=>{
  const db=await boot(t,'v4-skips')
  await tick(db,'start',date,testRound)
  await tick(db,'pause',date+1,{id:date})
  assert.equal(await tick(db,'settle',date+310000),false)
  await tick(db,'stop',date+310000,{id:date})
  await complete(db,date+600000,{...testRound,journal:false})
  const id=db.get().card.id
  await tick(db,'rest',date+950000,{id})
  await tick(db,'settle',date+1100000)
  assert.equal(db.get().book.total,0)
  assert.equal(db.get().stats.rounds,1)
  await tick(db,'start',date+1200000,testRound)
  await tick(db,'settle',date+1600000,{journal:false})
  assert.equal(db.get().book.total,0)
  await complete(db,date+1800000,{...testRound,hero:'nuo'},false)
  assert.equal(db.get().book.total,1)
  assert.equal(db.get().badges.firstBird,undefined)
})

test('shuffle never repeats a subject within a series, even across refresh and page boundaries',async t=>{
  const name='v4-shuffle'
  let db=await boot(t,name)
  for(let round=0;round<24;round++){
    await complete(db,date+round*360000,{...testRound,hero:solo[round%solo.length]})
    if(round===8){db.close();db=await boot(t,name)}
  }
  const all=await db.listPhotos(0,24)
  assert.equal(all.length,24)
  assert.equal(new Set(all.slice(0,12).map(p=>p.subject)).size,12)
  assert.equal(new Set(all.slice(-12).map(p=>p.subject)).size,12)
  assert.notEqual(all[11].subject,all[12].subject)
  assert.ok(db.get().badges.birdSet)
  assert.deepEqual(db.get().book.counts,Array(12).fill(2))
  assert.deepEqual(await db.listPhotos(2,6),all.slice(12,18))
  assert.deepEqual(await db.listPhotos(4),[])
  assert.equal(await db.removePhoto(all[0].serial),true)
  assert.equal(await db.removePhoto(all[0].serial),false)
  assert.equal(db.get().book.total,23)
  assert.equal(db.get().book.counts[all[0].subject],1)
  assert.equal(await db.clearPhotos(db.get().book.rev-1),false)
  assert.equal(await db.clearPhotos(db.get().book.rev),true)
  assert.deepEqual(await db.listPhotos(),[])
  await complete(db,date+24*360000)
  assert.equal(await db.removePhoto(all[0].serial),false)
  assert.equal(db.get().book.total,1)
})

test('stale editors cannot revive a cleared private note or overwrite a newer edit',async t=>{
  const name='v4-privacy'
  const a=await boot(t,name),b=await boot(t,name)
  const original=await a.readBookmark()
  assert.equal(await b.writeBookmark('private',0),true)
  assert.equal(await a.writeBookmark('stale',original.rev),false)
  const opened=await a.readBookmark()
  assert.equal(await b.writeBookmark('',opened.rev),true)
  assert.equal(await a.writeBookmark('private',opened.rev),false)
  assert.deepEqual(await a.readBookmark(),{rev:2,text:''})
  assert.equal(a.get().hasBookmark,false)
  await assert.rejects(()=>a.writeBookmark('x'.repeat(281),2),/280/)
  assert.equal(await a.writeBookmark('new',2),true)
  assert.equal(a.get().hasBookmark,true)
  assert.doesNotMatch(JSON.stringify(a.get()),/private|stale|new/)
})

test('focus cleanup, album removal, bookmark deletion and achievements are separate',async t=>{
  for(const [name,backend] of [['db',env],['cursor',{indexedDB}],['temporary',{}]]){
    const a=await boot(t,'v4-'+name,backend)
    assert.equal(!!a.get().temporary,name==='temporary')
    await complete(a,date)
    await a.writeBookmark('下一步',0,true)
    await a.update(s=>clearLocal(s,'focus'))
    assert.equal(a.get().stats.rounds,0)
    assert.equal(a.get().book.total,1)
    assert.equal((await a.readBookmark()).text,'下一步')
    await a.clearPhotos(a.get().book.rev)
    assert.equal((await a.listPhotos()).length,0)
    assert.equal((await a.readBookmark()).text,'下一步')
    assert.ok(a.get().badges.firstBird)
    await complete(a,date+500000)
    await a.writeBookmark('',1)
    assert.equal(a.get().hasBookmark,false)
    assert.equal((await a.listPhotos()).length,1)
    await a.update(s=>clearLocal(s,'badges'))
    assert.deepEqual(a.get().badges,{})
  }
})

test('photo write failure aborts the statistics and card too, with a single settlement on retry',async t=>{
  const db=await boot(t,'v4-atomic')
  await db.writeBookmark('KEEP',0)
  await tick(db,'start',date,testRound)
  const add=IDBObjectStore.prototype.add
  try{
    IDBObjectStore.prototype.add=function(){throw new DOMException('full','QuotaExceededError')}
    await assert.rejects(()=>tick(db,'settle',date+301000),{name:'QuotaExceededError'})
  }finally{IDBObjectStore.prototype.add=add}
  await db.refresh()
  assert.equal(db.get().temporary,undefined)
  assert.equal(db.get().stats.rounds,0)
  assert.equal(db.get().clock.id,date)
  assert.equal(db.get().card,null)
  assert.equal((await db.listPhotos()).length,0)
  assert.equal((await db.readBookmark()).text,'KEEP')
  assert.equal(await tick(db,'settle',date+350000),'completed')
  assert.equal(db.get().book.total,1)
  assert.equal((await db.listPhotos()).length,1)
})

function oldWriter(name,step){
 return new Promise((resolve,reject)=>{
   const open=indexedDB.open(name,1)
   open.onupgradeneeded=()=>open.result.createObjectStore('local')
   open.onerror=()=>reject(open.error)
   open.onsuccess=()=>{
     const db=open.result,tx=db.transaction('local','readwrite'),table=tx.objectStore('local')
     const get=table.get('state')
     get.onsuccess=()=>table.put(step(get.result),'state')
     tx.oncomplete=()=>{db.close();resolve()}
     tx.onabort=()=>reject(tx.error)
   }
 })
}

test('v3 → v4 → writable v3 → v4 preserves all eight looks, new characters and journal',async t=>{
 const name='v4-legacy'
 await oldWriter(name,()=>{
   const s=blankLocal()
   delete s.book;delete s.hasBookmark;delete s.bookmarkRev
   s.looks=[{id:'original',name:'原搭配',look:legacyLook({...defaults,character:'yaya'})}]
   s.stats.rounds=5
   s.heroes=['ai'];s.favorites=['ai/book'];s.badges.four=123
   return s
 })
 const a=await boot(t,name)
 assert.equal(a.get().stats.rounds,5)
 assert.equal(a.get().book.total,0)
 await a.update(s=>{
  for(let i=1;i<=7;i++)s.looks.push({id:String(i),name:'搭配'+i,look:lookOf({...defaults,character:i%2?'xixi':'quintet',quintetPortrait:'review'})})
  s.heroes.push('xixi');s.favorites.push('quintet/review');s.badges.fiveCast=111
 })
 await complete(a,date)
 await a.writeBookmark('private-XYZ',0,true)
 a.close()
 await oldWriter(name,s=>{
   assert.deepEqual(s.heroes,['ai'])
   assert.deepEqual(s.favorites,['ai/book'])
   assert.equal(s.card,null)
   assert.doesNotMatch(JSON.stringify(s),/private-XYZ|xixi|quintet|bookmark|fiveCast/)
   assert.equal(s.looks[0].look.character,'yaya')
   s.looks[2].name='旧版改名'
   s.badges.entry=1234
   s.heroes.push('nuo')
   s.rev++
   return s
 })
 const b=await boot(t,name)
 assert.equal(b.get().looks.length,8)
 assert.equal(b.get().looks[2].name,'旧版改名')
 assert.equal(parseLook(b.get().looks[2].look).character,'quintet')
 assert.equal(b.get().card.hero,'xixi')
 assert.equal(b.get().badges.four,123)
 assert.equal(b.get().badges.fiveCast,111)
 assert.equal((await b.readBookmark()).text,'private-XYZ')
 assert.equal((await b.listPhotos()).length,1)
 assert.equal(b.get().badges.entry,1234)
 assert.deepEqual(b.get().heroes,['ai','nuo','xixi'])
 assert.deepEqual(b.get().favorites,['ai/book','quintet/review'])
})

test('clearing focus on v3 must not resurrect a hidden Xixi card on v4',async t=>{
 const name='v4-legacy-clear-focus'
 const a=await boot(t,name)
 await complete(a,date)
 await a.writeBookmark('keep',0)
 assert.equal(a.get().card.hero,'xixi')
 a.close()
 await oldWriter(name,s=>{
   assert.equal(s.card,null)
   // Reproduce v3's focus clear, which knows only the original four fields.
   Object.assign(s,{card:null,clock:null,days:{},stats:{minutes:0,rounds:0,days:0}})
   s.rev++
   return s
 })
 const b=await boot(t,name)
 assert.equal(b.get().stats.rounds,0)
 assert.equal(b.get().card,null)
 assert.equal(await tick(b,'rest',date+420000,{id:date}),false)
 assert.equal((await b.listPhotos()).length,1)
 assert.equal((await b.readBookmark()).text,'keep')
})

test('five roles rotate and the old four-member badge can still be earned first',()=>{
 const s={...blankLocal(),loaded:true}
 for(const hero of ['phoebe','nuo','ai','yaya'])observeLook(s,hero,'sticker',date)
 assert.ok(s.badges.four)
 assert.equal(s.badges.fiveCast,undefined)
 observeLook(s,'xixi','pixel',date)
 assert.ok(s.badges.fiveCast)
 assert.equal(new Set(medalList.map(b=>b[0])).size,24)
 const roster=Array.from({length:5},(_,i)=>assignment({...defaults,rotation:'daily'},s,date+i*86400000))
 assert.deepEqual(roster.slice().sort(),solo.slice().sort())
})

test('printed face draws only bundled art and public fields in both styles',()=>{
 const draw=vm.runInNewContext(file('birds')+';drawFront',{castName})
 for(const style of styles){
   const words=[],sizes=[]
   const brush={fillRect(){},drawImage(img,x,y,w,h){sizes.push([w,h])},fillText:word=>words.push(word)}
   draw({getContext:()=>brush},{naturalWidth:144,naturalHeight:96},{subject:9,hero:'xixi',day:'2026-12-25',work:25,
     text:'secret',bookmark:'secret',sessionId:'secret',title:'secret',path:'secret'},style)
   assert.match(words.join(' '),/2026.12.25/)
   assert.match(words.join(' '),/西西.*25/)
   assert.doesNotMatch(words.join(' '),/secret/)
   assert.equal(brush.imageSmoothingEnabled,style!=='pixel')
   assert.deepEqual(sizes[0],style==='pixel'?[1008,672]:[1080,720])
 }
 assert.doesNotMatch(file('birds'),/fetch\(|\.submit\(|\.setDraft\(|\.innerHTML/)
})

test('v3 prompt rendering sees only known avatars, v4 restores original authors and new built-in stars',async t=>{
 const name='v4-prompt-compatibility'
 const a=await boot(t,name)
 await a.update(s=>{
   s.templates=[
     {id:'stock7',hero:'xixi',title:'跨角色改写',body:'old slot'},
     {id:'stock18',hero:'xixi',title:'整理线索',body:'private new slot'},
     {id:'custom',hero:'xixi',title:'自建',body:'first'},
   ]
   s.stars=['stock1','stock7','stock16','stock18','custom']
 })
 a.close()
 await oldWriter(name,s=>{
   assert.deepEqual(s.stars,['stock1','stock7','custom'])
   assert.deepEqual(s.templates.map(i=>i.hero),['nuo','phoebe'])
   assert.doesNotMatch(JSON.stringify(s),/private new slot|xixi|stock1[6-9]/)
   s.templates[1].body='updated'
   s.stars=s.stars.filter(id=>id!=='stock1')
   s.stars.push('stock12')
   s.rev++
   return s
 })
 const b=await boot(t,name)
 const byId=new Map(b.get().templates.map(item=>[item.id,item]))
 assert.equal(byId.get('custom').body,'updated')
 assert.equal(byId.get('stock18').body,'private new slot')
 assert.ok(b.get().templates.every(item=>item.hero==='xixi'))
 assert.deepEqual(b.get().stars,['stock7','custom','stock12','stock16','stock18'])
 await b.update(s=>clearLocal(s,'templates'))
 b.close()
 const c=await boot(t,name)
 assert.deepEqual(c.get().templates,[])
 assert.deepEqual(c.get().stars,[])
})

test('turning the journal on mid-round does not announce a photograph that was never taken',async t=>{
 const db=await boot(t,'v4-toggle-in-flight')
 const src=data=>{const s=signal(data);return {...s,getSnapshot:s.get}}
 const ctx={sessions:{list:src({ids:[],byId:{}})},workspaces:{list:src({items:[]})},uiSession:{sessionStatus:src(new Map())}}
 const browser={addEventListener(){},removeEventListener(){}}
 browser.document=browser
 const runtime=dutyRuntime(ctx,db,()=>({...defaults,journal:true}),browser)
 const stop=runtime.start()
 try{
   await tick(db,'start',Date.now()-360000,{...testRound,journal:false})
   await runtime.timer('settle')
   assert.equal(db.get().book.total,0)
   assert.equal(runtime.notice.get().msg,'专注完成，查看纪念卡')
   await tick(db,'start',Date.now()-340000,testRound)
   await runtime.timer('settle')
   assert.equal(db.get().book.total,1)
   assert.equal(runtime.notice.get().msg,'专注完成，西西收好相片了')
 }finally{stop()}
})
