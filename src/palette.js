// The order is always light then dark. Each alias resolves against the same body.
const palettes = {
  sticker: {
    paper:['#FFFBF0','#141D30'], side:['#FFEAB7','#1B2942'], ink:['#23334A','#F2F5FF'],
    blue:['#2859A1','#91BCFF'], gold:['#F6C654','#FFD878'], edge:['#B99042','#D3B779'],
    muted:['#525F76','#C1CCE3'], caption:['#686354','#ACBAD2'], sky:['#DDEDFC','#284568'],
    card:['#FFFEFA','#22324C'], panel:['#FFF8E6','#1C2940'], active:['#FFE19A','#35527E'],
    line:['#DACAA5','#465B7D'], action:['#2859A1','#416DB4'], hover:['#184580','#315D9E'],
    code:['#F2F5F8','#111C30'], green:['#267251','#77DAB0'], purple:['#81449D','#D4ACFA'],
  },
  pixel: {
    paper:['#F0F1FF','#171B35'], side:['#CADAF4','#23294D'], ink:['#30364D','#F5EEDC'],
    blue:['#214F94','#AFCBFF'], gold:['#FFCC56','#FFD76A'], edge:['#394260','#101329'],
    muted:['#46536A','#CFD5F3'], caption:['#566379','#B1BCDB'], sky:['#75C7ED','#697AEE'],
    card:['#FFFCF1','#303757'], panel:['#DFE6FF','#222742'], active:['#FFDB80','#454780'],
    line:['#8A9ABE','#535E8D'], action:['#344E97','#4959B1'], hover:['#244779','#3449A0'],
    code:['#E9EDF8','#13162E'], green:['#246546','#65C4A0'], purple:['#773F8D','#EBBFFF'],
  },
}
// Curated paper, navigation, text, controls, studio ink and highlights for each mode.
const swatches={
  xixi:{
    sticker:[
      'fff9ed ffe6ca 40263a 983b14 ffaa58 9e5b3d 684334 754f49 e4d6fa fffffb fcefe5 ffd7a2 e6c5b1 ad4319 863212 faf3ec 146259 75459d',
      '211b2a 312334 fff3e7 ffb681 ffa862 c88b74 e3ccdf c8abc3 544575 372a41 2e2136 643745 694659 a74223 883219 191423 83e4c4 e4bbff'],
    pixel:[
      'fff3dd e7dbfa 33213d 883b11 ffad44 36213f 533560 69446a c6adf6 fffdf2 f8e6d7 ffc986 b698b0 953d1d 732c14 f2ebf8 236442 74338b',
      '19152e 282146 fff4dc ffb671 ffab45 110a22 edd9ff cbb9e3 846bc4 372a50 2c1e3c 643f65 706092 994322 793315 141024 76e4c9 e6b6ff']
  },
  quintet:{
    sticker:[
      'fff9f5 deeff1 24344f 1c5475 ffa75a 4b718e 39516a 4b5a72 f7d4e6 fffffd f1eef8 d1e6ff b6ccdc 216282 134969 eff3f8 166155 824390',
      '161e30 202e47 f1f7ff 98e4de ffb567 80afc2 c6dce7 bccbe4 654163 283957 222e47 355776 526d82 22646d 0f485d 12182a 8ce4be f6bde0'],
    pixel:[
      'eff9ff d1d9fa 292240 53328b ff9775 2a2554 433d63 5e5077 83dbdb fffcfa e6e4fa ffd5c6 b4abda 5843a4 402d86 eceafa 18604a 913574',
      '12152b 221e40 f4f1ff c6c7ff ffbb75 090e24 d9d8ff b1bedf 36767e 312b56 262348 4c457b 615b8d 584d9d 41387b 111228 98e7cc ffacda']
  },
  yaya:{
    sticker:[
      'fbf5ff e9d9f6 2f2039 63398b 88dcf0 775380 533760 70596d d6ebfc fffaff eee7fc d9c2f6 ccbadd 67408c 532375 f4efff 116467 b33567',
      '171324 271e39 f8eeff d8b4ff 91defa b896c3 e8cefe bca5cf 5e5095 332542 281e34 60407a 65497a 774095 5e3385 111226 87e0e2 ff9fc4'],
    pixel:[
      'f6effa d8d0eb 251736 5d3379 67d9ec 332341 553962 674f73 9da8f4 fffbff ecdff2 eac2ec a597bc 5d397d 43285f e7e1f6 136377 943361',
      '111323 231a33 fdf2fe e0bcff 6cdeea 100e20 dccbef c0aeda 8c74cc 33264b 2d2440 69477b 665589 714892 563466 0f1225 77e4eb fa9dbb']
  },
  quartet:{
    sticker:[
      'fff8f1 e2e3ff 322347 544291 ffb658 705999 504065 705874 9edede fffefd efeaff ffd991 cbc0dc 584195 473579 f2eef7 1c6557 a33163',
      '19182c 292443 fdf0ff c4b5ff ffd091 a093bc dfd3fa b9a9c8 45828e 342c4d 29233e 574677 635784 634997 503477 151429 7ae4ce ff9cbe'],
    pixel:[
      'edf8f7 c3e5e4 1d304c 2b4c90 f5a1a3 253659 37435c 4f6373 8ccde3 fffcf4 d7e9f7 ffe09b 8c9fb4 335798 274179 e7f0fc 18604b 9f356f',
      '111b30 1e324b f2fbff 9ad7ff ffa2bf 0a0f22 d8e4f8 b1c9dc 548de9 253852 1f2d4f 485a93 536a87 3f5496 2d447e 101733 6cedcc f5a7c9']
  },
  nuo:{
    sticker:[
      'fff8f1 e1ede6 361d29 952447 d99592 953b54 5e3949 6e525b c4dfd6 fffdf7 f5eae6 f6d0d1 d9b9bd 9f2948 791532 f4efea 20604d 863463',
      '221822 2b2029 fff1e8 ff9fae ff9697 b97479 e7c5ce c9acb7 38625e 372832 2b202b 633447 644150 9b3655 7d2741 19171e 8cdeca e8a2db'],
    pixel:[
      'faf2e5 d3dbcd 301c35 842449 e8af52 341e38 49364c 695264 99caaa fffae9 eee1d5 eeb8b6 b48a88 92325c 642144 e8ece2 27644a 86428c',
      '21152c 331e35 fff0e7 ff9cb3 ffd676 130e1e e4ccdb c3acbd 539484 392339 432740 793755 86506a 972e54 812243 161526 78dfbb f7b3f2']
  },
  ai:{
    sticker:[
      'fff5fb ffe1ec 362349 a01e64 83dff9 b4619f 544063 755873 bbeafa fffbff f4efff fbc2e0 d3badf 9b3071 7d2453 eff4fe 156377 843098',
      '191630 252043 ffeefa ffaddc 8aeaff 9b77d1 d8c5f2 b5acd9 374b82 352750 241f42 553775 645486 9c397d 752767 13152c 75ebed d4aeff'],
    pixel:[
      'f1f8ff dce6ff 2c214b 6a3491 ff96c4 302548 453164 655479 8cdef6 fff6fd ece1fc ffc1de 968bbb 7144a4 603184 e0f2fb 156176 aa3471',
      '12132e 242046 fff1fd fcb4ef 57eaff 0b0922 d8cff5 b7abdc 3aa9cc 312952 2b2151 64437a 805aae 773ba1 5c3589 0e1430 86f4ff ff9fc7']
  },
  trio:{
    sticker:[
      'fff9ea d8efed 252340 344891 ffad83 5277a3 40445e 5a6371 b8e8ed fffffb f5f0ff ffd78b cabdba 345295 2d4178 eff3f6 116558 a53266',
      '191b31 192f40 fff4ed a4d9ff ffd67f 87afcb d0d9ea adbcd9 3c5a83 27314f 232741 3e4d70 526583 415c9f 254678 131b2e 7fe4cd ffa6cc'],
    pixel:[
      'f7f1ff d0e7f2 2c264d 484293 ffac83 302047 514064 665471 87d7ce fff9ef e7e2ff fbdc8f a28fb3 5946a0 463580 e6edf7 196359 9c3d68',
      '151331 222349 fff5eb b7c7ff ffcb6b 100d23 d9dbff b4abdb 5689dd 323052 24284c 484278 655680 5444a1 493287 141730 83edcd ffb8cf']
  }
}
for(const [ch,pair] of Object.entries(swatches)){
  for(const [kind,sides] of Object.entries(pair)){
    const values=sides.map(set=>set.split(' '))
    pair[kind]=Object.fromEntries(Object.keys(palettes.sticker).map((key,i)=>[key,values.map(row=>'#'+row[i])]))
  }
}
function tokens(style,character='phoebe',options) {
  const p = tune(swatches[character]?.[style]||palettes[style],options), out = {}
  function write(key, pair) {
    const [light,dark] = typeof pair === 'string' ? p[pair] : pair
    out[key] = {light,dark}
  }
  for (const [name, pair] of Object.entries(p)) write('--pb-'+name, pair)
  const blend = (key, pct, base='transparent') =>
    p[key].map((value,i) => 'color-mix(in srgb, '+value+' '+pct+'%, '+(p[base]?.[i] || base)+')')
  function group(names,pair,stem='--dsw-alias-') {
    for (const name of names.split(' ')) write(stem+name,pair)
  }
  group('bg-base bg-layer-1 bg-module-platform','paper')
  group('bg-layer-2 bg-layer-3 bg-overlay button-elevated-fill button-floating-fill card-fill card-tile-fill hovercard-bg switch-thumb','card')
  group('markdown-code-block-banner markdown-tag markdown-citation button-tool-bar-fill menu-group-header-fill turn-trigger-bg','panel')
  group('label-primary label-primary-bluish hovercard-label-primary menu-icon','ink')
  group('label-secondary hovercard-label-secondary','muted')
  group('label-caption label-tertiary hovercard-label-tertiary markdown-placeholder','caption')
  group('label-dimmed label-primary-dimmed',blend('ink',42))
  group('brand-primary brand-text brand-primary-new-colorprimary-new-color link state-business-primary appearance-selected-border border-selected trajectory-accent json-tree-property','blue')
  group('button-primary-fill button-info-fill','action')
  group('button-primary-hover button-info-hover','hover')
  group('button-primary-dimmed',blend('action',40,'card'))
  group('interactive-bg-hover button-tool-bar-hover turn-trigger-bg-hover json-tree-hover button-floating-hover card-fill-hover',blend('blue',9))
  group('interactive-bg-active appearance-selected-fill button-ghost-active-fill interactive-bg-hover-accent',blend('blue',16,'paper'))
  group('interactive-bg-hover-solid bg-skeleton',blend('blue',10,'paper'))
  group('bg-multi-select markdown-code-segment-selected',blend('blue',23))
  group('border-l1 border-l2-darkmode-thin',blend('line',55))
  group('border-l2 border-l3 border-l4','line')
  group('scrollbar-bg-l1 scrollbar-bg-l2',blend('blue',25))
  group('scrollbar-hover-l1 scrollbar-hover-l2',blend('blue',52))
  group('markdown-code-block markdown-inline-code markdown-code-segment-unselected','code')
  group('code-diff-added file-diff-added-bg',['#DBF6DC','#173C36'])
  group('code-diff-deleted file-diff-deleted-bg',['#FFE3DB','#502937'])
  group('file-diff-added-gutter',['#BDEBC3','#215548'])
  group('file-diff-deleted-gutter',['#FFD0C6','#673347'])
  if(character!=='phoebe'){
    const mix=(key,base,share)=>p[key].map((c,i)=>'color-mix(in srgb, '+c+' '+share+'%, '+p[base][i]+')')
    group('code-diff-added file-diff-added-bg',mix('green','code',14))
    group('file-diff-added-gutter',mix('green','code',24))
    group('code-diff-deleted file-diff-deleted-bg',['#ffdfdf','#532339'])
    group('file-diff-deleted-gutter',['#ffc8ce','#682d49'])
  }
  group('file-diff-added-marker json-tree-string','green')
  group('file-diff-deleted-marker',['#AF2840','#FF9FAE'])
  group('json-tree-keyword json-tree-number','purple')
  group('tooltip-bg toast-bg',p.ink)
  group('toast-label tooltip-label',p.paper)
  group('toast-action',['#FFDF92','#234C9B'])
  const special=(names,value)=>group(names,value,'--dsw-specific-')
  special('sidebar-fill sidebar-glass-fill sidebar-glass-collapsed-fill sidebar-tint','side')
  special('sidebar-wash-top sidebar-wash-bottom sidebar-wash-top-clear sidebar-wash-bottom-clear',['transparent','transparent'])
  special('sidebar-nav-item-active sidebar-nav-item-active-accent','active')
  special('sidebar-glass-hover sidebar-glass-collapsed-hover bubble-highlight',blend('gold',22))
  special('bubble',character!=='phoebe'?blend('blue',16,'card'):style==='pixel'?['#DDE8FF','#373E6B']:['#FFE6A5','#32466D'])
  special('input-major login-input menu','card')
  special('selector','panel')
  write('--dsw-menu-surface-fill',p.card)
  for(const [key,tone] of Object.entries({keyword:'purple',constant:'blue',function:'blue',comment:'caption',string:'green','string-expression':'green',parameter:'purple'}))
    write('--shiki-token-'+key,p[tone])
  if(style==='pixel') for (const size of ['xs','sm','md','lg','xl','panel']) write('--dsw-radius-'+size,['3px','3px'])
  return out
}
function reaction(status) {
  if (status?.pendingInteraction) return 'ask'
  if (status?.running) return 'typing'
  if (status?.completionFailed) return 'oops'
  if (status?.completionUnread) return 'mail'
  return 'nap'
}

