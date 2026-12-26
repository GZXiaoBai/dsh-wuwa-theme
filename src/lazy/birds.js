// The only inputs to the printable face are a bundled illustration and the
// fixed fields of a focus receipt. The private bookmark is never drawn.
const subjects=[
 ['枝头初见','你看，它在偷看我们呢。'],['溪边小憩','今天的水声也很适合发呆。'],
 ['蒲公英绒毛','一二三……啊，全都飞走了！'],['落日比翼','同路一段，也值得收进手帐。'],
 ['月夜守望','夜里飞得慢一点，也看得更清楚。'],['雪中来客','雪地里有一串小小的签名。'],
 ['只拍到尾巴','明明刚才还看着镜头的……'],['飞出画框','翅膀和快门，今天翅膀赢了。'],
 ['镜头起雾','别动，等我擦一下！'],['菲比探头','我数到二，菲比就先笑啦。'],
 ['娅娅躲镜头','藏好了吗？我已经看见你啦。'],['五人自拍','这次，谁也没有跑出画面。']
]
const pad=n=>String(n).padStart(2,'0')
const titleOf=photo=>subjects[photo.subject][0]
const numberOf=photo=>pad(photo.subject+1)
function shot(style,subject){
 try{return birdUrl(style,subject)||''}catch{return ''}
}
function drawFront(canvas,img,{subject,hero,day,work},style){
 const c=canvas.getContext('2d'),px=style==='pixel'
 c.imageSmoothingEnabled=!px
 function box(x,y,w,height,color){
   c.fillStyle=color;c.fillRect(x,y,w,height)
 }
 function text(value,x,y,sz,color,bold=600){
   c.font=bold+' '+sz+'px '+(px?'ui-monospace, monospace':'system-ui, "Microsoft YaHei", sans-serif')
   c.fillStyle=color;c.fillText(value,x,y,1000)
 }
 const ink='#40263a',accent='#993b14'
 box(0,0,1200,1060,px?'#fff3dd':'#fffaf1')
 // Pixel frames are 144 × 96. Give them an integer zoom inside the mat.
 const scale=px?Math.floor(1080/img.naturalWidth):0
 const width=scale?img.naturalWidth*scale:1080,height=scale?img.naturalHeight*scale:720
 const x=(1200-width)/2,y=(840-height)/2
 box(x-6,y-6,width+12,height+12,ink)
 c.drawImage(img,x,y,width,height)
 box(60,832,82,82,px?'#d9c9fa':'#ffe1b8')
 text(pad(subject+1),74,888,43,ink,800)
 text(subjects[subject][0],167,892,56,ink,750)
 text(subjects[subject][1],62,979,34,'#65445b',500)
 c.textAlign='right'
 text('XIXI  /  '+day.replaceAll('-','.'),1140,870,31,accent)
 text(castName[hero]+'  ·  '+work+' 分钟',1140,940,32,ink)
 c.textAlign='left'
}
function Photo({photo,remove,removing,turnOver,style,choose}){
 const [ready,setReady]=React.useState(false),[revision,retry]=React.useReducer(n=>n+1,0)
 const [error,report]=React.useState(''),[asking,ask]=React.useState(false)
 const canvas=React.useRef(null)
 React.useEffect(()=>{
   let live=true
   const img=new Image(),src=shot(style,photo.subject)
   setReady(false);report('')
   img.onerror=()=>{if(live)report('相片未加载，试试另一种画风。')}
   img.onload=()=>{
     if(!live)return
     try{drawFront(canvas.current,img,photo,style);setReady(true)}
     catch{report('暂时无法显示相片，请重试。')}
   }
   if(src)img.src=src
   else img.onerror()
   return ()=>{live=false;img.onerror=img.onload=null}
 },[photo.serial,style,revision])
 function download(){
   try{
     canvas.current.toBlob(blob=>{
       if(!blob){report('相片导出失败，请重试。');return}
       const a=document.createElement('a')
       a.download='Xixi-'+photo.day+'-'+photo.serial+'-'+style+'.png'
       a.href=URL.createObjectURL(blob);a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),30000)
     },'image/png')
   }catch{report('当前环境无法导出图片。')}
 }
 return h(React.Fragment,null,
   h('div',{className:'dq-between'},h('h3',null,titleOf(photo)),
     h('div',{className:'dq-tabs'},...styles.map(k=>btn(k==='pixel'?'像素':'手帐',()=>choose(k),'',{key:k,'aria-pressed':k===style})))),
   h('figure',{className:'pj-print','data-art':style},
     h('canvas',{ref:canvas,width:1200,height:1060,style:{visibility:ready?'visible':'hidden'},
       'aria-label':titleOf(photo)+'，'+photo.day+'，'+castName[photo.hero]+'陪你专注 '+photo.work+' 分钟'}),
     !ready&&h('div',{className:'pj-pending',role:'status'},error||'冲洗相片中…',error&&btn('重试',retry,'dq-button'))),
   h('div',{className:'dq-flex pj-actions'},
     btn('保存正面 PNG',download,'dq-main',{disabled:!ready}),
     btn('翻面 · 明日书签',turnOver,'dq-button')),
   h('div',{className:'dq-between'},
     h('small',{role:'status'},ready&&error?error:'只导出正面，移除相片也会保留书签。'),
     asking?h('div',{className:'dq-flex'},btn('取消',()=>ask(false),'dq-button'),
       btn('确认移除',()=>remove(photo),'dq-button',{disabled:removing})):
       btn('移除相片',()=>ask(true),'dq-link')))
}
function Back({close}){
 const s=useLocal(),p=useDisplay()
 const [note,setNote]=React.useState(null),[draft,edit]=React.useState('')
 const [message,tell]=React.useState(''),[busy,lock]=React.useState(false)
 const [confirm,ask]=React.useState(''),[readId,reload]=React.useReducer(n=>n+1,0)
 React.useEffect(()=>{
   let current=true
   lock(true);ask('');tell('')
   local.readBookmark().then(record=>{
     if(!current)return
     setNote(record);edit(record.text);lock(false)
     if(record.rev!==s.bookmarkRev)local.refresh()
   },()=>{if(current){lock(false);tell('读取失败，请重试。')}})
   return ()=>{current=false}
 },[readId])
 const stale=note&&s.bookmarkRev!==note.rev
 async function save(text){
   lock(true);ask('')
   try{
     const ok=await local.writeBookmark(text,note.rev,p.collect)
     if(!ok){tell('请重新载入，核对书签后再保存。');return}
     setNote({text,rev:note.rev+1});edit(text)
     tell(text?s.temporary?'仅保存在本窗口。':'书签已在本机保存。':'书签已清空。')
   }catch{tell('无法保存，请检查本机空间后重试。')}
   finally{lock(false)}
 }
 function leave(){
   if(note&&draft!==note.text&&confirm!=='discard')ask('discard')
   else close()
 }
 return h('section',{className:'pj-back dq-stack'},
   h('div',{className:'dq-between'},h('h3',null,'明日书签'),btn('翻回正面',leave,'dq-link',{disabled:busy})),
   h('p',null,'所有相片共用这条书签。下一轮专注会保留它，导出相片时不会带上。'),
   note&&h('label',{className:'dq-stack'},
     h('span',{className:'dq-between'},h('b',null,'下次从哪儿继续？'),h('small',null,draft.length+' / 280')),
     h('textarea',{rows:6,placeholder:'比如，先补上登录超时的测试…',value:draft,maxLength:280,
       autoComplete:'off',spellCheck:false,readOnly:busy||stale,onChange:e=>{edit(e.target.value);tell('');ask('')}})),
   stale&&h('p',{className:'dq-warning',role:'alert'},'另一窗口已修改或清空书签。请保留需要的草稿，再载入最新内容。'),
   (!note||stale)&&!busy&&btn('载入最新书签',reload,'dq-button'),
   note&&!stale&&h('div',{className:'dq-between'},
     btn('保存书签',()=>save(draft.trim()),'dq-main',{disabled:busy||!draft.trim()||draft.trim()===note.text}),
     note.text&&btn('清空书签',()=>ask('clear'),'dq-link',{disabled:busy})),
   confirm&&h('div',{className:'dq-flex'},btn('取消',()=>ask(''),'dq-button'),
    confirm==='discard'?btn('放弃编辑，翻回正面',close,'dq-button'):btn('确认清空',()=>save(''),'dq-button',{disabled:stale||busy})),
   h('small',{role:'status'},message||'仅在当前客户端和来源内共享。请勿填写账号、密钥或其他敏感信息。'))
}
function Frame({photo,select,selected,style}){
 const [failed,fail]=React.useState(false)
 const src=shot(style,photo.subject)
 return btn(h(React.Fragment,null,
   src&&!failed?h('img',{alt:'',src,loading:'lazy',onError:()=>fail(true),'data-art':style}):
     h('span',{className:'pj-glyph'},'№ '+numberOf(photo)),
   h('b',null,titleOf(photo)),
   h('small',null,photo.day.slice(5).replace('-','.')+' · '+photo.work+' 分钟')),
   select,'pj-frame',{'aria-pressed':selected})
}
function View(){
 const p=useDisplay(),s=useLocal(),book=s.book
 const [page,go]=React.useState(0),[chosen,pick]=React.useState(null),[turn,flip]=React.useState(false)
 const [edition,choose]=React.useState(null),viewer=React.useRef(null)
 const [data,set]=React.useState({}),[error,report]=React.useState(''),[busy,lock]=React.useState(false)
 const [loadId,reload]=React.useReducer(n=>n+1,0)
 const size=6,pages=Math.max(1,Math.ceil(book.total/size)),at=Math.min(page,pages-1)
 const rows=data.rev===book.rev&&data.page===at?data.rows:null
 const photo=rows?.find(f=>f.serial===chosen)||rows?.[0]
 React.useEffect(()=>{
   let current=true
   report('')
   local.listPhotos(at,size).then(values=>{
     if(current)set({rev:book.rev,page:at,rows:values})
   },()=>{if(current)report('未能翻开这一页。')})
   return ()=>{current=false}
 },[book.rev,at,loadId])
 async function remove(item){
   lock(true)
   try{
     if(!await local.removePhoto(item.serial))report('相片已变化，请重新载入。')
     pick(null)
   }catch{report('移除失败，请重试。')}
   finally{lock(false)}
 }
 function select(serial){
   pick(serial)
   viewer.current?.scrollIntoView({block:'nearest'})
 }
 const collected=book.counts.filter(n=>n>0).length
 return h('div',{className:'pj-book dq-stack'},
   h('section',{className:'pj-intro dq-between'},
     h('div',{className:'dq-flex'},p.avatars&&pic(p,'xixi','work3','pj-xixi'),
       h('div',null,h('small',{className:'pj-label'},"XIXI’S FIELD NOTES"),h('h2',null,'西西的观鸟手帐'),
         h('p',null,book.total?'已收好 '+book.total+' 张相片'+(s.hasBookmark?' · 有一条明日书签':''):'每完成一轮专注，自动收下一张插画。'))),
     h('div',{className:'pj-set'},
       h('div',{className:'dq-between'},h('b',null,'观鸟图鉴'),h('small',null,collected+' / '+subjects.length+' 种')),
       h('div',{className:'pj-stamps'},...book.counts.map((n,i)=>h('span',{key:i,'data-filled':!!n,
         title:n?subjects[i][0]+' · '+n+' 张':'待发现的题材 '+(i+1)},n?'✦':pad(i+1)))))),
   h('div',{className:'pj-spread'},
     h('section',{className:'pj-view dq-paper dq-stack',ref:viewer},turn?h(Back,{close:()=>flip(false)}):
       h(React.Fragment,null,
         photo?h(Photo,{key:photo.serial,photo,remove,removing:busy,style:edition||photo.style,choose,turnOver:()=>flip(true)}):
          h('div',{className:'pj-empty dq-empty'},
            p.avatars&&pic(p,'xixi','work2','pj-empty-art'),
            h('h3',null,book.total?error?'请重试':'载入中…':'第一张相片，留给下一轮专注'),
            !book.total&&h('p',null,p.clock?'选谁来陪你都可以。西西会在铃响后收好相片。':'在主题工坊开启专注钟，就能收到新相片。'),
            !book.total&&btn(p.clock?'去专注':'去主题工坊',()=>duty.tab.set(p.clock?'focus':'studio'),'dq-main')),
         !photo&&btn('翻面 · 明日书签',()=>flip(true),'dq-button pj-flip'))),
     h('section',{className:'pj-shelf dq-paper dq-stack'},
      h('div',{className:'dq-between'},h('h3',null,'相片簿'),h('small',null,'第 '+(at+1)+' / '+pages+' 页')),
      !book.total?h('div',{className:'pj-sheet'},...Array.from({length:6},(_,i)=>h('div',{key:i,className:'pj-vacant','aria-hidden':true},'№ '+pad(i+1)))):
        h('div',{className:'pj-sheet'},...(rows||[]).map(f=>h(Frame,{key:f.serial+f.style,photo:f,style:f.style,selected:photo===f,select:()=>select(f.serial)}))),
      error&&h('div',{role:'alert'},error,btn('重新载入',reload,'dq-link')),
      h('div',{className:'dq-between'},btn('上一页',()=>go(at-1),'dq-button',{disabled:at===0}),btn('下一页',()=>go(at+1),'dq-button',{disabled:at+1>=pages})),
      h('small',null,'首批 12 种题材集齐前不重复。换画风不会多算一张。'))))
}
