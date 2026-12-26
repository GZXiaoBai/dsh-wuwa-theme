// Only pointer events received by this button are observed. The current
// gesture is ephemeral. Commit normalized position once on release.
const sizes={small:66,normal:100,large:144}
const clamp=(x,min,max)=>Math.max(min,Math.min(x,max))
function place(w,h,size,x=.98,y=.88){
  const d=Math.min(size,Math.max(32,Math.min(w,h)-24))
  const dx=Math.max(1,w-d-24),dy=Math.max(1,h-d-55)
  return {left:12+Math.round(clamp(x,0,1)*dx),top:38+Math.round(clamp(y,0,1)*dy),d,dx,dy}
}
function drop(left,top,area,snap=true){
  let x=clamp((left-12)/area.dx,0,1)
  const y=clamp((top-38)/area.dy,0,1)
  if(snap&&Math.min(x,1-x)*area.dx<28)x=x<.5?0:1
  return {x,y}
}
// Resolve against the measured editor, including the command strip. If
// even the compact pose cannot fit, get out of the way until layout changes.
function safePlace(w,h,size,x,y,blocked){
 for(const side of [size,46]){
   const a=place(w,h,side,x,y)
   const xs=[a.left],ys=[a.top]
   for(const r of blocked){
     xs.push(Math.floor(r.left-a.d-14),Math.ceil(r.right+14))
     ys.push(Math.floor(r.top-a.d-18),Math.ceil(r.bottom+28))
   }
   let winner,cost=Infinity
   for(const left of xs)for(const top of ys){
     if(left<12||left>12+a.dx||top<38||top>38+a.dy)continue
     if(blocked.some(r=>left+a.d+12>r.left&&left-10<r.right&&top+a.d+10>r.top&&top-23<r.bottom))continue
     const distance=Math.hypot(left-a.left,top-a.top)
     if(distance<cost){cost=distance;winner={...a,left,top}}
   }
   if(winner)return winner
 }
 return {...place(w,h,46,x,y),hidden:true}
}
function useAvoidance(){
 const [zones,setZones]=React.useState([])
 React.useLayoutEffect(()=>{
   const selector='[data-composer-card]'
   let scheduled=0,prev='',cards=[]
   function measure(){
     scheduled=0
     const nodes=[...document.querySelectorAll(selector)]
     if(nodes.length!==cards.length||nodes.some((v,i)=>v!==cards[i])){
       cards=nodes;obs.disconnect()
       for(const el of cards){
         obs.observe(el)
         if(el.parentElement)obs.observe(el.parentElement)
       }
     }
     const next=cards.map(el=>el.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight)
       .map(r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom}))
     const key=JSON.stringify(next)
     if(prev!==key){prev=key;setZones(next)}
   }
   function schedule(){if(!scheduled)scheduled=requestAnimationFrame(measure)}
   const obs=new ResizeObserver(schedule)
   const nodes=new MutationObserver(records=>{
     if(cards.some(el=>!el.isConnected))return schedule()
     for(const rec of records)for(const el of rec.addedNodes){
       if(el.nodeType===1&&(el.matches(selector)||el.querySelector(selector)))return schedule()
     }
   })
   nodes.observe(document.body,{subtree:true,childList:true})
   window.addEventListener('resize',schedule)
   document.addEventListener('transitionend',schedule)
   measure()
   return ()=>{nodes.disconnect();obs.disconnect();cancelAnimationFrame(scheduled)
     window.removeEventListener('resize',schedule);document.removeEventListener('transitionend',schedule)}
 },[])
 return zones
}
const voice={
 phoebe:['帽子先借你戴一会儿。','够到上面那颗星了吗？','再高一点就能摘到云了！','谢谢你的海盐饼干！','写完这行，我就趴一小会儿。','海风和你都刚刚好。'],
 nuo:['侦探的发型要乱掉啦……','轻一点，放大镜会晃。','这里可以看到所有线索！','热可可要多加两粒棉花糖。','让我听完这个休止符。','找到啦！原来你在这里。'],
 ai:['信号收到，心跳加一！','三、二、一，发射！','当前位置，云层以上。','补给收讫，星际航行继续！','正在切换至省电模式。','星星寄来一封信，收件人是你！'],
 yaya:['小熊也想被摸摸。','这是升降舞台吗？','嘘，我看见了幕布后面的月亮。','谢幕礼物？我分小熊一半。','幕间休息，请保管好我的台本。','再来一遍？这次你当主角。'],
 xixi:['那是我的辫子，不是橘子梗！','等等，我的相机还没挂稳！','原来小鸟是从这里看我的！','橘橘宝收到一颗橘橘。','别动……有只鸟在我梦里。','你一笑，我就忘了按快门。']
}
const snacks={phoebe:'海盐饼干',nuo:'热可可',ai:'星星糖',yaya:'奶油蛋糕',xixi:'小橘子'}
const treats={phoebe:'tea',nuo:'work2',ai:'love',yaya:'work1',xixi:'work1'}
const rankName=['初次见面','熟悉的搭档','形影不离','最佳拍档']
const steps=[0,8,30,80]
function bounds(){
 return {w:window.innerWidth,h:window.innerHeight}
}
function Watch({clock}){
 const now=useTick(1000,!clock.paused)
 return h('span',{className:'qp-watch'},clock.paused?'暂停':clock.type==='work'?'专注':'休息',' ',displayTime(remaining(clock,now)))
}
function View(){
 const s=useLocal(),p=useDisplay(),rows=useSignal(duty.queue)
 const {write,locked}=useEditor()
 const [menu,toggle]=React.useState(false),[bubble,say]=React.useState(null)
 const [viewport,resize]=React.useState(bounds),[holding,lift]=React.useState('')
 const [confirm,ask]=React.useState(false),[message,notify]=React.useState('')
 const areaRef=React.useRef(null),pointer=React.useRef(null),timeout=React.useRef(null)
 const memo=React.useRef({time:0,chain:0}),frame=React.useRef(null)
 const set=s.pet||{},app=petAppearance(p,s),ch=app.character
 const clock=p.clock&&s.clock,compact=set.fold||p.calm||p.density==='quiet'
 const day=dayKey(),today=set.day===day?set.daily||0:0
 const score=set.care?.[ch]||0,level=steps.filter(v=>score>=v).length-1
 const w=viewport.w,hgt=viewport.h
 const zones=useAvoidance()
 const area=safePlace(w,hgt,compact?50:Math.min(w<550?72:150,sizes[app.size]),set.x,set.y,zones)
 const [landing,land]=React.useState(null)
 const display=landing||area
 const sleeping=set.sleep===ch,follow=set.react!==false
 const job=follow&&rows[0]?.type
 const status=job==='ask'?'等你确认':job==='oops'?'有失败提醒':job==='typing'?'工作中':job==='mail'?'有新消息':sleeping?'小憩中':'在身边'
 const pose=job|| (sleeping?'nap':clock&&follow?'book':(['peek','hello','tea','book'])[new Date().getHours()%4])
 const silent=set.silent||p.calm||!p.dialogue||!p.bubbles
 const expr=holding||bubble?.face||pose
 const group=expr==='daily'||expr==='meeting'||expr==='snack'||expr==='home'
 function update(patch,points=0){
   return local.update(d=>{
     const prev=d.pet||{},next={...prev,...patch}
     if(points){
       next.care={...prev.care,[ch]:Math.min(9999,(prev.care?.[ch]||0)+points)}
       next.day=day;next.daily=(prev.day===day?prev.daily||0:0)+1
     }
     d.pet=next
   }).catch(()=>notify('没有保存成功，请重试'))
 }
 function react(face,text,mark='✦',ms=2850){
   clearTimeout(timeout.current)
   say({face,text,mark,key:Date.now()})
   timeout.current=setTimeout(()=>say(null),ms)
 }
 function act(key){
   toggle(false);ask(false)
   const v=voice[ch]
   if(key==='pat'){
     const t=performance.now(),a=memo.current
     a.chain=t-a.time<900?a.chain+1:1;a.time=t
     if(sleeping){react('gasp','唔……几点了？');update({sleep:''},1);return}
     const turn=a.chain%5
     react(['star','love','peek','gasp','pout'][turn],['好啦好啦，换我摸摸你！',v[0],v[5],'哎呀！再摸就要起静电了。','头发都翘起来啦。'][turn],turn===1?'♥':'✦')
   }
   if(key==='feed')react(treats[ch],v[3],'♡')
   if(key==='talk'){
     const k=(set.chat||0)%5
     react(['idea','typing','book','tea','star'][k],[v[5],'手腕放松一点。今天先做好一小步。',s.hasBookmark&&p.journal?'明日书签里有你留的话。':'最想留到明天的是哪件事？','喝口水吧，我陪你。',v[0]][k],'♪',4300)
     update({chat:k+1,sleep:''},1);return
   }
   if(key==='sleep'){
     react(sleeping?'gasp':'nap',sleeping?'伸个懒腰，回来啦！':v[4],sleeping?'✦':'☾')
     update({sleep:sleeping?'':ch},1);return
   }
   if(key==='photo'){
     const n=(set.shot||0)%4
     react(['daily','meeting','snack','home'][n],['挤一挤，全员到齐！','地图展开！下一站去哪儿？','猜猜谁偷吃了草莓？','下班前的最后一张。'][n],'✧',4800)
     update({shot:n+1,sleep:''},1);return
   }
   update({sleep:''},key==='feed'?2:1)
 }
 function clearDrag(){
   clearTimeout(pointer.current?.wait)
   cancelAnimationFrame(frame.current)
   pointer.current=null
   lift('')
   const el=areaRef.current
   if(el)delete el.dataset.low
   if(el)for(const v of ['--qx','--qy','--tail','--reach','--talk-x'])el.style.removeProperty(v)
 }
 React.useEffect(()=>{
   const resized=()=>{clearDrag();resize(bounds());toggle(false)}
   const blurred=()=>{clearDrag();toggle(false)}
   window.addEventListener('resize',resized)
   window.addEventListener('blur',blurred)
   return ()=>{window.removeEventListener('resize',resized);window.removeEventListener('blur',blurred)
    clearTimeout(pointer.current?.wait);cancelAnimationFrame(frame.current);clearTimeout(timeout.current)}
 },[])
 React.useEffect(()=>{
   if(!menu)return
   const away=e=>{if(!areaRef.current?.contains(e.target))toggle(false)}
   document.addEventListener('pointerdown',away,true)
   return ()=>document.removeEventListener('pointerdown',away,true)
 },[menu])
 function down(e){
   if(e.button!==0||!e.isPrimary||pointer.current)return
   e.preventDefault()
   toggle(false);say(null);ask(false);notify('')
   const g={id:e.pointerId,x:e.clientX,y:e.clientY,left:area.left,top:area.top,at:performance.now()}
   pointer.current=g
   areaRef.current.style.setProperty('--qx',area.left+'px')
   areaRef.current.style.setProperty('--qy',area.top+'px')
   e.currentTarget.setPointerCapture(e.pointerId)
   g.wait=setTimeout(()=>{if(pointer.current===g){g.held=true;lift('love')}},480)
 }
 function move(e){
   const g=pointer.current
   if(!g||g.id!==e.pointerId)return
   const dx=e.clientX-g.x,dy=e.clientY-g.y
   if(!g.drag&&Math.hypot(dx,dy)<5)return
   g.drag=true
   clearTimeout(g.wait)
   g.dx=dx;g.dy=dy
   if(frame.current!=null)cancelAnimationFrame(frame.current)
   frame.current=requestAnimationFrame(()=>{
     if(pointer.current!==g||!areaRef.current)return
     const pos=drop(g.left+g.dx,g.top+g.dy,area,false)
     const el=areaRef.current
     const left=Math.round(pos.x*area.dx+12),top=Math.round(pos.y*area.dy+38)
     el.style.setProperty('--qx',left+'px')
     el.style.setProperty('--qy',top+'px')
     el.style.setProperty('--tail',Math.atan2(-g.dy,-g.dx)+'rad')
     el.style.setProperty('--reach',Math.min(88,Math.hypot(g.dx,g.dy)*.35)+'px')
     el.style.setProperty('--talk-x',clamp(area.d/2,98-left,w-98-left)+'px')
     el.dataset.low=String(top<112)
     lift(pos.y<.22?'star':Math.abs(g.dx)>w*.32?'pout':'gasp')
   })
 }
 function up(e){
   const g=pointer.current
   if(!g||g.id!==e.pointerId)return
   const drag=g.drag,dx=e.clientX-g.x,dy=e.clientY-g.y
   const spot=drop(g.left+dx,g.top+dy,area,set.snap!==false)
   const long=g.held
   const speed=Math.hypot(dx,dy)/Math.max(1,performance.now()-g.at)
   clearDrag()
   if(!drag&&!long){act('pat');return}
   if(!drag){
     react('love','抱够了，接下来换我陪你。','♥')
     update({sleep:''},2);return
   }
   const edge=spot.x===0||spot.x===1
   react(speed>1.25?'gasp':edge?'peek':'star',speed>1.25?'呼，刚才是不是飞起来了？':edge?'就靠在这儿等你。':spot.y<.22?'云朵也变小了！':'稳稳落地。','✦')
   const target=safePlace(w,hgt,area.d,spot.x,spot.y,zones)
   land(target)
   update({...drop(target.left,target.top,target,false),sleep:''},1).finally(()=>land(null))
 }
 function keys(e){
   if(e.key==='Escape'){toggle(false);say(null);return}
   const delta={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
   if(!delta)return
   e.preventDefault();e.stopPropagation()
   const step=e.shiftKey?72:18
   update(drop(area.left+delta[0]*step,area.top+delta[1]*step,area,false))
 }
 function choose(patch){say(null);notify('');ask(false);update(patch)}
 const groupWidth=Math.min(244,w-20)
 const anchor=clamp(area.left+area.d/2-groupWidth/2,10,w-groupWidth-10)
 const speech=holding?voice[ch][holding==='star'?2:1]:bubble?.text
 const menuW=Math.min(w-18,304),menuH=Math.max(100,Math.min(460,hgt-58))
 const mx=clamp(area.left+area.d/2<w/2?area.left+area.d+8:area.left-menuW-8,9,w-menuW-9)
 const my=clamp(area.top+area.d-menuH,38,hgt-menuH-9)
 const open=()=>{toggle(!menu);say(null);ask(false);notify('')}
 const b=(text,fn,title,pressed)=>btn(text,fn,'qp-choice',{'aria-label':title||text,'aria-pressed':pressed,title:title||text})
 const settings=(name,vals,active,fn)=>h('div',{className:'qp-row'},h('b',null,name),...vals.map(([v,label])=>btn(label,()=>fn(v),'qp-choice',{key:v,'aria-pressed':v===active})))
 function goto(page){toggle(false);duty.navigate(page)}
 if(!s.loaded||area.hidden)return null
 return h('section',{ref:areaRef,'aria-label':'五人桌宠',className:'dq qp-pet','data-art':app.style,'data-lift':holding||undefined,
   style:{left:display.left,top:display.top,'--qd':area.d+'px','--talk-rest':clamp(area.d/2,98-display.left,w-98-display.left)+'px'},'data-down':display.top<112,onKeyDown:e=>{if(e.key==='Escape'){toggle(false);ask(false);say(null)}}},
   !menu&&!silent&&speech&&h('span',{className:'qp-speech',role:'status',style:{maxWidth:Math.min(184,w-24)}},speech),
   h('button',{type:'button',className:'qp-pick','aria-label':castName[ch]+'桌宠 · 摸头或拖动',title:castName[ch]+' · '+status+'。轻点摸头，长按拥抱，拖动换位置，右键打开口袋。',
     onPointerDown:down,onPointerMove:move,onPointerUp:up,onLostPointerCapture:()=>{if(pointer.current)clearDrag()},onPointerCancel:clearDrag,
     onClick:e=>{if(e.detail===0)act('pat')},onKeyDown:keys,onContextMenu:e=>{e.preventDefault();open()}},
     group?h('span',{className:'qp-party',style:{left:anchor-area.left,width:groupWidth}},pic(p,'quintet',expr,'',app.style)):pic(p,ch,expr,'qp-art',app.style),
     holding&&h('span',{className:'qp-grip'},holding==='love'?'♥':'✧'),
     holding&&p.motion&&!p.calm&&h('span',{className:'qp-tail','aria-hidden':true}),
     !holding&&!menu&&bubble&&p.motion&&!p.calm&&h('span',{className:'qp-spark',key:bubble.key},bubble.mark),
     !menu&&!holding&&clock&&follow&&!set.fold?h(Watch,{clock}):!menu&&job&&follow&&h('span',{className:'qp-dot','aria-label':status},job==='ask'?'?':job==='oops'?'!':job==='mail'?'✉':'…')),
   btn('···',open,'qp-more',{'aria-label':'桌宠口袋',title:'桌宠口袋','aria-expanded':menu}),
   menu&&h('div',{className:'qp-pocket',role:'group','aria-label':'桌宠口袋选项',style:{left:mx,top:my,width:menuW,maxHeight:menuH}},
    h('div',{className:'qp-title'},h('div',null,h('strong',null,castName[ch]),h('small',null,'　'+rankName[level])),btn('×',()=>toggle(false),'qp-close',{'aria-label':'关闭口袋'})),
    h('div',{className:'qp-meter'},h('span',{style:{width:(level===3?100:100*(score-steps[level])/(steps[level+1]-steps[level]))+'%'}})),
    h('small',null,'♥ '+score+'　·　今日互动 '+today+' 次　·　'+status),
    h('div',{className:'qp-faces'},...solo.map(c=>btn(pic(p,c,'hello','',app.style),()=>choose({character:c,sleep:''}),'qp-choice',{key:c,'aria-label':'召唤'+castName[c],title:castName[c],'aria-pressed':c===ch}))),
    h('div',{className:'qp-act'},b('摸摸头',()=>act('pat')),b('喂'+snacks[ch],()=>act('feed')),b('聊一句',()=>act('talk')),b(sleeping?'叫醒':'打个盹',()=>act('sleep')),b('喊大家',()=>act('photo')),
     b(set.fold?'展开':'缩小',()=>{choose({fold:!set.fold});toggle(false)})),
    settings('画风',[['auto','跟随'],['sticker','手帐'],['pixel','像素']],set.style||'auto',v=>choose({style:v})),
    settings('大小',[['small','小'],['normal','中'],['large','大']],app.size,v=>choose({size:v,fold:false})),
    h('div',{className:'qp-row'},b('随主题换人',()=>choose({character:'',sleep:''}),null,!set.character),b('靠边',()=>choose({snap:set.snap===false}),null,set.snap!==false),b('安静',()=>choose({silent:!set.silent}),null,!!set.silent),b('状态',()=>choose({react:set.react===false}),null,follow)),
    h('div',{className:'qp-row'},p.room&&p.clock&&b('专注钟',()=>goto('focus')),p.room&&p.journal&&b('观鸟手帐',()=>goto('birds')),b('导出外观',()=>exportPet(p,s))),
    h('div',{className:'qp-bottom'},
     btn(confirm?'确认重置':'重置桌宠',()=>{if(!confirm){ask(true);return}local.update(data=>{data.pet={}}).then(()=>{say(null);toggle(false)}).catch(()=>notify('未能重置'))},'dq-link'),
     btn('收起桌宠',async()=>{if(!await write('pet',false))notify('未能关闭，请在主题工坊重试')},'dq-link',{disabled:locked})),
    h('small',{role:'status'},message||(confirm?'将清除五位的亲密度与位置，保留其他资料。':s.temporary?'临时模式，关闭窗口后记录会消失。':'长按拥抱，方向键可微调位置。'))))
}
