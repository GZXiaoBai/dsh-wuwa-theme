const modes=[['desk','值班台'],['focus','专注钟'],['birds','观鸟手帐'],['prompts','提示词'],['album','星海纪念册'],['studio','主题工坊'],['data','本机数据']]
const pads=[
 ['typing','phoebe','运行中','正在工作',0],['oops','nuo','失败未读','异常提醒',0],
 ['ask','ai','待确认','等待你处理',1],['mail','ai','未读结果','最近的消息',2]]
const clocks=[[15,3,'轻量启动'],[25,5,'标准专注'],[50,10,'深度工作'],[30,5,'自定义']]
function Select({value,on,items,label}){
 return h('select',{value,'aria-label':label,onChange:e=>on(e.target.value)},...items.map(([v,n])=>h('option',{key:v,value:v},n)))
}
const intros={
 phoebe:'键盘准备好啦。你来选下一件事，我来守着进度。',
 nuo:'我在核对清单……有异常的那几项，咱们一起看看。',
 ai:'消息频道已接通！等你回复的信号会排在最前面。',
 yaya:'今天的台本由你来写。开一轮专注，我来记时间。',
 xixi:'我来调焦，你来专注。等铃声响起，一起看看拍到了什么。',
 quintet:'五人到齐！今天轮到西西举相机，快来占个好位置。',
 trio:'菲比在写代码，糯糯负责查错，小爱守着消息。'
}
function JournalLink(){
 const s=useLocal(),p=useDisplay()
 if(!p.journal)return null
 return btn(h(React.Fragment,null,
   p.avatars&&pic(p,'xixi','work3','dq-bird-buddy'),
   h('span',null,h('b',null,'观鸟手帐'),h('small',null,(s.book.total?s.book.total+' 张相片':'等第一张相片')+(s.hasBookmark?' · 已留书签':' · 写明日书签'))),
   h('span',{'aria-hidden':true},'›')),()=>duty.tab.set('birds'),'dq-jump')
}
function Dashboard(){
 const rows=useSignal(duty.queue),p=useDisplay(),s=useLocal()
 const [type,setType]=React.useState('all'),[ws,setWs]=React.useState('all'),[query,setQuery]=React.useState(''),[error,report]=React.useState(false)
 const now=useTick(30000,rows.some(r=>r.start))
 const workspace=new Map(rows.map(r=>[r.workspace,r.label]))
 const current=workspace.has(ws)?ws:'all'
 const visible=rows.filter(r=>(type==='all'||r.type===type)&&(current==='all'||current===r.workspace)&&r.title.toLowerCase().includes(query.toLowerCase().trim()))
 const hour=new Date(useTick(60000)).getHours()
 const greeting=hour<6?'夜深了，慢慢来':hour<12?'早安，今天也一起写代码':hour<18?'下午好，先从一件小事开始':'晚上好，记得留点时间给自己'
 const pending=rows.filter(r=>r.type==='ask').length
 return h('div',{className:'dq-board'},
  h('div',{className:'dq-welcome'},
   h('div',null,h('small',null,'QUINTET  /  '+dayKey().replaceAll('-','.')),
    h('h2',null,pending?pending+' 个会话正在等你':greeting),
    h('p',null,p.dialogue?intros[p.character]||'菲比在写代码，糯糯负责查错。小爱看着消息，娅娅记下你的专注时光。':'当前可访问的会话与本机专注记录')),
   pic(p,p.character,isTeam(p.character)?(p.character==='trio'?(hour<6?'midnight':hour<12?'daily':hour<18?'focus':'break'):(hour<6?'midnight':hour<12?'meeting':hour<18?'review':hour<21?'snack':'home')):('work'+solo.indexOf(p.character)),'dq-team')),
  h('div',{className:'dq-tiles'},...pads.map(([key,who,label,_,art])=>{
    const count=rows.filter(r=>r.type===key).length
    return btn(h(React.Fragment,null,pic(p,who,who==='yaya'?'work2':'work'+art,'dq-host'),h('span',null,h('small',null,label),h('b',null,count))),()=>setType(type===key?'all':key),'dq-tile',{key,'data-role':who,'aria-pressed':type===key})})),
  h('div',{className:'dq-columns'},
    h('section',{className:'dq-paper dq-list'},
      h('div',{className:'dq-between'},h('h2',null,'会话队列'),btn(type==='all'?'全部 · '+rows.length:'清除筛选',()=>{setType('all');setQuery('');setWs('all')},'dq-link')),
      h('div',{className:'dq-filters'},h('input',{type:'search',placeholder:'搜索会话标题','aria-label':'搜索会话标题',value:query,onChange:e=>setQuery(e.target.value)}),
       h(Select,{value:current,on:setWs,items:[['all','全部工作区'],...workspace],label:'筛选工作区'})),
      error&&h('p',{role:'alert'},'该会话已变更，请重新选择。'),
      visible.length?visible.map(r=>{
        const pad=pads.find(a=>a[0]===r.type)
        const mins=r.start==null?0:Math.floor((now-r.start)/60000)
        return btn(h(React.Fragment,null,pic(p,r.type==='mail'?'ai':pad[1],r.type,'dq-row-art'),
          h('span',{className:'dq-row-copy'},h('strong',null,r.title),h('small',null,r.label,mins>=10?' · 已观察到运行 '+mins+' 分钟':'')),
          h('span',{className:'dq-status','data-kind':r.type},pad[2]),h('span',{'aria-hidden':true},'›')),
          ()=>report(!duty.open(r.id)),'dq-row',{key:r.id,title:r.title})
      }):h('div',{className:'dq-empty'},pic(p,'nuo',rows.length?'work5':'work7','dq-idle'),
        h('strong',null,rows.length?'没有匹配的会话':'暂时没有待处理的会话'),
        h('small',null,rows.length?'换个筛选条件试试':'有任务运行或需要回复时，会出现在这里。')),
      h('p',{className:'dq-foot'},'仅显示活动与未读会话。点击进入原会话处理。')),
    h('div',{className:'dq-stack'},p.clock&&h(Clock,{mini:true}),h(JournalLink),p.clock&&h(Stats,{state:s}))))
}
function Stats({state}){
 useSignal(duty.calendar)
 const statsHero=useDisplay()
 const now=Date.now()
 const days=Array.from({length:7},(_,i)=>dayKey(now,i-6)),today=state.days[days[6]]||{minutes:0,rounds:0}
 const counts=days.map(k=>state.days[k]?.minutes||0),max=Math.max(15,...counts)
 return h('section',{className:'dq-paper dq-stats'},
  h('div',{className:'dq-between'},h('h3',null,pic(statsHero,'yaya','work5','dq-tiny'),'  近七天'),h('small',null,'累计 '+counts.reduce((a,b)=>a+b,0)+' 分钟')),
  h('div',{className:'dq-bars'},...days.map((d,i)=>h('span',{key:d,title:d+' · '+counts[i]+' 分钟'},
    h('small',null,counts[i]||'·'),h('span',null,h('i',{style:{height:Math.max(4,counts[i]/max*100)+'%'}})),h('small',null,i===6?'今天':d.slice(-2)+'日')))),
  h('div',{className:'dq-between'},h('strong',null,'今日 '+today.minutes+' 分钟'),h('span',null,today.rounds+' 次专注')))
}
function Clock({mini=false}){
 const s=useLocal(),p=useDisplay(),a=s.clock
 const [index,setIndex]=React.useState(1),[who,setWho]=React.useState('')
 const [work,setWork]=React.useState('30'),[rest,setRest]=React.useState('5')
 const [busy,setBusy]=React.useState(false),[error,setError]=React.useState('')
 const now=useTick(1000,!!a&&!a.paused)
 const card=s.card
 const ready=!a&&card?.offered
 const hero=a?.hero||(ready?card.hero:who||(p.character==='xixi'?'xixi':solo[index]))
 const saveError=useSignal(duty.clockError)
 const minutes=index===3?Number(work):clocks[index][0],pause=index===3?Number(rest):clocks[index][1]
 const valid=Number.isInteger(minutes)&&minutes>=5&&minutes<=120&&Number.isInteger(pause)&&pause>=1&&pause<=30
 const left=a?remaining(a,now):60000*(ready?card.rest:valid?minutes:0)
 const name=ready?'专注完成':a?a.paused?'已暂停':a.type==='work'?'专注中':'休息中':clocks[index][2]
 async function act(op){
  setBusy(true);setError('')
  const ok=await duty.timer(op,{id:a?.id??card?.id,hero,work:minutes,rest:pause})
  if(!ok)setError('状态已变化，请检查计时器。')
  setBusy(false)
 }
 const action=(op,label,primary=false)=>btn(label,()=>act(op),primary?'dq-main':'dq-button',{disabled:busy||!s.loaded||(op==='start'&&!valid)})
 const pose=ready?'star':a?.type==='rest'?'tea':({phoebe:'work4',nuo:'work1',ai:'work7',yaya:'work2',xixi:'work2'})[hero]
 return h('section',{className:'dq-paper dq-clock'+(mini?' dq-mini':'')},
   h('div',{className:'dq-between'},h('h3',null,name),mini?btn('专注钟  ›',()=>duty.navigate('focus'),'dq-link'):h('small',null,castName[hero]+' 陪你')),
   h('div',{className:'dq-dial'},h('div',null,h('strong',null,displayTime(left)),
      h('small',null,ready?'下一步 · 休息':a?a.type==='work'?'完成后休息 '+a.rest+' 分钟':'休息后手动开工':'专注 '+minutes+'  /  休息 '+pause+' 分钟')),
      pic(p,hero,pose,'dq-timer-art')),
   a&&h('progress',{max:1,value:Math.max(0,1-left/(a[a.type]*60000))}),
   !a&&!ready&&!mini&&h('div',{className:'dq-stack'},
    h('div',{className:'dq-tabs'},...clocks.map(([w,r,label],i)=>btn(i===3?label:w+' / '+r,()=>setIndex(i),'',{key:i,'aria-pressed':i===index}))),
    h('label',{className:'dq-between'},'计时角色',h(Select,{label:'计时角色',value:hero,on:setWho,items:solo.map(n=>[n,castName[n]])})),
    index===3&&h('div',{className:'dq-flex'},
      h('label',null,'专注 ',h('input',{type:'number',min:5,max:120,value:work,onChange:e=>setWork(e.target.value)})),
      h('label',null,'休息 ',h('input',{type:'number',min:1,max:30,value:rest,onChange:e=>setRest(e.target.value)}))),
    !valid&&h('small',{role:'alert'},'请输入整数分钟，专注 5–120，休息 1–30。')),
   h('div',{className:'dq-flex dq-controls'},a?h(React.Fragment,null,
     a.paused?action('resume','继续',true):action('pause','暂停',true),
     action('stop',a.type==='rest'?'跳过休息':'提前结束')):ready?h(React.Fragment,null,action('rest','开始休息',true),action('skip','跳过休息')):action('start',mini?'开始 25 分钟':'开始专注',true)),
   !mini&&h('small',null,'仅计入完整专注。暂停与结束后恢复当前外观，休息结束不会自动开工。'),
   (saveError||error)&&h('p',{role:'alert'},saveError||error,
    saveError&&a&&!a.paused&&left===0&&btn('重新结算',()=>act('settle'),'dq-link',{disabled:busy})))
}
function Focus(){
 const state=useLocal(),p=useDisplay()
 return h('div',{className:'dq-columns'},h('div',{className:'dq-stack'},h(Clock),h(JournalLink),h(Stats,{state})),
    state.card?h(Lazy,{part:'card'}):h('section',{className:'dq-paper dq-empty'},
    pic(p,'yaya','work7','dq-idle'),h('h2',null,'今日纪念卡'),h('p',null,'完成一次专注，留下你的第一张卡片。')))
}

