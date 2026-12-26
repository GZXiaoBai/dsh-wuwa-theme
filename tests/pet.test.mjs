import {test} from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {cast,styles,solo,collection,defaults,lookOf} from '../catalog.js'
import {blankLocal,projectLocal,restoreLocal,clearLocal} from '../src/duty/model.js'
const read=file=>readFileSync(file,'utf8')
const {safePlace,drop,voice,treats}=vm.runInNewContext(read('src/lazy/pet.js')+';({safePlace,drop,voice,treats})')
const adapter=read('src/duty/entry.js')
const start=adapter.indexOf('function petAppearance'),end=adapter.indexOf('const nativePet=',start)
let payload
const {petAppearance,exportPet}=vm.runInNewContext(adapter.slice(start,end)+';({petAppearance,exportPet})',{
  solo,styles,Blob,document:{createElement:()=>({click(){}})},URL:{createObjectURL:x=>{payload=x}},setTimeout(){}
})
test('keep companion clear of small, large and dynamically expanding editors after every drop',()=>{
 for(const [w,h] of [[390,600],[390,844],[768,670],[1024,768],[1920,1080],[1280,550],[1280,820]])
  for(const d of [50,66,100,144])for(const height of [100,255])
   for(const x of [0,.5,.98,1])for(const y of [0,.55,.88,1]){
    const r={left:Math.max(16,(w-720)/2),right:w-16,top:h-height-25,bottom:h-25}
    const a=safePlace(w,h,d,x,y,[r])
    assert.ok(!a.hidden&&a.left>=12&&a.top>=38&&a.left+a.d<=w-12&&a.top+a.d<=h-17)
    assert.ok(a.left+a.d<=r.left||a.left>=r.right||a.top+a.d<=r.top||a.top>=r.bottom)
    const target=drop(a.left,a.top,a,false)
    assert.ok(target.x>=0&&target.y>=0&&target.x<=1&&target.y<=1)
   }
 assert.ok(safePlace(320,240,140,.5,.5,[{left:0,right:320,top:0,bottom:240}]).hidden)
})
test('snap uses viewport coordinates, free move and keyboard nudge can override it',()=>{
 const a=safePlace(900,600,100,.5,.4,[])
 assert.equal(drop(-100,456,a).x,0)
 assert.equal(drop(780,460,a).x,1)
 assert.equal(drop(20,460,a).x,0)
 assert.ok(drop(20,460,a,false).x>0)
})
test('all five heroes have pet responses and an available treat pose',()=>{
 for(const hero of solo){
  assert.equal(voice[hero].length,6)
  assert.ok(collection(hero).includes(treats[hero]))
 }
 assert.equal(new Set(Object.values(voice).flat()).size,30)
})
test('native pet transfer is a three-field allowlist, with safe team and auto defaults',async()=>{
 const s={...blankLocal(),hasBookmark:true,pet:{x:.73,y:.25,care:{nuo:118}},templates:[{body:'mock-private-test'}]}
 for(const character of cast)for(const style of styles){
  const p={character,style}
  assert.equal(petAppearance(p,s).character,solo.includes(character)?character:'xixi')
  exportPet(p,s)
  assert.deepEqual(JSON.parse(await payload.text()),{character:solo.includes(character)?character:'xixi',style,size:'normal'})
 }
 s.pet={...s.pet,character:'ai',style:'pixel',size:'large'}
 exportPet(defaults,s)
 assert.deepEqual(JSON.parse(await payload.text()),{character:'ai',style:'pixel',size:'large'})
 assert.equal(Object.hasOwn(lookOf(defaults),'pet'),false)
 assert.equal(defaults.pet,false)
})
test('v4 pet care is separate from v3 setup and the focus, photo and bookmark collections',()=>{
 const s=blankLocal()
 s.pet={character:'xixi',x:.42,y:.18,day:'2026-12-26',care:{xixi:4}}
 clearLocal(s,'focus')
 const [v3,extra]=projectLocal(s)
 assert.ok(!Object.hasOwn(v3,'pet'))
 assert.deepEqual(restoreLocal(v3,extra).pet,s.pet)
 delete extra.pet
 assert.deepEqual(restoreLocal(v3,extra).pet,{})
})
test('pet is an on-demand chunk with no input surveillance or external requests',()=>{
 const main=read('client.js'),chunk=read('client.pet.js')
 assert.match(main,/require\.async\('\.\/client\.pet\.js'\)/)
 assert.doesNotMatch(chunk,/\bfetch\(|XMLHttpRequest|new WebSocket|https?:|setInterval\(|clipboard|\.setDraft\(/)
 assert.doesNotMatch(chunk,/(window|document)\.addEventListener\(['"](?:keypress|keydown|keyup|mousemove|pointermove)/)
 assert.doesNotMatch(main,/function safePlace\(/)
})
