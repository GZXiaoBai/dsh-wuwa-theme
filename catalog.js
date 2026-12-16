/** Shared by the Host schema, the asset packer and the browser. */
export const names='peek nap typing ask mail oops pass tears debug love book tea gasp pout idea star'.split(' ')
export const faces=['hello',...names]
export const groups=['daily','focus','break','midnight']
export const cast=['phoebe','nuo','ai','yaya','trio','quartet']
export const isTeam=ch=>ch==='trio'||ch==='quartet'
export const styles=['sticker','pixel']
export const portraitField={phoebe:'portrait',nuo:'nuoPortrait',ai:'aiPortrait',yaya:'yayaPortrait',trio:'groupPortrait',quartet:'quartetPortrait'}
export const defaults={character:'phoebe',style:'sticker',portrait:'hello',nuoPortrait:'hello',aiPortrait:'hello',yayaPortrait:'hello',groupPortrait:'daily',quartetPortrait:'daily',density:'rich',scenery:true,reactions:true,dialogue:true,motion:true}
export const castName={phoebe:'菲比啾比',nuo:'弗糯糯',ai:'小爱',yaya:'娅娅',trio:'三小只',quartet:'四人组'}
export function selected(prefs,character=prefs.character||'phoebe'){
  const value=prefs[portraitField[character]]
  const list=isTeam(character)?groups:faces
  return list.includes(value)?value:list[0]
}
export function owner(character,face){
  if(!isTeam(character)||groups.includes(face))return character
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