function Data(){
 const s=useLocal(),p=useDisplay()
 const [ask,setAsk]=React.useState(null),[msg,report]=React.useState(''),[busy,lock]=React.useState(false)
 const items=[
  ['focus','专注与计时',s.stats.minutes+' 分钟 · '+s.stats.rounds+' 次'],
  ['birds','观鸟相片',s.book.total+' 张',s.book.rev],['bookmark','明日书签',s.hasBookmark?'已保存':'空白',s.bookmarkRev],
  ['templates','提示词与收藏',s.templates.length+' 个本机编辑'],['favorites','表情和角色收藏',s.favorites.length+s.heroes.length+' 个'],
  ['looks','个人搭配',s.looks.length+' / 8'],['badges','纪念章',Object.keys(s.badges).length+' / '+medalList.length]]
 async function clear(key,label){
  lock(true)
  try{
   const ok=key==='birds'?await local.clearPhotos(ask.rev):
    key==='bookmark'?await local.writeBookmark('',ask.rev):await local.update(state=>clearLocal(state,key))
   report(ok===false?'记录已变化，请核对后重试。':label+'已清除')
  }catch{report('清除失败，请重试')}
  setAsk(null);lock(false)
 }
 return h('div',{className:'dq-stack'},
  h('section',{className:'dq-paper'},h('h2',null,'本机数据'),h('p',null,'记录仅在当前客户端、当前来源可用。专注日记录保留 90 天。清除专注会停止计时，保留相片和书签。'),
   ...items.map(([key,label,value,rev])=>h('div',{key,className:'pb-pref dq-record'},h('span',null,label,' · ',value),
    ask?.key===key?h('div',{className:'dq-flex'},btn('取消',()=>setAsk(null),'dq-button',{disabled:busy}),
      btn('确认清除',()=>clear(key,label),'dq-main',{disabled:busy})):
      btn('清除',()=>{setAsk({key,rev});report('')},'dq-button',{'aria-label':'清除'+label,disabled:busy||!s.loaded}))),
   h('p',{role:'status'},msg)),
  h('section',{className:'dq-paper dq-stack'},h('h3',null,'回退到 v3 前'),
   h('p',null,'先备份本机资料与外观，关闭其他窗口，结束计时，切换到旧版角色并固定值班。v3 看不到观鸟手帐和书签，卸载插件不会自动清除本机数据。'),
   h('small',null,s.clock?'请先结束计时。':p.rotation!=='fixed'||['xixi','quintet'].includes(p.character)?'请先在主题工坊选择旧版角色并固定值班。':'已使用旧版角色与固定值班，当前无计时。')))
}
function View({useTheme}){
 const tab=useSignal(duty.tab),p=useDisplay(),s=useLocal()
 const tabs=modes.filter(([k])=>k==='desk'?p.room:k==='focus'?p.clock:k==='birds'?p.journal:k==='prompts'?p.toolbox:k==='album'?p.collect:true)
 const current=tabs.some(([k])=>k===tab)?tab:tabs[0][0]
 React.useEffect(()=>{duty.mark('entry');return ()=>duty.tab.set('desk')},[])
 return h('div',{className:'dq dq-room'},
  h('header',{className:'dq-header'},btn('‹  会话',back,'dq-button'),h('h1',null,'五人值班室'),
   h('nav',{className:'dq-tabs','aria-label':'值班室导航'},...tabs.map(([key,label])=>btn(label,()=>duty.tab.set(key),'',{key,'aria-pressed':key===current})))),
  h('div',{className:'dq-scroll',key:current},h('div',{className:'dq-page'},
    s.temporary&&h('p',{role:'status',className:'dq-warning'},'本机存储不可用。当前为临时模式，关闭窗口后记录将丢失。'),
    current==='desk'?h(Dashboard):current==='focus'?h(Focus):current==='data'?h(Data):h(Lazy,{part:current,useTheme}))))
}
