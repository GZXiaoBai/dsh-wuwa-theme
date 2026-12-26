// A closed drawing vocabulary: no host session, draft, user or workspace fields.
function View(){
 const state=useLocal(),p=useDisplay(),data=state.card
 const [style,setStyle]=React.useState(p.style)
 const [ready,setReady]=React.useState(false),[error,report]=React.useState('')
 const canvas=React.useRef(null)
 React.useEffect(()=>{
   if(!data)return
   let live=true
   setReady(false);report('')
   const img=new Image()
   img.onload=()=>{
     if(!live)return
     const c=canvas.current.getContext('2d'),px=style==='pixel'
     c.imageSmoothingEnabled=!px
     const [paper,accent,ink]=({
       phoebe:['#fff4cc','#ffc746','#1c3560'],nuo:['#eff7ea','#e57686','#622539'],
       ai:['#fff1f9','#80dbe9','#723454'],yaya:['#f4eafd','#bca2f9','#403266'],
       xixi:['#fff0da','#ffb465','#552858']
     })[data.hero]
     function box(x,y,w,h,r,fill){
       c.beginPath();c.roundRect(x,y,w,h,px?0:r);c.fillStyle=fill;c.fill()
     }
     function text(value,y,size,bold=700,color=ink){
       c.fillStyle=color;c.font=bold+' '+size+'px '+(px?'monospace':'"PingFang SC", sans-serif')
       c.textAlign='center';c.fillText(value,540,y,900)
     }
     box(0,0,1080,1350,0,paper)
     c.fillStyle=ink+'19'
     for(let y=16;y<1350;y+=36)for(let x=16;x<1080;x+=36)c.fillRect(x,y,4,4)
     box(65,70,950,1216,44,ink);box(57,55,950,1216,44,ink);box(65,63,934,1200,36,'#fffefa')
     box(98,96,866,640,35,paper)
     text('QUINTET    /    '+data.date.replaceAll('-',' . '),170,33)
     box(344,218,392,392,196,accent)
     if(px)c.drawImage(img,316,193,448,448)
     else c.drawImage(img,315,192,450,450)
     text(castName[data.hero]+'  ·  专注纪念',696,46)
     text(data.work+' 分钟',909,145)
     text('当日累计 '+data.minutes+' 分钟   /   第 '+data.rounds+' 次',993,40,500)
     box(188,1041,704,84,40,ink)
     text('✦   '+(data.work>=50?'耐心校对':data.rounds>=3?'三连音':'写完这行就睡')+'   ✦',1097,38,700,paper)
     text(['今天的这一行，值得一颗星。','休止符也是乐谱的一部分。','收到啦！又一颗星星亮了。','这一幕，辛苦你啦。','你看，等了好久的小鸟终于飞来啦。'][solo.indexOf(data.hero)],1206,37,500)
     setReady(true);duty.mark('photo')
   }
   img.onerror=()=>{if(live)report('插画加载失败，请切换画风重试。')}
   img.src=url(data.hero,style,['work7','work6','work3','work7','work3'][solo.indexOf(data.hero)])
   return ()=>{live=false}
 },[data?.id,style])
 function save(){
   try{
     canvas.current.toBlob(blob=>{
       if(!blob){report('卡片导出失败');return}
       const link=document.createElement('a')
       link.href=URL.createObjectURL(blob);link.download='Quintet-'+data.date+'.png'
       link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
     },'image/png')
   }catch{report('当前浏览器无法导出图片。')}
 }
 if(!data)return null
 return h('section',{className:'dq-paper dq-stack'},
  h('div',{className:'dq-between'},h('h2',null,'专注纪念卡'),
   h('div',{className:'dq-tabs'},...styles.map(k=>btn(k==='sticker'?'手帐':'像素',()=>setStyle(k),'',{key:k,'aria-pressed':k===style})))),
  h('canvas',{ref:canvas,width:1080,height:1350,className:'dq-canvas',style:{opacity:ready?1:0},'aria-label':'专注纪念卡预览'}),
  error&&h('p',{role:'alert'},error),btn('保存纪念卡 PNG',save,'dq-main',{disabled:!ready}))
}
