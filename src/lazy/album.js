// Tiny enamel pictograms in medalList order, drawn on a 20-unit grid.
const marks=[
 'M3 17V3H13V8M3 17H13V13M8 10H18M14 6L18 10 14 14',
 'M14 2A8 8 0 1 0 18 14Q6 18 14 2Z',
 'M5 8H15V13C15 19 5 19 5 13ZM6 8Q10 0 14 8M8 5L6 2M12 5L14 2M2 9L5 11M18 9L15 11M2 16L5 14M18 16L15 14',
 'M2 7Q10 -1 18 7M5 10Q10 5 15 10M8 13Q10 11 12 13M10 16V17',
 'M3 3H8V8H3ZM12 3H17V8H12ZM3 12H8V17H3ZM12 12H17V17H12Z',
 'M2 16V8H5V5H8V3H12V5H15V8H18V16H14V13H6V16ZM7 9V10M13 9V10',
 'M10 2A8 8 0 1 1 9.9 2M10 5V10L14 12',
 'M3 5H17V17H3ZM3 9H17M7 2V6M13 2V6M8 12H12L10 15',
 'M2 14H18M5 14A5 5 0 0 1 15 14M10 3V6M3 6L5 8M17 6L15 8M6 17H14',
 'M7 14V5L16 3V12M7 14A2.5 2.5 0 1 1 6.9 14M16 12A2.5 2.5 0 1 1 15.9 12',
 'M3 3H17M3 17H17M5 3C5 10 15 10 15 17M15 3C15 10 5 10 5 17',
 'M2 4Q7 3 10 6Q13 3 18 4V16Q13 15 10 18Q7 15 2 16ZM10 6V17',
 'M3 8H14V11Q14 17 9 17Q3 17 3 11ZM14 8C20 7 20 13 14 13M6 5V3M10 5V2',
 'M10 17C-5 8 6 0 10 7C14 0 25 8 10 17Z',
 'M10 2L18 10 10 18 2 10ZM10 7V13M7 10H13',
 'M4 5L9 10 4 15M11 15H17',
 'M3 17L4 12 14 2 18 6 8 16ZM11 5L15 9',
 'M3 14V6M10 14V10M17 14V5M1 6H5M8 10H12M15 5H19',
 'M2 6H8L10 9 12 6H18V15H12L10 12 8 15H2ZM10 9V12',
 'M2 6H6L8 3H12L14 6H18V17H2ZM10 8A3.5 3.5 0 1 1 9.9 8',
 'M10 1L12 7L19 7L14 11L16 18L10 14L4 18L6 11L1 7L8 7Z',
 'M3 3H17V17H3ZM3 7H17M3 13H17M6 3V7M14 3V7M6 13V17M14 13V17',
 'M5 2H15V18L10 14L5 18ZM8 6H12',
 'M1 5L5 7Q12 0 14 6L19 8L14 9Q14 18 3 16L6 13Z M11 6V6.2'
]
function Medal({entry,index,at}){
 const [key,name,detail]=entry
 const strokes=['#9e6022','#994363','#3468a1','#614180']
 const tones=['#ffda67','#ff9aae','#96daff','#c3a2fd']
 const n=4+index%5
 const form=Array.from({length:n*2},(_,i)=>{
   const a=i*Math.PI/n-Math.PI/2,r=i%2?14+Math.floor(index/5):20
   return [32+Math.cos(a)*r,30+Math.sin(a)*r].join(',')
 }).join(' ')
 return h('article',{className:'dq-medal','data-earned':!!at},
   h('svg',{width:70,height:78,viewBox:'0 0 64 74','aria-hidden':true},
    h('path',{d:'M15 42L8 70L23 64L28 72L32 52L38 72L45 64L56 70L49 42Z',fill:strokes[index%4]}),
    h('circle',{cx:32,cy:30,r:27,fill:tones[index%4],stroke:strokes[index%4],strokeWidth:3}),
    h('circle',{cx:32,cy:30,r:23,stroke:'white',strokeDasharray:'2 3',fill:'none'}),
    h('polygon',{points:form,fill:'#fffce3',stroke:strokes[index%4],strokeWidth:2,strokeLinejoin:'round'}),
    h('path',{d:marks[index],transform:'translate(22 20)',fill:'none',stroke:strokes[index%4],strokeWidth:2,strokeLinejoin:'round',strokeLinecap:'round'})),
   h('b',null,name),h('small',null,detail),h('small',null,at?dayKey(at):'待收集'))
}
function View(){
 const s=useLocal(),p=useDisplay()
 const {write,locked,note}=useEditor()
 const [ch,select]=React.useState(p.character),[kind,art]=React.useState(p.style)
 const [k,view]=React.useState(selected(p)),[mode,page]=React.useState('all'),[info,msg]=React.useState('')
 const poses=collection(ch)
 const label=name=>name.startsWith('work')?captions[solo.indexOf(ch)][Number(name.slice(4))]:translate(name)
 const fav=name=>s.favorites.includes(ch+'/'+name)
 async function star(name){
   try{await local.update(data=>{
     toggleStar(data,'favorites',ch+'/'+name)
     if(data.favorites.length)earn(data,'like')
     if(data.favorites.length>=5)earn(data,'five')
   })}catch{msg('收藏失败，请重试')}
 }
 const options=mode==='favorites'?poses.filter(fav):poses
 const saved=()=>{const key=portraitField[ch];write('patch',{character:ch,[key]:k,style:kind,rotation:'fixed',scenery:true,avatars:true})}
 return h('div',{className:'dq-stack'},
  h('div',{className:'dq-between'},h('h2',null,'星海纪念册'),p.journal&&btn('观鸟手帐',()=>duty.tab.set('birds'),'dq-link'),h('div',{className:'dq-tabs'},
    ...[['all','全部'],['favorites','我的收藏'],['badges','纪念章 '+Object.keys(s.badges).length+' / '+medalList.length]].map(([key,n])=>btn(n,()=>page(key),'',{key,'aria-pressed':mode===key})))),
  mode==='badges'?h('div',{className:'dq-medals'},...medalList.map((entry,i)=>h(Medal,{key:entry[0],entry,index:i,at:s.badges[entry[0]]}))):
  h(React.Fragment,null,
   h('div',{className:'dq-tabs'},...cast.map(c=>btn(castName[c]+(mode==='favorites'?' '+s.favorites.filter(x=>x.startsWith(c+'/')).length:''),()=>{select(c);view(selected(p,c));msg('')},'',{key:c,'aria-pressed':ch===c}))),
   h('div',{className:'dq-columns dq-albumcols'},
    h('div',{className:'dq-stack'},
      h('div',{className:'dq-between'},h('strong',null,castName[ch]+'  /  '+options.length),
       h('div',{className:'dq-tabs'},...styles.map(x=>btn(x==='pixel'?'像素':'手帐',()=>art(x),'',{key:x,'aria-pressed':kind===x})))),
      h('div',{className:'dq-gallery'+(isTeam(ch)?' is-team':'')},...options.map(name=>
       h('article',{key:name,'data-active':name===k},btn(h(React.Fragment,null,pic(p,ch,name,'dq-pose',kind),h('small',null,label(name))),()=>{view(name);msg('')},'',{'aria-label':'查看'+label(name)}),
        btn(fav(name)?'★':'☆',()=>star(name),'dq-heart',{'aria-label':'收藏'+label(name),'aria-pressed':fav(name)})))),
      !options.length&&h('p',null,'这个角色还没有收藏。点表情右上角的星星试试。')),
    h('div',{className:'dq-paper dq-stack dq-feature','data-art':kind},pic(p,ch,k,'dq-large',kind),
     h('div',{className:'dq-between'},h('h2',null,label(k)),btn(fav(k)?'★ 已收藏':'☆ 收藏',()=>star(k),'dq-link')),
     btn(selected(p)===k&&ch===p.character&&p.style===kind&&p.scenery&&p.avatars?'当前首页':'设为首页形象',saved,'dq-main',{disabled:locked}),
     h('a',{className:'dq-button',download:'quintet-'+ch+'-'+k+'-'+kind+'.webp',href:url(ch,kind,k)},'保存表情 WebP'),
     (info||note)&&h('p',{role:'status'},info||translate(note))))))
}
