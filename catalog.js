/** Shared by the Host schema, the asset packer and the browser. */
export const names='peek nap typing ask mail oops pass tears debug love book tea gasp pout idea star'.split(' ')
export const faces=['hello',...names]
export const groups=['daily','focus','break','midnight']
export const solo=['phoebe','nuo','ai','yaya','xixi']
export const teams={trio:solo.slice(0,3),quartet:solo.slice(0,4),quintet:solo.slice()}
export const cast=[...solo,...Object.keys(teams)]
export const isTeam=ch=>Object.hasOwn(teams,ch)
export const styles=['sticker','pixel']
export const portraitField={phoebe:'portrait',nuo:'nuoPortrait',ai:'aiPortrait',yaya:'yayaPortrait',trio:'groupPortrait',quartet:'quartetPortrait',xixi:'xixiPortrait',quintet:'quintetPortrait'}
export const defaults={...features(),character:'phoebe',style:'sticker',portrait:'hello',nuoPortrait:'hello',aiPortrait:'hello',yayaPortrait:'hello',groupPortrait:'daily',quartetPortrait:'daily',xixiPortrait:'hello',quintetPortrait:'daily',density:'rich',scenery:true,reactions:true,dialogue:true,motion:true}
export const castName={phoebe:'菲比啾比',nuo:'弗糯糯',ai:'小爱',yaya:'娅娅',trio:'三小只',quartet:'四人组',xixi:'西西',quintet:'五人组'}
export function selected(prefs,character=prefs.character||'phoebe'){
  const value=prefs[portraitField[character]]
  const list=collection(character)
  return list.includes(value)?value:list[0]
}
export function owner(character,face){
  if(!isTeam(character)||groups.includes(face)||shifts.includes(face))return character
  if(character==='quintet'&&['book','peek','gasp','star'].includes(face))return 'xixi'
  if(teams[character].includes('yaya')&&['book','pass','tea','nap','peek'].includes(face))return 'yaya'
  if(['debug','oops','tears','pout'].includes(face))return 'nuo'
  if(['ask','mail','idea','love','star'].includes(face))return 'ai'
  return 'phoebe'
}
export function idlePose(hour,team='trio'){
  if(team==='quintet')return [['xixi','work2'],['yaya','book'],['phoebe','nap'],['ai','tea'],['nuo','work2']][hour%5]
  const cycle=[['nuo','tea'],['ai','book'],['phoebe','nap']]
  return cycle[hour%3]
}
export function period(hour){return hour<6||hour>=23?'late':hour<12?'morning':hour<18?'noon':'evening'}
export function fallbackPose(character,key){
  return isTeam(character)?'daily':key==='coder'?'typing':'hello'
}

export const workKeys=Array.from({length:8},(_,i)=>'work'+i)
export const shifts=['meeting','review','snack','home']
export function collection(ch){
  return isTeam(ch)?(ch==='trio'?groups:[...groups,...shifts]):[...faces,...workKeys]
}
function features(){return {
  room:true,pet:false,systemPet:false,systemSize:'auto',systemQuiet:false,journal:true,clock:true,toolbox:true,collect:true,alerts:'important',rotation:'fixed',accent:'original',customColor:'#2859A1',
  portraitSize:'normal',texture:'theme',avatars:true,props:true,bubbles:true,icons:true,windows:true,companion:true,reading:false,
}}
export const choices={
  character:cast,style:styles,systemSize:['auto','small','normal','large'],density:['rich','normal','quiet'],rotation:['fixed','daily','random'],alerts:['all','important','off'],
  portraitSize:['small','normal','large'],texture:['theme','none','dots','grid'],
  accent:['original','ocean','rose','mint','amber','violet','custom'],
  ...Object.fromEntries(cast.map(ch=>[portraitField[ch],collection(ch)]))
}
export const lookKeys=Object.keys(defaults).filter(k=>!['room','clock','toolbox','collect','alerts','journal','pet','systemPet','systemSize','systemQuiet'].includes(k))
const newPortraits=['xixiPortrait','quintetPortrait']
const oldKeys=lookKeys.filter(k=>!newPortraits.includes(k))
export function legacyLook(p){
  const out=Object.fromEntries(oldKeys.map(k=>[k,p[k]??defaults[k]]))
  if(['xixi','quintet'].includes(out.character))out.character='phoebe'
  return out
}
export function parseLook(value){
  if(!value||typeof value!=='object'||Array.isArray(value))throw Error('外观格式无效')
  const size=Object.keys(value).length
  const old=size===oldKeys.length&&oldKeys.every(k=>Object.hasOwn(value,k))
  if(!old&&size!==lookKeys.length)throw Error('需要完整的 v3 或 v4 外观配置')
  if(old){
    if(['xixi','quintet'].includes(value.character))throw Error('缺少角色配置')
    value={...value,xixiPortrait:'hello',quintetPortrait:'daily'}
  }
  for(const [key,v] of Object.entries(value)){
    if(!lookKeys.includes(key)||!(key==='customColor'?typeof v==='string'&&/^#[a-fA-F0-9]{6}$/.test(v):Object.hasOwn(choices,key)?choices[key].includes(v):typeof v==='boolean'))throw Error('不支持的外观字段或值')
  }
  return Object.fromEntries(lookKeys.map(k=>[k,value[k]]))
}
export function lookOf(p){return parseLook(Object.fromEntries(lookKeys.map(k=>[k,p[k]??defaults[k]])))}
