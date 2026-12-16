const id='phoebe-theme'
const pkg='@local/dsh-theme-phoebe'
const zh={
  title:'鸣潮四重奏', yaya:'娅娅 · 达妮娅',quartet:'四人同框','yaya.day':'月光剧场','yaya.night':'暗星假面','quartet.day':'四人工作室','quartet.night':'星夜排练厅','yaya.hello':'娅娅来啦～','yaya.draft':'下一幕是？','quartet.hello':'全员就位！','quartet.draft':'收到信号啦！',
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
const en={
  title:'Wuthering Waves quartet',yaya:'Denia',quartet:'Quartet','yaya.day':'Moonlit stage','yaya.night':'Dark star','quartet.day':'Studio day','quartet.night':'Rehearsal','yaya.hello':'Hello!','yaya.draft':'Next act?','quartet.hello':'All set!','quartet.draft':'Signal OK!',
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
  function url(ch,kind,key){
    const path=assets[ch][kind][key]
    if(!path)return ''
    if(!urls.has(path))urls.set(path,require.asset('plugins/'+pkg+'/assets/'+path))
    return urls.get(path)
  }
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
    let last,release
    function sync(){
      const state=snapshot()
      if(pendingConfig(state))return
      const {style,character,density,scenery,reactions,dialogue,motion}={...defaults,...state.value}
      if(last!==style+character){
        const old=release
        release=ctx.theme.overrideTokens(pkg,tokens(style,character))
        old?.()
        last=style+character
      }
      root.dataset.phoebe=style
      root.dataset.pbCast=character
      root.dataset.pbDetail=density
      for(const [key,on] of Object.entries({scenery,reactions,dialogue,motion}))root.toggleAttribute('data-pb-'+key,on)
    }
    sync()
    const off=subscribe(sync)
    return ()=>{
      off();offLocale();root.style.removeProperty('--pb-bug-line');sheet.remove()
      for(const key of ['cast','detail','scenery','reactions','dialogue','motion'])root.removeAttribute('data-pb-'+key)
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
        const ok=field==='reset'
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
      if(tail&&tail.field===field&&field!=='reset')pending.pop().resolve(true)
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
        const ok=await commit(field,value)
        if(n===ticket.current)setNote(!ok?'failed':field==='reset'?'saved':'')
      }catch{if(n===ticket.current)setNote('failed')}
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
    const prefs=usePrefs(),ch=prefs.character,face=selected(prefs)
    if(prefs.loading)return null
    return h('span',{className:'pb-head','aria-hidden':true,'data-face':face},
      h('span',{className:'pb-orbit'}),
      ...['left','right','spark','spark2','tiny','trail'].map(k=>h('i',{key:k,className:'pb-charm pb-'+k})),
      picture(prefs,face,'pb-hero'+(face==='hello'?'':' pb-alt')),
      prefs.dialogue&&h('span',{className:'pb-greeting'},h('span',{className:'pb-default'},t(ch+'.hello')),
        h('span',{className:'pb-drafting'},isTeam(ch)&&picture(prefs,'idea','pb-signal'),t(ch+'.draft'))))
  }
  function NewSession({wide,children}){
    const prefs=usePrefs()
    return h(React.Fragment,null,children,wide&&prefs.density!=='quiet'?picture(prefs,'peek','pb-side'):null)
  }
  function Status({sessionId,useSessionStatus,compact,t}){
    const prefs=usePrefs()
    const name=useSessionStatus(s=>reaction(s.get(sessionId)))
    if(prefs.loading||!prefs.reactions || (compact&&(name==='nap'||prefs.density==='quiet')))return null
    if(compact)return picture(prefs,name,'pb-row')
    return h(Current,{prefs,name,t})
  }
  function Current({prefs,name,t}){
    const localHour=useHour()
    const [ch,pose]=name==='nap'&&prefs.character==='quartet'?['yaya','book']:name==='nap'&&isTeam(prefs.character)?idlePose(localHour):[owner(prefs.character,name),name]
    const label=t({typing:'busy',ask:'pending',oops:'issue',mail:'unread',nap:'ready'}[name])
    const phrase={typing:'runningLine',ask:'askLine',oops:'errorLine',mail:'mailLine'}[name]
    const line=prefs.dialogue&&isTeam(prefs.character)&&phrase?t(phrase):label
    return h('span',{className:'pb-state',title:line,'data-reaction':name},
      picture(prefs,pose,'pb-status-icon',ch),h('span',{className:'pb-state-text'},label),
      line!==label&&h('span',{className:'pb-state-line'},line))
  }

  function Desk({wide,t}){
    const {prefs,locked,write,note}=useEditor()
    if(prefs.loading||!wide||prefs.density==='quiet')return null
    return h('section',{className:'pb-widget'},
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
    const [idx,next]=React.useReducer(n=>(n+1)%7,0)
    const hh=useHour()
    const trio=isTeam(prefs.character)
    const ch=prefs.character==='quartet'&&idx>=5?'yaya':trio?['phoebe','nuo','ai','nuo','ai','phoebe','ai'][idx]:prefs.character
    const pose=idx===5&&ch==='yaya'&&trio?'book':idx===6?{morning:'star',noon:'tea',evening:'book',late:'nap'}[period(hh)]:
      (trio?['typing','pout','idea','debug','star','tea']:['typing','debug','tea','book','pass','idea'])[idx]
    const line=idx===6?t(period(hh)):trio?[
      t('phoebe.0'),t('comeback'),t('timeLine')+String(hh).padStart(2,'0')+t('hourUnit'),
      t('nuo.1'),t('ai.5'),t(ch+'.2')][idx]:t(ch+'.'+idx)
    return h('button',{className:'pb-desk',type:'button',onClick:next,title:t('next'),'aria-label':line+' · '+t('next')},
      h('span',{className:'pb-says'},line),picture(prefs,pose==='typing'&&ch==='phoebe'&&prefs.style==='sticker'?'coder':pose,'pb-coder',ch))
  }

  function Panel({t,useTheme}){
    const {prefs,locked,write,note}=useEditor()
    const dark=useTheme(s=>s.active.colorScheme==='dark')
    if(prefs.loading)return h('p',{role:'status'},t('waiting'))
    const ch=prefs.character,team=isTeam(ch),time=dark?'night':'day'
    const [show,setShow]=React.useState(false)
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
      h('div',{className:'pb-cap'},h('strong',null,t('role')),h('button',{type:'button',disabled:locked,onClick:()=>write('reset')},t('reset'))),
      note&&h('p',{role:'status'},t(note)),
      h('div',{className:'pb-cast',role:'group','aria-label':t('role')},...cast.map(person=>option('character',person,
        h('span',{'data-card':person},picture(prefs,isTeam(person)?'daily':'hello','pb-cardface',person),h('strong',null,t(person)))))),
      h('div',{className:'pb-cap'},h('strong',null,t('art')),h('small',null,t('caption'))),
      h('div',{className:'pb-choices'},...styles.map(choice)),
      h('details',{open:show,onToggle:e=>setShow(e.currentTarget.open)},
        h('summary',null,t(team?'photos':'album')+' · '+t('choose')+'  '+(team?4:17)),
        show&&h('div',{className:'pb-album'+(team?' pb-groupalbum':'')},...(team?groups:faces).map(n=>
          option(portraitField[ch],n,h(React.Fragment,null,picture(prefs,n,'',ch),h('small',null,t(n))))))),
      h('div',{className:'pb-pref'},t('density'),h('div',{className:'pb-density'},...['rich','normal','quiet'].map(n=>option('density',n,t(n))))),
      h('div',{className:'pb-settings',role:'group','aria-label':t('display')},...['scenery','reactions','dialogue','motion'].map(toggle)))
  }
  function slot(name,options,component){
    ctx.slots.inject(name,()=>ctx.slots.register({name,...options},component))
  }
  slot('conversation.hero.frame',{id},Frame)
  slot('conversation.hero.brand.mark',{locale:id},Hero)
  slot('sidebar.footer.action',{id,locale:id,order:100},Desk)
  slot('sidebar.session.action',{id},NewSession)
  slot('sidebar.session.row.trailing',{id},props=>h(Status,{...props,compact:true}))
  slot('conversation.composer.dock',{id,locale:id,order:-50},Status)
  slot('plugins.bundle.config',{key:pkg,locale:id},Panel)
}
