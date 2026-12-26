const id='phoebe-theme'
const pkg='@local/dsh-theme-phoebe'
const captions=[
 ['键盘搭子','整理文件','认真记事','面包枕头','早呀','理线中','便笺墙','收工啦'],
 ['探案中','核对清单','热可可','乱成一团','找到啦','换副眼镜','起拍','小青蛙'],
 ['发射信号','请注意','来信了','庆祝','接线员','星图','纸飞机','点火'],
 ['对台本','抱紧小熊','番茄钟','谢幕','开拍','沙漏','困啦','奖牌'],
 ['解读符文','橘橘宝','观鸟图鉴','准备拍啦','怎么又是尾巴','明日书签','星夜观测','下课啦']
]
const zh={room:'值班室',meeting:'晨会',review:'代码审查',snack:'下午茶',home:'收工',
  title:'鸣潮五重奏',xixi:'西西 · 西格莉卡',quintet:'五人同框','xixi.day':'橘子晴空','xixi.night':'符文夜航','quintet.day':'晴日合影','quintet.night':'月下同好会','xixi.hello':'三、二、一……别飞呀！','xixi.draft':'让我记一下！','xixi.oops':'西西不嘻嘻了……','xixi.typing':'这串符文我来读！','xixi.ask':'等你点头再按快门。','xixi.mail':'新消息，别让它飞走啦！','quintet.hello':'往里挤一挤，都拍到啦！','quintet.draft':'今天从哪儿开始？', yaya:'娅娅 · 达妮娅',quartet:'四人同框','yaya.day':'月光剧场','yaya.night':'暗星假面','quartet.day':'四人工作室','quartet.night':'星夜排练厅','yaya.hello':'娅娅来啦～','yaya.draft':'下一幕是？','quartet.hello':'全员就位！','quartet.draft':'收到信号啦！',
  'yaya.0':'开场啦，别眨眼','yaya.1':'谁藏了个小彩蛋？','yaya.2':'幕间休息','yaya.3':'再对一遍台本','yaya.4':'完美谢幕！','yaya.5':'下一幕交给我', phoebe:'菲比啾比', nuo:'弗糯糯', ai:'小爱 · 爱弥斯', trio:'三人同框',
  'phoebe.day':'海风温和','phoebe.night':'拉古那之夜','nuo.day':'绯红花园','nuo.night':'夜幕圆舞曲',
  'ai.day':'粉色星航','ai.night':'银河回响','trio.day':'今天一起上班','trio.night':'深夜加班组',
  'phoebe.hello':'菲比啾比！','nuo.hello':'糯糯……','ai.hello':'星星上线啦！','trio.hello':'今天也一起写代码！',
  'phoebe.draft':'我在听！','nuo.draft':'让我看看……','ai.draft':'收到信号啦！','trio.draft':'收到信号啦！',
  daily:'日常',focus:'认真工作',break:'摸鱼',midnight:'深夜加班',
  hello:'标准形象',choose:'选择首页表情',quick:'切换画风',busy:'进行中',ready:'空闲',pending:'待确认',unread:'未读',issue:'出错',
  next:'换一句',sticker:'手绘贴纸',pixel:'像素冒险',density:'装饰浓度',role:'出场角色',art:'画风',display:'显示与互动',reset:'恢复默认',
  rich:'高浓度',normal:'标准',quiet:'清爽',scenery:'大头背景',reactions:'状态表情',dialogue:'陪伴文案',motion:'界面微交互',
  caption:'明暗外观跟随 Harness 通用设置',album:'表情图鉴',photos:'合照图鉴',saved:'已恢复默认',
  failed:'保存失败，请重试。',locked:'此配置当前只读。',waiting:'正在读取设置…',
  peek:'探头',nap:'等编译',typing:'敲代码',ask:'有个问题',mail:'新消息',oops:'出错了',pass:'测试通过',tears:'泪目',
  debug:'查 Bug',love:'喜欢',book:'查文档',tea:'喝茶',gasp:'震惊',pout:'气鼓鼓',idea:'有办法了',star:'好耶',
  runningLine:'正在努力敲代码',errorLine:'呜……再试一次吧',askLine:'有件事想问你',mailLine:'你有一条新消息！',bugLine:'这里好像不太对……',
  morning:'早呀，开工啦！',noon:'喝口水再继续',evening:'傍晚的茶，给你',late:'夜深了，早点睡',
  'phoebe.0':'写完这行就睡','phoebe.1':'这个 Bug 认识我','phoebe.2':'先喝一口','phoebe.3':'翻翻文档','phoebe.4':'一遍就过！','phoebe.5':'我有个想法',
  'nuo.0':'偷偷看一眼……','nuo.1':'抓到你了，小虫子','nuo.2':'歇一个小节','nuo.3':'谱子上是这样写的','nuo.4':'真的修好啦？','nuo.5':'再合奏一次吧',
  'ai.0':'信号满格！','ai.1':'锁定异常信号','ai.2':'补充星星能量','ai.3':'查收星际手册','ai.4':'任务星点亮！','ai.5':'灵感接通啦！',
  comeback:'上一行也是这么说的',timeLine:'现在已经',hourUnit:' 点了哦',
}
const en={room:'Duty room',meeting:'Standup',review:'Review',snack:'Tea break',home:'Off duty',
  title:'Wuthering Waves quintet',xixi:'Sigrika',quintet:'Quintet','xixi.day':'Citrus skies','xixi.night':'Rune flight','quintet.day':'Photo day','quintet.night':'Moonlit club','xixi.hello':'Wait, hold still!','xixi.draft':'Let me take notes!','xixi.oops':'Oh no…','xixi.typing':'Reading the runes!','xixi.ask':'Waiting for your cue.','xixi.mail':'New mail just landed!','quintet.hello':'Everyone in frame!','quintet.draft':'Where to start?',yaya:'Denia',quartet:'Quartet','yaya.day':'Moonlit stage','yaya.night':'Dark star','quartet.day':'Studio day','quartet.night':'Rehearsal','yaya.hello':'Hello!','yaya.draft':'Next act?','quartet.hello':'All set!','quartet.draft':'Signal OK!',
  'yaya.0':'Curtain up','yaya.1':'A hidden gem?','yaya.2':'Intermission','yaya.3':'Check the script','yaya.4':'Curtain call','yaya.5':'I’m up next',phoebe:'Phoebe',nuo:'Phrolova',ai:'Aemeath',trio:'All three',
  'phoebe.day':'Seabreeze','phoebe.night':'Ragunna nights','nuo.day':'Crimson garden','nuo.night':'Nocturne',
  'ai.day':'Pink orbit','ai.night':'Galactic echo','trio.day':'On the clock','trio.night':'Night shift',
  'phoebe.hello':'Phoebe!','nuo.hello':'Nuo…','ai.hello':'Online!','trio.hello':'Let’s code!',
  'phoebe.draft':'All ears!','nuo.draft':'Let me see…','ai.draft':'Signal OK!','trio.draft':'Signal OK!',
  daily:'Daily',focus:'Teamwork',break:'Break',midnight:'Night shift',
  hello:'Original',choose:'Home portrait',quick:'Switch style',busy:'Running',ready:'Idle',pending:'Waiting',unread:'Unread',issue:'Error',
  next:'Next line',sticker:'Journal',pixel:'Pixel Adventure',density:'Detail',role:'Characters',art:'Style',display:'Display and interaction',reset:'Reset theme',
  rich:'Full',normal:'Standard',quiet:'Minimal',scenery:'Large portrait',reactions:'Reactions',dialogue:'Dialogue',motion:'UI effects',
  caption:'Follows Harness appearance',album:'Sticker album',photos:'Group photos',saved:'Defaults restored',
  failed:'Could not save. Try again.',locked:'Read only',waiting:'Loading…',
  peek:'Peek',nap:'Compiling',typing:'Coding',ask:'Question',mail:'New mail',oops:'Oops',pass:'Passed',tears:'Crying',debug:'Debug',love:'Love',book:'Read',tea:'Tea time',gasp:'Gasp',pout:'Pout',idea:'Idea',star:'Hooray',
  runningLine:'Working on it',errorLine:'Let’s try again',askLine:'A question for you',mailLine:'New message!',bugLine:'Something looks off',
  morning:'Morning!',noon:'Stay hydrated',evening:'Evening tea?',late:'Rest your eyes',
  'phoebe.0':'One more line','phoebe.1':'Hello again, bug','phoebe.2':'Tea break','phoebe.3':'To the docs','phoebe.4':'First try!','phoebe.5':'Got an idea',
  'nuo.0':'Just a peek','nuo.1':'Gotcha, bug','nuo.2':'A short rest','nuo.3':'Read the score','nuo.4':'Fixed it?','nuo.5':'One more bar',
  'ai.0':'Full signal!','ai.1':'Anomaly located','ai.2':'Recharging','ai.3':'Flight manual','ai.4':'Quest cleared','ai.5':'Connected!',
  comeback:'You said that last time',timeLine:'It’s already ',hourUnit:'h',
}
function apply(ctx){
  const form=ctx.configForms.get(id)
  const snapshot=()=>form.getSnapshot(),subscribe=cb=>form.subscribe(cb)
  const useSettings=()=>React.useSyncExternalStore(subscribe,snapshot)
  const pendingConfig=s=>s.status==='loading'&&!s.value
  function usePrefs(){
    const state=useSettings()
    return {...defaults,...state.value,loading:pendingConfig(state)}
  }
  const urls=new Map()
  const local=localStore(window)
  const options=()=>({...defaults,...snapshot().value})
  const duty=dutyRuntime(ctx,local,options,window)
  ctx.effect(()=>()=>local.close())
  function url(ch,kind,key){
    const path=assets[ch]?.[kind]?.[key]
    if(!path)return ''
    if(!urls.has(path)){
      try{
        const value=require.asset('plugins/'+pkg+'/assets/'+path)
        if(!value)return ''
        urls.set(path,value)
      }catch{return ''}
    }
    return urls.get(path)
  }
  const birdUrl=(kind,index)=>url('birds',kind,index)
  ctx.effect(()=>ctx.locale.register(id,{zh,en}))
  ctx.effect(()=>{
    const root=document.body
    const sheet=document.createElement('style')
    sheet.dataset.phoebe='skin'
    const vars=[]
    for(const ch of cast)for(const kind of styles){
      const pairs=['peek','typing','debug','nap','book','idea','coder','ask','mail'].map(key=>{
        const who=owner(ch,key)
        const path=url(who,kind,key)||url(who,kind,'typing')
        return '--pb-'+key+'-img:url("'+path+'");'
      })
      vars.push('body[data-pb-cast="'+ch+'"][data-phoebe="'+kind+'"]{'+pairs.join('')+'}')
    }
    sheet.textContent=vars.join('')+css
    document.head.append(sheet)
    const translate=ctx.locale.bind(id)
    const localize=()=>root.style.setProperty('--pb-bug-line',JSON.stringify(translate('bugLine')))
    localize()
    const offLocale=ctx.locale.subscribe(localize)
    let last,release,stopDuty
    function sync(){
      const state=snapshot()
      // Never settle an overdue timer against opt-in defaults before the
      // host has restored the user's journal and achievement settings.
      if(pendingConfig(state)||(!state.value&&state.status&&state.status!=='ready'))return
      if(!stopDuty)stopDuty=duty.start()
      const p=effective(options(),local.get())
      const {style,character,density,scenery,reactions,dialogue,motion}=p
      duty.record(character,style)
      const key=[style,character,p.accent,p.customColor,p.reading,p.windows].join(':')
      if(last!==key){
        const old=release
        release=ctx.theme.overrideTokens(pkg,tokens(style,character,p))
        old?.()
        last=key
      }
      root.dataset.phoebe=style
      root.dataset.pbCast=character
      root.dataset.pbDetail=density
      root.dataset.pbSize=p.portraitSize
      root.dataset.pbTexture=p.texture
      root.dataset.pbOff=['avatars','props','bubbles','icons','windows','companion'].filter(k=>!p[k]).concat(p.reading?['reading']:[]).join(' ')
      for(const [key,on] of Object.entries({scenery:scenery&&p.avatars,reactions:reactions&&p.avatars,dialogue,motion}))root.toggleAttribute('data-pb-'+key,on)
    }
    sync()
    const off=subscribe(sync),offClock=local.subscribe(sync),offDay=duty.calendar.subscribe(sync)
    return ()=>{
      off();offClock();offDay();stopDuty?.();offLocale();root.style.removeProperty('--pb-bug-line');sheet.remove()
      for(const key of ['size','texture','off','cast','detail','scenery','reactions','dialogue','motion'])root.removeAttribute('data-pb-'+key)
      root.removeAttribute('data-phoebe')
      release?.()
      urls.clear()
    }
  })

  // Share one writer across the sidebar and settings. Collapse repeated
  // selections during a pending host save. A reset is a separate transaction.
  const pending=[]
  let flushing=false
  async function flush(){
    if(flushing)return
    flushing=true
    while(pending.length){
      const {field,value,resolve}=pending.shift()
      try{
        const ok=field==='patch'?await form.mutate(Object.entries(value).map(([key,v])=>({op:'set',path:[key],value:v}))):field==='reset'
          ?await form.mutate(Object.entries(defaults).map(([key,value])=>({op:'set',path:[key],value})))
          :await form.set(field,value)
        resolve(ok)
      }catch{resolve(false)}
    }
    flushing=false
  }
  function commit(field,value){
    return new Promise(resolve=>{
      const tail=pending.at(-1)
      if(tail&&tail.field===field&&!['reset','patch'].includes(field))pending.pop().resolve(true)
      pending.push({field,value,resolve})
      void flush()
    })
  }
  ctx.effect(()=>()=>{for(const item of pending.splice(0))item.resolve(false)})
  function useEditor(){
    const state=useSettings()
    const [note,setNote]=React.useState('')
    const ticket=React.useRef(0)
    const locked=state.status!=='ready'||!state.writable
    async function write(field,value){
      if(locked)return
      const n=++ticket.current
      setNote('')
      try{
        const ok=field==='character'&&state.value?.rotation!=='fixed'?await commit('patch',{character:value,rotation:'fixed'}):await commit(field,value)
        if(n===ticket.current)setNote(!ok?'failed':field==='reset'?'saved':'')
        return ok
      }catch{if(n===ticket.current)setNote('failed');return false}
    }
    return {prefs:{...defaults,...state.value,loading:pendingConfig(state)},locked,write,note:locked?state.status==='loading'?'waiting':'locked':note}
  }

  // Local time only. Boundary timeouts are shared, never one timer per session row.
  const watchers=new Set()
  let timer,hour=new Date().getHours()
  function refresh(){
    clearTimeout(timer)
    const now=new Date()
    hour=now.getHours()
    watchers.forEach(cb=>cb())
    if(watchers.size)timer=setTimeout(refresh,3600000-now.getTime()%60000-now.getMinutes()*60000+50)
  }
  function watch(cb){
    if(!watchers.size){window.addEventListener('focus',refresh);watchers.add(cb);refresh()}else watchers.add(cb)
    return ()=>{watchers.delete(cb);if(!watchers.size){clearTimeout(timer);window.removeEventListener('focus',refresh)}}
  }
  ctx.effect(()=>()=>{clearTimeout(timer);watchers.clear();if(typeof window.removeEventListener==='function')window.removeEventListener('focus',refresh)})
  function useHour(){return React.useSyncExternalStore(watch,()=>hour)}
  function picture(prefs,key,cls='',ch=owner(prefs.character,key),kind=prefs.style){
    if(prefs.loading)return null
    const fallback=url(ch,kind,fallbackPose(ch,key))
    const source=url(ch,kind,key)||fallback
    if(!source)return null
    return h('span',{className:'pb-art '+cls,'aria-hidden':true,'data-person':ch},
      h('img',{key:source,src:source,alt:'',draggable:false,decoding:'async',onError:e=>{
        const img=e.currentTarget
        if(fallback&&img.getAttribute('src')!==fallback)img.setAttribute('src',fallback)
        else img.hidden=true
      }}))
  }

  function Frame({hero,children}){
    return h(React.Fragment,null,hero?h('div',{className:'pb-scene','aria-hidden':true}):null,children)
  }
  function Hero({t}){
    const prefs=useDisplay(),ch=prefs.character,face=selected(prefs)
    if(prefs.loading||!prefs.avatars)return null
    return h('span',{className:'pb-head','aria-hidden':true,'data-face':face},
      h('span',{className:'pb-orbit'}),
      ...['left','right','spark','spark2','tiny','trail'].map(k=>h('i',{key:k,className:'pb-charm pb-'+k})),
      picture(prefs,face,'pb-hero'+(face==='hello'?'':' pb-alt')),
      prefs.bubbles&&prefs.dialogue&&h('span',{className:'pb-greeting'},h('span',{className:'pb-default'},t(ch+'.hello')),
        h('span',{className:'pb-drafting'},isTeam(ch)&&picture(prefs,'idea','pb-signal'),t(ch+'.draft'))))
  }
  function NewSession({wide,children}){
    const prefs=useDisplay()
    return h(React.Fragment,null,children,wide&&prefs.avatars&&prefs.density!=='quiet'?picture(prefs,'peek','pb-side'):null)
  }
  function Status({sessionId,useSessionStatus,compact,t}){
    const prefs=useDisplay()
    const name=useSessionStatus(s=>reaction(s.get(sessionId)))
    if(prefs.loading||!prefs.avatars||!prefs.reactions || (compact&&(name==='nap'||prefs.density==='quiet')))return null
    if(compact)return picture(prefs,name,'pb-row')
    return h(Current,{prefs,name,t})
  }
  function Current({prefs,name,t}){
    const localHour=useHour()
    const [ch,pose]=name==='nap'&&prefs.character==='quartet'?['yaya','book']:name==='nap'&&isTeam(prefs.character)?idlePose(localHour,prefs.character):[owner(prefs.character,name),name]
    const label=t({typing:'busy',ask:'pending',oops:'issue',mail:'unread',nap:'ready'}[name])
    const phrase={typing:'runningLine',ask:'askLine',oops:'errorLine',mail:'mailLine'}[name]
    const line=!prefs.dialogue||!phrase?label:prefs.character==='xixi'?t('xixi.'+name):isTeam(prefs.character)?t(phrase):label
    return h('span',{className:'pb-state',title:line,'data-reaction':name},
      picture(prefs,pose,'pb-status-icon',ch),h('span',{className:'pb-state-text'},label),
      line!==label&&h('span',{className:'pb-state-line'},line))
  }

  function Desk({wide,t}){
    const {locked,write,note}=useEditor()
    const prefs=useDisplay()
    if(prefs.loading||!wide)return null
    if(!prefs.companion||prefs.density==='quiet')return h(Announcements)
    return h('section',{className:'pb-widget'},h(Announcements),
      prefs.density==='rich'&&prefs.dialogue&&h(Buddy,{key:prefs.character,prefs,t}),
      h('div',{className:'pb-picks',role:'group','aria-label':t('role')},...cast.map(ch=>
        h('button',{type:'button',key:ch,disabled:locked,title:t(ch),'aria-label':t(ch),'aria-pressed':prefs.character===ch,
          onClick:()=>write('character',ch)},picture(prefs,'thumb','pb-thumb',ch)))),
      h('div',{role:'group',className:'pb-switcher','aria-label':t('quick')},...styles.map(kind=>
        h('button',{type:'button',key:kind,'aria-pressed':prefs.style===kind,disabled:locked,
          title:t(kind),'aria-label':t(kind),onClick:()=>write('style',kind)},kind==='pixel'?'PIXEL':t('sticker')))),
      note==='failed'&&h('small',{role:'alert'},t(note)))
  }
  function Buddy({prefs,t}){
    const hh=useHour(),rows=useSignal(duty.queue),s=useLocal()
    const mood=talkMood(new Date(),rows,s.clock)
    const [pos,go]=React.useState(0)
    const [chosen,pick]=React.useState(mood)
    React.useEffect(()=>{pick(mood);go(0)},[mood])
    const running=rows.some(r=>r.type==='typing')
    const team=isTeam(prefs.character),roster=team?teams[prefs.character]:[prefs.character],members=roster.length
    const page=team?Math.floor(pos/members):pos
    const sequence=sceneRows(chosen,prefs.character)
    const lines=sequence[page%sequence.length]
    const who=roster[pos%members]
    const index=solo.indexOf(who)
    const line=(lines[index]||t('ready')).replace('{time}',hh+' 点')
    React.useEffect(()=>{
      if(!s.loaded||!running)return
      const interval=1200000
      const timeout=setTimeout(()=>{
        if(document.hidden||!running)return
        local.update(d=>{
          if(Date.now()-d.lastTalk<interval)return false
          d.lastTalk=Date.now();return true
        }).then(ok=>{if(ok){
          const stride=team?members:1
          const jump=1+Math.floor(Math.random()*(sceneRows(mood,prefs.character).length-1))
          pick(mood);go(n=>(Math.floor(n/stride)+jump)*stride)
        }}).catch(()=>{})
      },Math.max(1000,interval-(Date.now()-(s.lastTalk||Date.now()))))
      return ()=>clearTimeout(timeout)
    },[s.loaded,s.lastTalk,mood,running,pos,hh])
    function next(){
      if(chosen!==mood&&(!team||pos%members===members-1)){pick(mood);go(0)}
      else go(n=>n+1)
    }
    return h('button',{className:'pb-desk',type:'button',onClick:next,title:t('next'),'aria-label':castName[who]+' · '+line+' · '+t('next')},
      h('span',{className:'pb-says'},line),picture(prefs,'work'+((page+index)%8),'pb-coder',who))
  }
  function Panel({t,useTheme,standalone=false}){
    const {prefs,locked,write,note}=useEditor()
    const dark=useTheme(s=>s.active.colorScheme==='dark')
    const [show,setShow]=React.useState(false)
    if(prefs.loading)return h('p',{role:'status'},t('waiting'))
    const ch=prefs.character,team=isTeam(ch),time=dark?'night':'day'
    function option(field,value,content){
      return h('button',{key:value,type:'button',disabled:locked,'aria-pressed':prefs[field]===value,
        onClick:()=>write(field,value)},content)
    }
    function choice(kind){
      return option('style',kind,h(React.Fragment,null,
        h('img',{className:'pb-swatch',src:url(ch,kind,'preview-'+(dark?'dark':'light')),alt:'',
          onError:e=>{const img=e.currentTarget;if(img.dataset.failed)img.hidden=true;else{img.dataset.failed='1';img.src=url(ch,kind,team?'daily':'hello')}},
          key:ch+kind+time}),
        h('span',{className:'pb-caption'},h('strong',null,t(kind)),h('small',null,t(ch+'.'+time)))))
    }
    function toggle(key){
      return h('label',{key,className:'pb-pref'},t(key),
        h('input',{type:'checkbox',role:'switch',disabled:locked,checked:prefs[key],onChange:ev=>write(key,ev.target.checked)}))
    }
    return h('section',{className:'pb-config','aria-label':t('title')},
      !standalone&&prefs.room&&btn('打开五人值班室',()=>duty.navigate(),'dq-button'),
      h('div',{className:'pb-cap'},h('strong',null,t('role')),h('button',{type:'button',disabled:locked,onClick:()=>write('reset')},t('reset'))),
      note&&h('p',{role:'status'},t(note)),
      h('div',{className:'pb-cast',role:'group','aria-label':t('role')},...cast.map(person=>option('character',person,
        h('span',{'data-card':person},picture(prefs,isTeam(person)?'daily':'hello','pb-cardface',person),h('strong',null,t(person)))))),
      h('div',{className:'pb-cap'},h('strong',null,t('art')),h('small',null,t('caption'))),
      h('div',{className:'pb-choices'},...styles.map(choice)),
      h('details',{open:show,onToggle:e=>setShow(e.currentTarget.open)},
        h('summary',null,t(team?'photos':'album')+' · '+t('choose')+'  '+collection(ch).length),
        show&&h('div',{className:'pb-album'+(team?' pb-groupalbum':'')},...collection(ch).map(n=>
          option(portraitField[ch],n,h(React.Fragment,null,picture(prefs,n,'',ch),h('small',null,n.startsWith('work')?captions[solo.indexOf(ch)][Number(n.slice(4))]:t(n))))))),
      h('div',{className:'pb-pref'},t('density'),h('div',{className:'pb-density'},...['rich','normal','quiet'].map(n=>option('density',n,t(n))))),
      h('div',{className:'pb-settings',role:'group','aria-label':t('display')},...['scenery','reactions','dialogue','motion'].map(toggle)),!standalone&&h(Lazy,{part:'studio',compact:true}))
  }
  function slot(name,options,component){
    return ctx.slots.inject(name,()=>ctx.slots.register({name,...options},component))
  }
  /*DUTY*/
  slot('conversation.hero.frame',{id},Frame)
  slot('conversation.hero.brand.mark',{locale:id},Hero)
  slot('sidebar.footer.action',{id,locale:id,order:100},Desk)
  slot('sidebar.session.action',{id},NewSession)
  slot('sidebar.session.row.trailing',{id},props=>h(Status,{...props,compact:true}))
  slot('conversation.composer.dock',{id,locale:id,order:-50},Status)
  slot('plugins.bundle.config',{key:pkg,locale:id},Panel)
}
