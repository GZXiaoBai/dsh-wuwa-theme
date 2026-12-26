// Desktop-scale emblems plus deliberately separate tiny pixel silhouettes.
const ink='#32273f'
const motifs={
  citrus:'<path d="M30 18Q4 10 4 35C5 64 54 64 56 35Q56 11 30 18Z" fill="#ff9c35"/><path d="M8 40C10 54 38 61 51 45Q21 52 8 40Z" fill="#ea641c" stroke="none"/><path d="M31 20Q28 8 20 5" fill="none"/><path d="M29 16Q31 0 52 5Q47 20 29 16Z" fill="#73d2a2"/><path d="M13 33Q13 26 20 25" fill="none" stroke="#ffefbe" stroke-width="5"/><path d="M41 42h.5M46 36h.5" stroke="#c84c21" stroke-width="4"/>',
  camera:'<rect x="7" y="8" width="12" height="8" rx="3" fill="#f88233"/><path d="M22 18L25 7H41L44 18" fill="#c7affd"/><rect x="2" y="14" width="56" height="37" rx="7" fill="#fffce6"/><path d="M3 27H57V42H3Z" fill="#f9a551"/><circle cx="31" cy="33" r="14" fill="#faedff"/><circle cx="31" cy="33" r="9.5" fill="#7252a5"/><circle cx="28" cy="30" r="3.6" fill="white" stroke="none"/><path d="M47 21H52" stroke-width="5"/>',
  finch:'<path fill="#ffe2a6" d="M10 32Q10 6 30 6Q47 7 47 28L57 39L44 38C38 58 12 55 10 32Z"/><path d="M12 32H2L11 25Z" fill="#ff982e"/><circle cx="23" cy="20" r="2.2"/><path d="M28 34Q29 19 46 30Q46 40 35 41Q29 40 28 34Z" fill="#bc9bee"/><path d="M19 27H24" stroke="#fe9763" stroke-width="5"/><path d="M24 50V56M34 50V56"/>',
  rune:'<path fill="#fff4ce" d="M30 3L53 29L30 57L7 29Z"/><path fill="#b598ef" d="M30 11Q33 27 46 29Q32 31 30 48Q28 32 14 29Q28 27 30 11Z"/><circle fill="#ff993a" cx="30" cy="29" r="4"/>',
  prism:'<path d="M29 6Q13 -1 14 16L29 35Q43 13 29 6Z" fill="#ffd46c"/><path d="M46 8Q34 3 30 30Q52 33 55 20Q56 12 46 8Z" fill="#83dda2"/><path d="M55 40Q54 29 29 29Q36 54 49 50Q56 48 55 40Z" fill="#ffa5cb"/><path d="M28 57Q39 57 30 30Q8 37 17 51Q21 57 28 57Z" fill="#b79cf4"/><path d="M5 33Q9 41 30 30Q17 10 6 21Q1 26 5 33Z" fill="#ff914a"/><circle cx="30" cy="30" r="8" fill="white"/><circle cx="30" cy="30" r="4.4" stroke="none" fill="#362743"/>',
  bloom:'<path fill="#bf2951" d="M30 28C2 31 2 3 17 8Q29 10 30 28C24 3 50 0 48 14Q47 24 30 28C57 11 68 38 51 42Q40 44 30 28C53 48 34 64 26 53Q21 47 30 28C30 55 2 56 5 41Q8 29 30 28Z"/><circle cx="30" cy="29" r="6" fill="#ffda96"/>',
  music:'<path fill="#8b2347" d="M16 13L50 5V39C50 55 25 52 30 40Q33 34 43 35V19L23 25V46C21 60 1 55 4 45Q7 37 16 39Z"/><path fill="none" stroke="#fddfa9" d="M22 16L44 11"/>',
  baton:'<path fill="#ffefcf" d="M50 4L56 7L22 44L17 39Z"/><path fill="#c93759" d="M16 32L29 43L9 56L3 51Z"/><path d="M15 38L21 44" stroke="#ffd26f"/>',
  ruby:'<path fill="#ea3969" d="M4 20L18 6H42L56 20L30 55Z"/><path d="M4 20H56M18 6L15 20L30 55L45 20L42 6M15 20L30 6L45 20" fill="none"/><path stroke="white" d="M17 13L13 17"/>',
  planet:'<circle cx="30" cy="30" r="20" fill="#fd97bd"/><path fill="#67def5" d="M9 30C-22 72 88 11 51 19L52 23C68 25 2 57 12 34Z"/><path d="M16 25Q19 15 29 15" fill="none" stroke="white" stroke-width="4"/><path d="M48 4V14M43 9H53" stroke="#d162ac"/>',
  signal:'<path fill="#86e7f7" d="M6 38H16V53H6ZM24 23H34V53H24ZM42 7H52V53H42Z"/><path d="M6 15L11 16L14 10L16 16L22 18L16 21L13 26L11 20Z" fill="#ff80b7"/>',
  wings:'<path fill="#fff" d="M28 27L3 13Q5 35 19 36L12 36Q16 47 30 43Q43 47 49 36H41Q56 32 57 13L32 27Z"/><path fill="#69dbff" d="M30 13L35 24L45 29L35 34L30 47L24 34L14 29L25 24Z"/>',
  comet:'<path fill="#c6f7ff" d="M52 6L31 43L16 29Z"/><path fill="#fc94d1" d="M24 19L29 30L42 33L32 41L33 54L22 48L10 54L13 41L4 33L18 30Z"/><path stroke="#65bfde" d="M16 20L29 7M40 41L54 26"/>',
  moon:'<path fill="#6be6ff" d="M37 5C18 15 24 43 55 33C48 63 7 59 5 31Q6 5 37 5Z"/><path fill="#ffd587" d="M45 5L48 13L56 16L48 19L45 27L42 20L34 16L42 13Z"/>',
  bear:'<circle cx="13" cy="16" r="10" fill="#665067"/><circle cx="47" cy="16" r="10" fill="#665067"/><ellipse cx="30" cy="33" rx="24" ry="20" fill="#49384c"/><path stroke="#ffc780" d="M15 26L22 33M22 26L15 33M38 26L45 33M45 26L38 33"/><ellipse cx="30" cy="39" rx="7" ry="5" fill="#fff4de"/><path d="M28 37H32"/>',
  jewel:'<path fill="#b797ed" d="M9 28L30 3L52 28L30 57Z"/><path fill="#6ee4ff" d="M16 28L30 15L45 28L30 45Z"/><path stroke="white" d="M25 29L30 23"/>',
  twin:'<path fill="#ffbebd" d="M4 27L12 18L24 20L30 31L24 46L12 48L4 38Z"/><circle fill="#ffe7a2" cx="38" cy="32" r="17"/><circle fill="#9be3ff" cx="28" cy="21" r="15"/><path d="M25 13L31 28M20 20H36" stroke="#fff"/>',
}
const sprites={
  citrus:['..kk..gggg..','....kgggg...','.....kg.....','..oooooyoo..','.oyyyoooooo.','oywwoooooooo','oywooooooopo','oyooooooopoo','.oooooooooo.','..otttttto..','...oooooo...'],
  camera:['.....vvvv.....','.oo.vvvvvv....','wwwwwwwwwwwwww','wwwwwkkkkwwkkw','wwwkkwwwwkkwww','oookwvvkvwkooo','oookwvwkvwkooo','oookvkkkvwkooo','wwwkkvwwwkkwww','wwwwwkkkkwwwww'],
  finch:['....yyyy....','...yywyyy...','...ykyyyyy..','..oyyyyvvyy.','..yyyyvvvvyy','...yyyyyvv..','....yyyy....','....o..o....'],
  rune:['....y....','...ywy...','..ywvwy..','.ywvvvwy.','ywvvwvvwy','.ywvvvwy.','..ywvwy..','...ywy...','....y....'],
  prism:['...yyy......','..ywyyt.ggg.','..yyyy.ggwgg','...yy.ggggg.','.ooo.wwggg..','owoo.wk.ppp.','ooooo.w.ppwp','.oo.vvv.pppp','...vvwvv.pp.','...vvvvv....','....vvv.....'],
  bloom:['...rr...','...pr...','rr.pp.rr','rppyyppp','..ryyr..','.pr..rp.','.rr..rr.'],
  ruby:['..rrrr..','.rpwwpr.','rpwppppr','.rppppr.','..rppr..','...rr...'],
  music:['...rrrrr','...r..rr','...r..rr','...r..rr','.rrr.rrr','rrrr.rr.','.rr.....'],
  planet:['....pp....','..ppwwpp..','.ppwpppprc','.pppppcccr','.ppcccppp.','cccprrrr..','..rrrrr...'],
  signal:['......cc','......cc','...cc.cc','...cc.cc','cc.cc.cc','cc.cc.cc'],
  wings:['...c.c...','w..ccc..w','ww.cyc.ww','.wwcycww.','...ccc...','....c....'],
  moon:['...ccc..','..cw..y.','.cw....y','ccw.....','ccw....c','.ccwwcc.','..cccc..'],
  bear:['kk....kk','kkkkkkkk','.kykkyk.','.kkwwkk.','.kkkkkk.'],
  jewel:['...v...','..vcv..','.vcwcv.','vcwwwcv','.vcwcv.','..vcv..','...v...'],
}
function pixel(rows){
  const cells=rows.flatMap((row,y)=>[...row].map((v,x)=>[x+1,y+1,v])).filter(t=>t[2]!=='.')
  const colors={r:'#c52c53',p:'#ff98b9',w:'#fff8e9',c:'#66efff',y:'#ffdd7b',k:'#784761',v:'#c091ff',o:'#ff9838',g:'#74dca5',t:'#ec5921'}
  return [rows[0].length+2,rows.length+2,[1,0].map(n=>cells.map(([x,y,k])=>
    '<rect x="'+(x-n)+'" y="'+(y-n)+'" width="'+(1+n*2)+'" height="'+(1+n*2)+'" fill="'+(n?ink:colors[k])+'"/>').join('')).join('')]
}
export function badgeStyles(){
  return ['sticker','pixel'].map(kind=>{
    const pixelated=kind==='pixel'
    const defs=Object.entries(pixelated?sprites:motifs).map(([key,src])=>{
      const [w,h,d]=pixelated?pixel(src):[60,60,src]
      const attr=pixelated?'shape-rendering="crispEdges"':'stroke="'+ink+'" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"'
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" '+attr+'>'+d+'</svg>'
      return '--pb-art-'+key+':url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'");'
    })
    return 'body[data-phoebe='+kind+']{'+defs.join('')+'}'
  }).join('')
}
