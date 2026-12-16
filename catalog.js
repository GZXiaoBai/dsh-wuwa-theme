/** Shared by the Host schema, the asset packer and the browser. */
export const names='peek nap typing ask mail oops pass tears debug love book tea gasp pout idea star'.split(' ')
export const faces=['hello',...names]
export const groups=['daily','focus','break','midnight']
export const cast=['phoebe','nuo','ai','yaya','trio','quartet']
export const isTeam=ch=>ch==='trio'||ch==='quartet'
export const styles=['sticker','pixel']
export const portraitField={phoebe:'portrait',nuo:'nuoPortrait',ai:'aiPortrait',yaya:'yayaPortrait',trio:'groupPortrait',quartet:'quartetPortrait'}
export const defaults={...features(),character:'phoebe',style:'sticker',portrait:'hello',nuoPortrait:'hello',aiPortrait:'hello',yayaPortrait:'hello',groupPortrait:'daily',quartetPortrait:'daily',density:'rich',scenery:true,reactions:true,dialogue:true,motion:true}
export const castName={phoebe:'菲比啾比',nuo:'弗糯糯',ai:'小爱',yaya:'娅娅',trio:'三小只',quartet:'四人组'}
export function selected(prefs,character=prefs.character||'phoebe'){
  const value=prefs[portraitField[character]]
  const list=collection(character)
  return list.includes(value)?value:list[0]
}
export function owner(character,face){
  if(!isTeam(character)||groups.includes(face)||shifts.includes(face))return character
  if(character==='quartet'&&['book','pass','tea','nap','peek'].includes(face))return 'yaya'
  if(['debug','oops','tears','pout'].includes(face))return 'nuo'
  if(['ask','mail','idea','love','star'].includes(face))return 'ai'
  return 'phoebe'
}
export function idlePose(hour){
  const cycle=[['nuo','tea'],['ai','book'],['phoebe','nap']]
  return cycle[hour%3]
}
export function period(hour){return hour<6||hour>=23?'late':hour<12?'morning':hour<18?'noon':'evening'}
export function fallbackPose(character,key){
  return isTeam(character)?'daily':key==='coder'?'typing':'hello'
}

export const solo=cast.slice(0,4)
export const workKeys=Array.from({length:8},(_,i)=>'work'+i)
export const shifts=['meeting','review','snack','home']
export function collection(ch){
  return isTeam(ch)?(ch==='quartet'?[...groups,...shifts]:groups):[...faces,...workKeys]
}
function features(){return {
  room:true,clock:true,toolbox:true,collect:true,alerts:'important',rotation:'fixed',accent:'original',customColor:'#2859A1',
  portraitSize:'normal',texture:'theme',avatars:true,props:true,bubbles:true,icons:true,windows:true,companion:true,reading:false,
}}
export const choices={
  character:cast,style:styles,density:['rich','normal','quiet'],rotation:['fixed','daily','random'],alerts:['all','important','off'],
  portraitSize:['small','normal','large'],texture:['theme','none','dots','grid'],
  accent:['original','ocean','rose','mint','amber','violet','custom'],
  ...Object.fromEntries(cast.map(ch=>[portraitField[ch],collection(ch)]))
}
export const lookKeys=Object.keys(defaults).filter(k=>!['room','clock','toolbox','collect','alerts'].includes(k))
export function parseLook(value){
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==lookKeys.length)throw Error('需要完整的 v3 外观配置')
  for(const [key,v] of Object.entries(value)){
    if(!lookKeys.includes(key)||!(key==='customColor'?typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v):Object.hasOwn(choices,key)?choices[key].includes(v):typeof v==='boolean'))throw Error('不支持的外观字段或值')
  }
  return Object.fromEntries(lookKeys.map(k=>[k,value[k]]))
}
export function lookOf(p){return parseLook(Object.fromEntries(lookKeys.map(k=>[k,p[k]??defaults[k]])))}
