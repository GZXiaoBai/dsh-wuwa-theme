import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
import vm from 'node:vm'
import sharp from 'sharp'
import {names,cast,styles,faces,groups,isTeam,selected,defaults,owner,period,idlePose,portraitField} from '../catalog.js'
import {createHash} from 'node:crypto'
import {readdirSync} from 'node:fs'
import {Config} from '../index.js'

const {tokens,reaction}=vm.runInNewContext(read('src/palette.js','utf8')+';({tokens,reaction})')
function browser(load,document){
 const source={getSnapshot:()=>({ids:[],byId:{},phase:'ready',items:[],archivedSessionIds:[]}),subscribe:()=>()=>{}}
 const services={sessions:{list:source},workspaces:{list:source},uiSession:{sessionStatus:source}}
 const env={document:{...document,addEventListener(){},removeEventListener(){}},addEventListener(){},removeEventListener(){},__ModuleLoader__:{load}}
 return {services,globals:{window:env,document,clearTimeout,setTimeout:()=>0,structuredClone}}
}
const pkg=JSON.parse(read('package.json','utf8'))
test('configuration has versioned host entry and default settings',()=>{
  assert.equal(pkg.engines.dsh,'^0.3.0-rc.3 || ^0.4.0-rc.1')
  assert.ok(read('cordis.patch.yml','utf8').includes(pkg.name))
  assert.deepEqual(Object.keys(Config.dict).sort(),Object.keys(defaults).sort())
})
test('work, errors and manual unread are distinct',()=>{
  assert.equal(reaction(undefined),'nap')
  assert.equal(reaction({completionUnread:true}),'mail')
  assert.equal(reaction({completionUnread:true,completionFailed:true}),'oops')
  assert.equal(reaction({completionFailed:true,running:true}),'typing')
  assert.equal(reaction({running:true,pendingInteraction:{}}),'ask')
})
function luma(hex){
 const [r,g,b]=hex.match(/../g).length===3?hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4):[]
 return .2126*r+.7152*g+.0722*b
}
function contrast(a,b){const x=luma(a),y=luma(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
for(const ch of cast)for(const style of styles){
  const label=ch+' '+style
  const palette=tokens(style,ch)
  test(label+' covers both modes and keeps contrast',()=>{
    assert.ok(Object.keys(palette).length>100)
    for(const mode of ['light','dark']){
      for(const [key,pair] of Object.entries(palette))assert.ok(pair[mode],key)
      const get=k=>palette['--pb-'+k][mode]
      for(const fg of ['ink','muted','blue'])for(const bg of ['paper','side','card','panel']){
        assert.ok(contrast(get(fg),get(bg))>=4.5,[mode,fg,bg].join(' '))
      }
      assert.ok(contrast(get('action'),'#ffffff')>=4.5)
    }
  })
  test(label+' has all unique transparent assets and real previews',async()=>{
    const dir='assets/'+(ch==='phoebe'?'':ch+'/')+style+'/'
    const assets=new Set()
    for(const key of (isTeam(ch)?groups:faces)){
      const data=read(dir+key+'.webp')
      const {width,height,hasAlpha}=await sharp(data).metadata()
      if(!isTeam(ch))assert.equal(width,height);else assert.ok(width>height)
      if(!isTeam(ch)&&style==='pixel')assert.equal(width,ch==='xixi'?64:key==='hello'?96:48)
      assert.ok(hasAlpha)
      assets.add(data.toString('base64'))
    }
    assert.equal(assets.size,isTeam(ch)?4:17)
    for(const key of ['light','dark'])assert.equal((await sharp(dir+'preview-'+key+'.webp').metadata()).width,530)
  })
}
test('bundle uses a single reversible layer and all scoped slots',()=>{
  let mod,prefs,listener,sheet=false,layer
  const disposers=[],slots=new Map()
  const body={style:{setProperty(){},removeProperty(){}},dataset:{},toggleAttribute(){},removeAttribute(name){delete this.dataset[name==='data-phoebe'?'phoebe':'pbDetail']}}
  const document={body,head:{append(s){assert.ok(s.textContent.includes('--pb-peek-img'));sheet=true}},createElement(){return {dataset:{},remove(){sheet=false}}}}
  const {services,globals}=browser(x=>mod=x,document);vm.runInNewContext(read('client.js','utf8'),globals)
  assert.equal(mod.id,pkg.name)
  const ctx={...services,
    configForms:{get(id){assert.equal(id,'phoebe-theme');return {getSnapshot:()=>({value:prefs}),subscribe(fn){listener??=fn;return ()=>{if(listener===fn)listener=null}}}}},
    locale:{register(){return ()=>{}},bind(){return k=>k},subscribe(){return ()=>{}}},
    slots:{inject(name,fn){disposers.push(fn())},register(o,c){slots.set(o.name,c);return ()=>slots.delete(o.name)}},
    theme:{overrideTokens(name,data){assert.equal(name,pkg.name);layer=data;return ()=>{if(layer===data)layer=undefined}}},
    effect(fn){disposers.push(fn())},
  }
  const p=mod.factory(Object.assign(()=>({}),{asset:x=>x}))
  for(let i=0;i<2;i++){
    prefs=undefined
    p.apply(ctx)
    assert.equal(slots.size,11)
    assert.equal(body.dataset.phoebe,'sticker')
    assert.equal(typeof slots.get('conversation.hero.frame'),'function')
    assert.ok(slots.has('plugins.bundle.config'))
    assert.equal(layer['--pb-paper'].dark,'#141D30')
    for(const style of ['pixel','sticker','pixel']){
      prefs={style,density:'quiet',scenery:false,reactions:true}
      listener()
      assert.equal(body.dataset.phoebe,style)
      assert.equal('--dsw-radius-xs' in layer,style==='pixel')
    }
    while(disposers.length)disposers.pop()()
    assert.equal(layer,undefined)
    assert.equal(sheet,false)
    assert.equal(listener,null)
    assert.equal(slots.size,0)
    assert.equal(body.dataset.phoebe,undefined)
  }
})

test('every gallery option is accepted by the host and legacy preferences get the standard portrait',()=>{
  const old={style:'pixel',density:'normal',reactions:false,scenery:true}
  assert.equal(Config({...old}).portrait.get(),'hello')
  for(const name of ['hello',...names])assert.equal(Config({...old,portrait:name}).portrait.get(),name)
  assert.throws(()=>Config({...old,portrait:'missing'}))
})
test('two styles ship different revisioned ornaments with no external image requests',()=>{
  const bundle=read('client.js','utf8')
  for(const name of ['disk','flask','heart','letter','ribbon','keys','star','gem','hour'])
    assert.ok(bundle.includes('--pb-art-'+name+':url('),name)
  assert.doesNotMatch(bundle,/https?:\/\//)
})

test('legacy host config, independent choices and invalid values',()=>{
  const prev={portrait:'tea',density:'quiet',style:'pixel',reactions:false,scenery:false}
  const parsed=Config({...prev})
  for(const [k,v] of Object.entries({...defaults,...prev}))assert.equal(parsed[k].get(),v)
  const settings={...prev,nuoPortrait:'debug',aiPortrait:'mail',yayaPortrait:'gasp',groupPortrait:'focus',quartetPortrait:'break'}
  assert.deepEqual(cast.map(ch=>selected(settings,ch)),['tea','debug','mail','gasp','hello','focus','break','daily'])
  for(const ch of cast){
    const values=isTeam(ch)?groups:faces,field=portraitField[ch]
    for(const value of values)assert.equal(Config({character:ch,[field]:value})[field].get(),value)
    assert.equal(selected({[field]:'missing'},ch),values[0])
    assert.throws(()=>Config({[field]:'missing'}))
  }
})
test('status routing and local day boundaries',()=>{
  for(const ch of cast){
    for(const face of faces)assert.ok(!isTeam(owner(ch,face)))
    if(!isTeam(ch))assert.equal(owner(ch,'oops'),ch)
    else{
      for(const name of ['typing','coder'])assert.equal(owner(ch,name),'phoebe')
      for(const name of ['debug','oops'])assert.equal(owner(ch,name),'nuo')
      for(const name of ['mail','ask'])assert.equal(owner(ch,name),'ai')
    }
  }
  assert.equal(owner('quartet','book'),'yaya')
  assert.deepEqual([0,5,6,11,12,17,18,22,23].map(period),['late','late','morning','morning','noon','noon','evening','evening','late'])
  assert.equal(new Set([0,1,2].map(h=>idlePose(h)[0])).size,3)
})
test('content-addressed assets are complete and entry stays under 200kB',()=>{
  const entry=read('client.js','utf8')
  assert.ok(Buffer.byteLength(entry)<200000)
  assert.equal(pkg.exports['./assets/*'],'./lib/assets/*')
  assert.equal(pkg.version,'4.1.1')
  assert.ok(pkg.files.includes('lib/assets'))
  assert.doesNotMatch(entry,/data:image\//)
  const files=readdirSync('lib/assets')
  const paths=[...entry.matchAll(/([a-z0-9-]+-[a-f0-9]{12}\.(?:webp|svg))/g)].map(m=>m[1])
  assert.deepEqual(new Set(paths),new Set(files))
  for(const path of files){
    const bytes=read('lib/assets/'+path)
    assert.ok(path.includes(createHash('sha1').update(bytes).digest('hex').slice(0,12)))
  }
})


function fixture(set,stateValue={value:defaults,status:'ready',writable:true}){
  let plugin
  const slots={},state=[],styles=[]
  const root={style:{setProperty(){},removeProperty(){}},dataset:{},toggleAttribute(){}}
  const document={body:root,head:{append:node=>styles.push(node)},createElement(){return {dataset:{}}}}
  const {services,globals}=browser(x=>plugin=x,document);vm.runInNewContext(read('client.js','utf8'),globals)
  const React={
    createElement:(type,props,...children)=>({type,props,children}),
    useSyncExternalStore:(_,snapshot)=>snapshot(),
    useEffect:()=>{},useReducer:(reducer,initial)=>[initial,()=>{}],
    useState:value=>[value,x=>state.push(x)],useRef:current=>({current}),
  }
  const mod=plugin.factory(Object.assign(()=>React,{asset:path=>path}))
  mod.apply({...services,
    configForms:{get:()=>({set,subscribe:()=>()=>{},getSnapshot:()=>stateValue})},
    theme:{overrideTokens:()=>()=>{}},locale:{register(){},bind:()=>x=>x,subscribe(){}},
    slots:{inject(name,fn){fn()},register(o,c){slots[o.name]=c}},
    effect(fn){fn()}
  })
  return {slots,root,state,styles}
}
test('a refused write or transport failure keeps accepted settings and reports failure',async()=>{
  for(const write of [async()=>false, async()=>{throw Error('offline')}]){
    const {slots,root,state}=fixture(write)
    const view=slots['plugins.bundle.config']({t:s=>s,useTheme:()=>false})
    const choices=view.children.find(el=>el?.props?.className==='pb-cast')
    await choices.children[3].props.onClick()
    assert.equal(state.at(-1),'failed')
    assert.equal(root.dataset.pbCast,'phoebe')
  }
})
test('missing portrait falls back once to the selected character with no request loop',()=>{
  const {slots}=fixture()
  const art=slots['sidebar.session.action']({wide:true}).children[1]
  const {src,onError}=art.children[0].props
  const img={src,getAttribute(){return this.src},setAttribute(_,v){this.src=v}}
  onError({currentTarget:img})
  assert.match(img.src,/phoebe-sticker-hello/)
  onError({currentTarget:img})
  assert.equal(img.hidden,true)
})

test('rapid picks collapse to the latest pending choice across both editors',async()=>{
  let release
  const locks=new Promise(resolve=>{release=resolve})
  const calls=[]
  const {slots}=fixture(async(k,v)=>{calls.push(v);await locks;return true})
  const panel=slots['plugins.bundle.config']({t:k=>k,useTheme:()=>false})
  const choices=panel.children.find(el=>el?.props?.className==='pb-cast')
  const deck=slots['sidebar.footer.action']({wide:true,t:k=>k})
  const tray=deck.children.find(el=>el?.props?.className==='pb-picks')
  const writes=[choices.children[1].props.onClick(),tray.children[2].props.onClick(),choices.children[3].props.onClick(),choices.children[cast.indexOf('xixi')].props.onClick(),tray.children[cast.indexOf('quintet')].props.onClick()]
  release();await Promise.all(writes)
  assert.deepEqual(calls,['nuo','quintet'])
})

test('no wrong portrait or theme is painted before host settings arrive',()=>{
  const {slots,root}=fixture(null,{status:'loading',writable:false})
  assert.equal(root.dataset.phoebe,undefined)
  assert.equal(slots['conversation.hero.brand.mark']({t:k=>k}),null)
  assert.equal(slots['sidebar.footer.action']({wide:true,t:k=>k}),null)
  assert.equal(slots['plugins.bundle.config']({t:k=>k,useTheme:()=>false}).type,'p')
})

test('main panel can mount the lazy room including the retry effect dependencies',()=>{
  const {slots}=fixture()
  const element=slots.main({useTheme:()=>false})
  assert.equal(element.props.part,'room')
  assert.equal(element.type(element.props).props.role,'status')
})

test('cold rc.5 start waits for real host settings before consuming an overdue round',async t=>{
  const {IDBFactory,IDBKeyRange}=await import('fake-indexeddb')
  const {localStore}=await import('../src/duty/storage.js')
  const db={indexedDB:new IDBFactory(),IDBKeyRange}
  const reader=localStore(db)
  t.after(()=>reader.close())
  await reader.ready
  await reader.update(state=>{
    const end=Date.now()-1000
    state.clock={id:end-300000,work:5,rest:1,hero:'xixi',type:'work',end,journal:true}
  })
  const watchers=new Set(),release=[]
  let form={status:'loading'},mod
  const root={style:{setProperty(){},removeProperty(){}},dataset:{},toggleAttribute(){},removeAttribute(){}}
  const document={body:root,head:{append(){}},createElement(){return {dataset:{},remove(){}}}}
  const {services,globals}=browser(x=>mod=x,document)
  Object.assign(globals.window,db)
  Object.assign(globals,{setTimeout,clearTimeout})
  vm.runInNewContext(read('client.js','utf8'),globals)
  t.after(()=>{for(const f of release.reverse())f?.()})
  mod.factory(Object.assign(()=>({}),{asset:x=>x})).apply({...services,
    configForms:{get:()=>({getSnapshot:()=>form,subscribe:f=>{watchers.add(f);return ()=>watchers.delete(f)}})},
    theme:{overrideTokens:()=>()=>{}},locale:{register(){},bind:()=>x=>x,subscribe:()=>()=>{}},
    slots:{inject(n,fn){return fn()},register(){return ()=>{}}},effect(fn){release.push(fn())}
  })
  await new Promise(resolve=>setTimeout(resolve,100))
  await reader.refresh()
  assert.equal(reader.get().stats.rounds,0)
  assert.ok(reader.get().clock)
  form={status:'ready',value:{...defaults,journal:false,collect:false}}
  for(const f of [...watchers])f()
  for(let i=0;i<100&&reader.get().clock;i++){
    await new Promise(resolve=>setTimeout(resolve,10))
    await reader.refresh()
  }
  assert.equal(reader.get().stats.rounds,1)
  assert.deepEqual(await reader.listPhotos(),[])
  assert.deepEqual(reader.get().badges,{})
})

test('published manifest includes both DSH lines under the real prerelease policy',async()=>{
  const {default:semver}=await import('semver')
  const allowed=v=>semver.satisfies(v,pkg.engines.dsh,{includePrerelease:true})
  for(const v of ['0.3.0-rc.3','0.3.0-rc.5','0.3.0','0.4.0-rc.1','0.4.0'])assert.ok(allowed(v),v)
  for(const v of ['0.2.9','0.3.0-rc.2','0.4.0-alpha.1','0.5.0-rc.1','0.5.0'])assert.ok(!allowed(v),v)
})

test('0.4 Cordis resolves the colon name while 0.3 keeps its original service key',()=>{
  let module
  const {globals}=browser(x=>module=x,{})
  vm.runInNewContext(read('client.js','utf8'),globals)
  const entry=module.factory(Object.assign(()=>({}),{asset:x=>x}))
  assert.ok(entry.inject.includes('uiSession'))
  assert.ok(!entry.inject.includes('uiSession.sessionStatus'))
  for(const [fiber,expected] of [[{},'uiSession.sessionStatus'],[{task(){}},'uiSession:sessionStatus']]){
    let subscribed
    entry.apply({fiber,inject(keys,install){subscribed=keys[0];assert.equal(typeof install,'function')}})
    assert.equal(subscribed,expected)
  }
})
