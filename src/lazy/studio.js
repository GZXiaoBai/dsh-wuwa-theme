const knobs=[
 ['rotation','今日值班',[['fixed','固定值班'],['daily','每日轮换'],['random','每日随机']]],
 ['portraitSize','角色大小',[['small','小'],['normal','标准'],['large','大']]],
 ['texture','背景纹理',[['theme','角色专属'],['none','无'],['dots','点阵'],['grid','方格']]],
 ['alerts','会话提醒',[['all','全部提醒'],['important','仅重要'],['off','静默']]],
]
const options3=[['avatars','角色头像'],['props','装饰道具'],['bubbles','对话气泡'],['icons','专属图标'],['windows','代码窗口'],['companion','侧栏陪伴区'],['reading','代码阅读模式']]
const features3=[['room','值班室入口'],['clock','专注钟'],['toolbox','提示词工具箱'],['collect','纪念册与集章'],['journal','观鸟手帐与书签']]
const colors=[['original','原色','var(--pb-blue)'],['ocean','海蓝','#2473dd'],['rose','樱粉','#da467d'],['mint','薄荷','#10a386'],['amber','琥珀','#e19700'],['violet','紫罗兰','#874dd2'],['custom','自定义','']]
const labels={typing:'工作中',ask:'等待确认',mail:'有新消息',oops:'失败未读',idle:'空闲'}
function Native({p,live,locked,write}){
 const state=useSignal(nativePet.link)
 const {phase,reason,state:data}=state
 const [note,report]=React.useState('')
 const visible=phase==='linked',web=!nativePet.desktop
 const title={off:'已关闭',unsupported:'桌面版可用',linked:'已联动',starting:'正在连接',follower:'其他窗口已连接',error:state.retry?'重新连接中':'未连接'}[phase]
 const error={package:'桌宠文件不完整，请重新安装完整插件。',denied:'本机桌面身份未确认，请从 Harness 桌面版打开。',unsupported:'当前系统暂不支持系统桌宠。',config:'无法保存设置，请在工坊重新关闭。',timeout:'桌宠启动超时，请检查系统提示。',launch:'系统未能启动桌宠，请检查本机应用运行权限。'}[reason]
 const available=data||live
 const status=data&&[castName[data.character],data.style==='pixel'?'像素':'手帐',data.dark?'深色':'浅色',labels[data.status],data.clock?(data.clock.paused?'已暂停':data.clock.type==='rest'?'休息中':'专注中'):'',data.quiet?'安静':''].filter(Boolean).join(' · ')
 async function toggle(){
   report('')
   if(!await write('systemPet',!p.systemPet))report('未能保存开关')
 }
 return h('section',{className:'dq-paper dq-native','data-link':phase},
   h('div',{className:'dq-native-top'},
     pic(live,available.character,isTeam(available.character)?'daily':data?.status&&data.status!=='idle'?data.status:'work3','dq-native-pic',available.style),
     h('div',{className:'dq-native-meta'},
       h('div',{className:'dq-flex'},h('h3',null,'系统桌宠'),h('span',{className:'dq-native-state',role:'status'},title)),
       h('small',null,web?'Web 版可用下方的窗口桌宠。在本机桌面版可直接开启系统悬浮。':
         status||'切到其他软件也能看见搭档。自动跟随角色、画风、工作状态与专注钟。')),
     !web&&btn(p.systemPet?'关闭系统桌宠':'开启系统桌宠',toggle,p.systemPet?'dq-button':'dq-main',{disabled:locked})),
   !web&&p.systemPet&&h('div',{className:'dq-native-details'},
     h('div',{className:'dq-between'},
       h('div',{className:'dq-flex'},h('b',null,'桌宠大小'),h('div',{className:'dq-tabs'},...['auto','small','normal','large'].map((v,i)=>btn(['跟随主题','小','中','大'][i],()=>write('systemSize',v),'',{key:v,disabled:locked,'aria-pressed':p.systemSize===v})))),
       h('label',{className:'pb-pref'},'安静陪伴',h('input',{type:'checkbox',role:'switch',checked:p.systemQuiet,disabled:locked,onChange:e=>write('systemQuiet',e.target.checked)}))),
     h('div',{className:'dq-between'},
       h('small',null,phase==='error'?error||'请检查桌宠是否被系统关闭，或切换到窗口桌宠。':'右键桌宠或使用系统菜单，切换外观、找回位置、暂停或继续专注。'),
       visible?btn('找回系统桌宠',async()=>report(await nativePet.recover()?'已请求回到主屏':'未能找回，请重新连接'),'dq-link'):phase==='error'&&btn('重新连接',nativePet.retry,'dq-button'))),
   !web&&h('small',null,p.systemPet?'只传外观、工作状态和计时信息。关闭或退出 Harness 后随之退出。':'内含 macOS 和 Windows 桌宠。开启后随 Harness 启动，无需另装。'),
   note&&h('small',{role:'status'},note))
}
function View({compact=false,useTheme}){
 const {prefs:p,locked,write,note}=useEditor(),s=useLocal(),live=useDisplay()
 const [value,color]=React.useState(p.customColor),[name,rename]=React.useState(''),[editing,edit]=React.useState(null)
 const [msg,tell]=React.useState(''),[deleting,ask]=React.useState('')
 const input=React.useRef(null)
 const systemActive=useSignal(nativePet.link).phase
 const system= nativePet.desktop&&p.systemPet&&['starting','linked','follower'].includes(systemActive)
 React.useEffect(()=>color(p.customColor),[p.customColor])
 function switcher([key,label]){
  const busy=!!s.clock&&['clock','room'].includes(key)
  return h('label',{key,className:'pb-pref'},label,busy?'（计时中）':'',
   h('input',{type:'checkbox',role:'switch',disabled:locked||busy,checked:p[key],
   onChange:e=>write(key,e.target.checked)}))
 }
 function row([key,label,items]){
  return h('div',{key,className:'pb-pref'},h('b',null,label),h('div',{className:'dq-tabs'},...items.map(([id,text])=>
   btn(text,()=>{if(key==='rotation')local.update(s=>{s.cover=null;s.offset=0}).catch(()=>{});write(key,id)},'',{key:id,'aria-pressed':p[key]===id,disabled:locked}))))
 }
 function step(){
   if(p.rotation==='fixed'){
     const next=solo[(solo.indexOf(p.character)+1)%solo.length]
     write('character',next)
   }else local.update(s=>{
     s.offset++
     const pool=p.rotation==='random'&&s.heroes.length>1?s.heroes:solo
     s.cover={hero:pool[(pool.indexOf(live.character)+1)%pool.length],date:dayKey(),rotation:p.rotation}
   }).catch(()=>tell('无法切换'))
 }
 async function save(){
   const label=name.trim()
   if(!label)return tell('请先为搭配命名。')
   try{
     await local.update(data=>{
       if(editing){
         const old=data.looks.find(x=>x.id===editing)
         if(!old)throw Error('该搭配已删除')
         old.name=label
       }else{
         if(data.looks.length>=8)throw Error('已存满 8 套，请先删除一套。')
         data.looks.push({id:crypto.randomUUID(),name:label,look:lookOf(p)})
         if(p.collect)earn(data,'look')
       }
     })
     edit(null);rename('');tell(editing?'名称已更新':'搭配已保存在本机')
   }catch(e){tell(e.message)}
 }
 function download(){
   const a=document.createElement('a')
   a.download='Quintet-v4.json'
   a.href=URL.createObjectURL(new Blob([JSON.stringify(lookOf(p),null,2)],{type:'application/json'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 async function upload(e){
   const file=e.target.files[0];e.target.value=''
   if(!file)return
   try{
     if(file.size>16384||!file.name.toLowerCase().endsWith('.json'))throw Error('请选择 16 KB 以内的 JSON')
     const look=parseLook(JSON.parse(await file.text()))
     if(await write('patch',look))tell('外观已导入')
     else tell('未能保存外观')
   }catch{tell('文件不符合 v3 或 v4 外观格式。未更改设置。')}
 }
 return h('div',{className:'dq dq-stack dq-studio'},
  h(Native,{p,live,locked,write}),
  h('section',{className:'dq-paper dq-studio-pet'},
     pic(live,petAppearance(live,s).character,'hello','dq-pet-sample',petAppearance(live,s).style),
     h('div',null,h('h3',null,'窗口桌宠'),h('small',null,'点一下摸头，长按抱起，拖到边缘贴靠。点「···」或右键打开口袋。')),
     h('div',{className:'dq-flex'},
       btn(system?'切到窗口桌宠':p.pet?'收起桌宠':'让桌宠出来',()=>system?write('patch',{pet:true,systemPet:false}):write('pet',!p.pet),system?'dq-button':'dq-main',{disabled:locked}),
       btn('导出桌宠外观',()=>exportPet(live,s),'dq-button'),
       p.pet&&!system&&btn('找回位置',()=>local.update(d=>{d.pet={...d.pet,x:.98,y:.89,fold:false}}).catch(()=>tell('未能找回')),'dq-link')),
     h('small',{className:'dq-pet-guide'},system?'系统桌宠已接班，窗口桌宠暂时收起。':'跟随 Harness 窗口。导出仅供旧版独立程序使用。')),
  !compact&&h('div',{className:'dq-paper'},h(Panel,{t:translate,useTheme,standalone:true})),
  h('section',{className:'dq-paper'},
    h('div',{className:'dq-between'},h('h2',null,'主题工坊'),h('small',null,'当前 · '+castName[live.character])),
    note&&h('p',{role:'status'},translate(note)),
    row(knobs[0]),
    h('div',{className:'dq-between dq-roster'},h('div',{className:'dq-flex'},...solo.map(ch=>
      btn(h(React.Fragment,null,pic(p,ch,'thumb','dq-tiny'),s.heroes.includes(ch)?'★':'☆'),()=>local.update(data=>{data.cover=null;toggleStar(data,'heroes',ch)}).catch(()=>tell('收藏失败')),'dq-button',{key:ch,'aria-pressed':s.heroes.includes(ch),'aria-label':'收藏角色'+castName[ch],title:castName[ch]}))),
      btn('换个人陪我',step,'dq-button',{disabled:locked})),
    h('small',null,'随机值班优先从已加星的角色中抽取，未收藏时从五人中抽取。直接点选角色会恢复固定值班。'),
    h('div',{className:'pb-pref'},h('b',null,'强调色'),h('div',{className:'dq-chips'},...colors.map(([key,title,hex])=>
      btn(h(React.Fragment,null,h('i',{style:{background:hex||value}}),title),()=>write(key==='custom'?'patch':'accent',key==='custom'?{accent:key,customColor:value}:key),'',{key,disabled:locked,'aria-pressed':p.accent===key})),
      h('input',{type:'color','aria-label':'自定义颜色',value,onChange:e=>color(e.target.value),disabled:locked}),
      btn('应用',()=>write('patch',{accent:'custom',customColor:value}),'dq-link',{disabled:locked}))),
    ...knobs.slice(1).map(row),
    h('div',{className:'pb-config'},h('div',{className:'pb-settings'},...options3.map(switcher))),
    h('h3',null,'功能开关'),h('div',{className:'pb-config'},h('div',{className:'pb-settings'},...features3.map(switcher))),
    !p.room&&h('small',null,'开启值班室入口后可使用完整工作台。')),
  h('section',{className:'dq-paper dq-stack'},
   h('div',{className:'dq-between'},h('h2',null,'我的搭配 · '+s.looks.length+' / 8'),
     h('div',{className:'dq-flex'},btn('导入 JSON',()=>input.current.click(),'dq-link',{disabled:locked}),btn('导出外观',download,'dq-link'),
       h('input',{type:'file',accept:'.json,application/json',hidden:true,ref:input,onChange:upload}))),
   h('div',{className:'dq-flex'},h('input',{value:name,placeholder:'搭配名称','aria-label':'搭配名称',maxLength:26,onChange:e=>rename(e.target.value)}),
     btn(editing?'确认改名':'保存当前搭配',save,'dq-main',{disabled:!s.loaded}),editing&&btn('取消',()=>{edit(null);rename('')},'dq-button')),
   msg&&h('p',{role:'status'},msg),
   ...s.looks.map(x=>h('div',{key:x.id,className:'dq-between'},
    h('strong',null,pic(x.look,x.look.character,selected(x.look),'dq-tiny'),x.name),
    h('div',{className:'dq-flex'},btn('使用',async()=>tell(await write('patch',parseLook(x.look))?'已应用 '+x.name:'保存失败'),'dq-link',{disabled:locked}),
    btn('改名',()=>{edit(x.id);rename(x.name)},'dq-link'),
    btn(deleting===x.id?'确认删除':'删除',async()=>{
     if(deleting!==x.id)return ask(x.id)
     try{await local.update(d=>{d.looks=d.looks.filter(v=>v.id!==x.id)})}catch{return tell('无法删除，请重试')}
     if(editing===x.id){edit(null);rename('')}ask('');tell('已删除')
    },'dq-link'))))))
}
