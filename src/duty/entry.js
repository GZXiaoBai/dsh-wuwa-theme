// Runtime adapters for slots and the lazy, package-local components.
  const useSignal=source=>React.useSyncExternalStore(source.subscribe,source.get)
  const useLocal=()=>useSignal(local)
  function useDisplay(){
    const prefs=usePrefs(),s=useLocal()
    useSignal(duty.calendar)
    return effective(prefs,s)
  }
  function effective(prefs,state){
    const character=assignment(prefs,state)
    const calm=focused(state,prefs)||prefs.reading
    return {...prefs,character,density:calm?'quiet':prefs.density,dialogue:!calm&&prefs.dialogue,calm}
  }
  function useTick(interval=1000,enabled=true){
    const [now,setNow]=React.useState(Date.now)
    React.useEffect(()=>{
      if(!enabled)return
      let tick
      function refreshTick(){
        clearTimeout(tick)
        if(document.hidden)return
        setNow(Date.now())
        tick=setTimeout(refreshTick,interval-Date.now()%interval+12)
      }
      refreshTick()
      document.addEventListener('visibilitychange',refreshTick)
      return ()=>{clearTimeout(tick);document.removeEventListener('visibilitychange',refreshTick)}
    },[interval,enabled])
    return now
  }
  const btn=(label,fn,cls='',extra={})=>h('button',{type:'button',className:cls,onClick:fn,...extra},label)
  const pic=(p,who,key,cls='',kind=p.style)=>picture(p,key,cls,who,kind)
  const chunks=new Map(),views=new Map()
  function load(key){
    if(!chunks.has(key)){
      const requests={room:()=>require.async('./client.room.js'),album:()=>require.async('./client.album.js'),
        studio:()=>require.async('./client.studio.js'),card:()=>require.async('./client.card.js'),
        pet:()=>require.async('./client.pet.js'),birds:()=>require.async('./client.birds.js'),prompts:()=>require.async('./client.prompts.js')}
      chunks.set(key,requests[key]().then(m=>m.create(api)).catch(e=>{chunks.delete(key);throw e}))
    }
    return chunks.get(key)
  }
  function Lazy({part,...props}){
    const [revision,retry]=React.useReducer(x=>x+1,0)
    const [failed,fail]=React.useState(false)
    React.useEffect(()=>{
      if(views.has(part))return
      let current=true
      fail(false)
      load(part).then(View=>{views.set(part,View);if(current)retry()},()=>{if(current)fail(true)})
      return ()=>{current=false}
    },[part,revision])
    const View=views.get(part)
    if(View)return h(View,props)
    if(failed)return btn('未能加载，重试',()=>{fail(false);retry()},'dq-button')
    return h('span',{role:'status',className:'dq-loading'},'载入中…')
  }
  function ClockStrip({value}){
    const a=value.clock,now=useTick(1000,!!a&&!a.paused)
    if(!a&&!value.card?.offered)return null
    const label=a?(a.paused?'已暂停':a.type==='work'?'专注中':'休息中'):'专注完成'
    return btn(h(React.Fragment,null,h('span',null,label),h('b',null,a?displayTime(remaining(a,now)):'查看纪念卡'),
      a&&h('progress',{max:1,value:Math.max(0,1-remaining(a,now)/60000/a[a.type])})),()=>duty.navigate('focus'),'dq-strip')
  }
  function Announcements(){
    const p=usePrefs(),n=useSignal(duty.notice),s=useLocal()
    if(!p.room||p.loading)return null
    return h('div',{className:'dq-notices'},p.clock&&h(ClockStrip,{value:s}),
      n&&p.alerts!=='off'&&h('div',{role:'status',className:'dq-note'},
        btn(h(React.Fragment,null,pic(p,n.kind==='done'?'yaya':owner('quartet',n.kind),'done'===n.kind?'star':n.kind,'dq-tiny'),n.msg),
          ()=>{duty.navigate(n.kind==='done'?'focus':'desk');duty.notice.set(null)},'dq-open'),
        btn('×',()=>duty.notice.set(null),'',{'aria-label':'收起提醒'})))
  }
  function NavIcon(){
    return h('svg',{viewBox:'0 0 24 24',width:17,height:17,fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinecap:'round','aria-hidden':true},
      h('rect',{x:2,y:5,width:20,height:15,rx:4}),h('path',{d:'M6 12h3l2-4 3 8 2-4h2M8 2v4m8-4v4'}))
  }
  function Count({wide}){
    const alerts=useSignal(duty.queue).filter(r=>r.type!=='typing').length
    const p=usePrefs()
    return !alerts||!p.room||p.alerts==='off'?null:h('span',{className:'dq-count',title:alerts+' 个待处理会话'},wide?alerts:'•')
  }
  function PromptButton({inputActions,sessionId}){
    const p=usePrefs()
    const [selection,setSelection]=React.useState(null)
    const saved=React.useRef(null)
    React.useEffect(()=>{setSelection(null);saved.current=null},[sessionId])
    if(!p.toolbox||!inputActions||p.loading)return null
    function capture(){
      try{return inputActions.captureInsertion()}catch{return null}
    }
    function reveal(){
      const span=saved.current||capture()
      saved.current=null
      setSelection({id:sessionId,span})
    }
    return h(React.Fragment,null,btn(h('svg',{viewBox:'0 0 24 24',width:18,height:18,fill:'none',stroke:'currentColor',strokeWidth:1.8,strokeLinejoin:'round','aria-hidden':true},
      h('path',{d:'M4 3h12l4 4v14H4zM15 3v6h5M7 12h5m-5 4h8'})),reveal,'dq-launch',{onPointerDown:e=>{saved.current=capture();e.preventDefault()},title:'提示词工具箱','aria-label':'提示词工具箱'}),
      selection&&selection.id===sessionId&&h(PromptModal,{inputActions,span:selection.span,close:()=>setSelection(null)}))
  }
  function PromptModal({close,...props}){
    const ref=React.useRef(null)
    React.useEffect(()=>{
      const el=ref.current
      el.showModal()
      return ()=>el.close()
    },[])
    function inserted(){
      // An open modal makes the host composer inert. Restore the exact
      // originating editor only after insertText has accepted the revision.
      const el=ref.current
      const card=el?.closest('[data-composer-card]')
      el?.close()
      close()
      const field=card?.querySelector('[data-composer-input][contenteditable="true"]')
      if(field?.isConnected && (document.activeElement===document.body||card.contains(document.activeElement)))
        field.focus({preventScroll:true})
    }
    return h('dialog',{ref,className:'dq-modal dq',onCancel:close,onClick:e=>{if(e.target===e.currentTarget)close()},'aria-label':'提示词工具箱'},
      h('div',{className:'dq-dialog-body'},btn('×',close,'dq-close',{'aria-label':'关闭提示词'}),props.span?h(Lazy,{part:'prompts',...props,close:inserted}):h('p',{role:'alert'},'无法取得插入位置，请关闭后重新点入输入框。')))
  }
  function Room({useTheme}){
    const p=usePrefs()
    if(p.loading)return null
    return h(Lazy,{part:'room',useTheme})
  }
  function petAppearance(p,s){
    const ch=s.pet?.character,style=s.pet?.style,size=s.pet?.size
    return {character:solo.includes(ch)?ch:solo.includes(p.character)?p.character:'xixi',
      style:styles.includes(style)?style:p.style,size:['small','large'].includes(size)?size:'normal'}
  }
  function exportPet(p,s){
    const file=URL.createObjectURL(new Blob([JSON.stringify(petAppearance(p,s))],{type:'application/json'}))
    const a=document.createElement('a')
    a.href=file;a.download='Quintet-Pet.json';a.click()
    setTimeout(()=>URL.revokeObjectURL(file),30000)
  }
  const nativePet=systemBridge(ctx,window,snapshot,subscribe,options,effective,local,duty,commit)
  ctx.effect(()=>nativePet.start())
  const api={nativePet,petAppearance,exportPet,birdUrl,legacyLook,React,h,btn,pic,url,duty,local,useSignal,useLocal,useDisplay,useEditor,useTick,Lazy,Panel,load,
    defaults,cast,castName,captions,styles,solo,collection,portraitField,selected,groups,workKeys,shifts,isTeam,dayKey,
    medalList,toggleStar,earn,clearLocal,displayTime,remaining,parseLook,lookOf,insertTemplate,
    translate:ctx.locale.bind(id),back:()=>ctx.layout.selectPanel(null)}
  ctx.effect(()=>()=>{views.clear();chunks.clear()})
  // A separate, on-demand React root keeps the companion available when
  // the sidebar is collapsed. No desktop privileges or document-wide input hooks.
  ctx.effect(()=>{
    let host,instance,closed=false,wanted=false
    function dispose(){
      instance?.unmount();instance=null;host?.remove();host=null
    }
    function syncPet(){
      const enabled=!pendingConfig(snapshot())&&!!options().pet&&!['linked','starting','follower'].includes(nativePet.link.get().phase)
      if(closed||enabled===wanted)return
      wanted=enabled
      if(!enabled){queueMicrotask(()=>{if(!wanted)dispose()});return}
      if(instance)return
      load('pet').then(Pet=>{
        if(closed||!wanted||instance)return
        const {createRoot}=require('react-dom/client')
        host=document.createElement('div')
        host.dataset.quintetPetRoot=''
        document.body.append(host)
        instance=createRoot(host)
        instance.render(h(Pet))
      }).catch(()=>{
        if(closed||!wanted)return
        dispose();wanted=false
        duty.announce('oops','桌宠未加载，请关闭再开启')
      })
    }
    const off=subscribe(syncPet),offPet=nativePet.link.subscribe(syncPet)
    syncPet()
    return ()=>{closed=true;off();offPet();dispose()}
  })
  slot('main',{key:'phoebe-duty',locale:id},Room)
  ctx.effect(()=>{
    let release
    function syncNav(){
      if(options().room&&!release)release=slot('sidebar.panellist',{id:'phoebe-duty',order:7,label:()=>ctx.locale.bind(id)('room'),locale:id},NavIcon)
      if(!options().room&&release){release();release=null}
    }
    const off=subscribe(syncNav)
    syncNav()
    return ()=>{off();release?.()}
  })
  slot('sidebar.panellist.trailing',{id:'phoebe-duty'},Count)
  slot('conversation.input.left',{id:'phoebe-prompts',order:40},PromptButton)