const accents={ocean:'#2473dd',rose:'#da467d',mint:'#10a386',amber:'#e19700',violet:'#874dd2'}
function contrastPair(a,b){
  function luma(hex){
    const [r,g,b]=hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
    return .2126*r+.7152*g+.0722*b
  }
  const x=luma(a),y=luma(b)
  return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)
}
function safeTone(base,bgs,lighten,threshold=4.55){
  const parts=base.slice(1).match(/../g).map(h=>parseInt(h,16))
  for(let i=0;i<=100;i++){
    const hex='#'+parts.map(n=>Math.round(n+(lighten?255-n:-n)*i/100).toString(16).padStart(2,'0')).join('')
    if(bgs.every(bg=>contrastPair(hex,bg)>=threshold))return hex
  }
  return lighten?'#ffffff':'#000000'
}
function tune(base,options){
  if(!options)return base
  const p={...base}
  const swatch=options.accent==='custom'?options.customColor:accents[options.accent]
  const pair=[0,1]
  const surfaces=i=>['paper','side','card','panel','code','active'].map(k=>p[k][i])
  if(/^#[0-9a-f]{6}$/i.test(swatch)){
    p.blue=pair.map(i=>safeTone(swatch,surfaces(i),i))
    p.action=pair.map(i=>safeTone(swatch,['#ffffff'],false,4.8))
    p.hover=pair.map(i=>safeTone(swatch,['#ffffff'],false,6))
  }
  for(const fg of ['ink','muted','caption','blue','purple','green']){
    p[fg]=pair.map(i=>safeTone(p[fg][i],surfaces(i),i))
  }
  if(options.reading){
    p.paper=['#fbfbfa','#191c22'];p.code=['#eef1f5','#111419']
    p.panel=['#f4f5f6','#23272f'];p.card=['#ffffff','#242830']
    for(const fg of ['ink','muted','caption','blue','purple','green'])p[fg]=pair.map(i=>safeTone(p[fg][i],surfaces(i),i))
  }
  return p
}
