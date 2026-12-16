// Scalable stationery illustrations and 16-unit pixel motifs for the two shells.
const shapes = {
  ribbon: [96,66,`<path fill="#598ee0" d="M39 27Q21 42 15 58L27 54L32 63L47 32M55 28Q72 39 82 54L70 53L66 62L50 32"/>
  <path fill="#97c9ff" d="M47 24Q23 1 10 4Q-1 10 5 36Q9 47 45 31L54 31Q91 48 92 34Q96 10 87 5Q74 0 47 24Z"/>
  <path fill="#3860a9" d="M11 35Q16 25 42 28Q14 43 11 35M86 36Q82 26 53 28Q78 42 86 36"/>
  <path d="M15 13Q25 13 31 19M81 13Q70 14 65 19" stroke="white" fill="none"/>
  <path fill="#ffcf58" d="M48 14L53 22L62 26L53 31L48 41L42 32L34 27L42 22Z"/>`],
  letter:[80,70,`<rect x="6" y="12" width="68" height="48" rx="7" fill="#fff7db"/><path fill="#aaccff" d="M9 58L40 31L71 58Z"/><path d="M8 15L40 40L72 15" fill="#fff"/><path fill="#ff8395" d="M40 30C29 20 22 34 40 45C58 34 52 21 40 30Z"/><path d="M15 7L22 2M8 8L6 4" stroke="#eaad3a"/>`],
  star:[60,60,`<path d="M31 4Q34 5 39 21L55 25Q60 27 43 38L44 53Q43 57 29 47L14 54Q10 56 15 36L4 23Q2 19 23 20Z" fill="#ffd452"/><path d="M17 26L25 25L29 17" stroke="white" fill="none" stroke-width="4"/><path d="M23 33v2m12-2v2M27 37q2 3 5 0" fill="none"/>`],
  keys:[108,72,`<rect x="4" y="12" width="100" height="53" rx="10" fill="#6f91cc"/><rect x="4" y="6" width="100" height="51" rx="10" fill="#bfdcff"/>
  <path d="M31 21L22 30L31 38M73 21L82 30L73 38M58 18L48 42" stroke-width="6" stroke="#263f76" fill="none"/><path d="M15 13h14m6 0h3" stroke="white"/>`],
  wand:[60,60,`<path d="M7 52L37 20L42 25L11 56Z" fill="#8ecaff"/><path d="M39 4L45 15L56 17L47 26L49 37L38 31L28 35L30 23L22 15L34 14Z" fill="#ffcb4e"/><path d="M15 6v11M9 12h12M44 43v10M39 48h10" stroke="#77a3e6"/>`],
  scan:[48,48,`<circle cx="19" cy="18" r="14" fill="#aedcff"/><path d="M11 18q1-7 9-8" fill="none" stroke="white"/><path fill="#ffcb52" d="M26 31L32 25L44 37Q46 42 39 44Z"/>`],
  note:[48,48,`<path d="M6 4H34L42 13V44H6Z" fill="#fff7dc"/><path d="M33 4v11h9M13 22h19m-19 7h14" stroke="#4677bb"/><path d="M36 24v18M27 33h18" stroke-width="6" stroke="#db9636"/>`],
  bolt:[48,48,`<path d="M22 3H39L27 19H40L12 46L20 27H7Z" fill="#ffce55"/>`],
  spark:[48,48,`<path d="M24 1Q27 21 46 24Q27 27 24 47Q21 27 2 24Q21 21 24 1Z" fill="#ffda6d"/>`],
  quill:[48,48,`<path fill="#85bafa" d="M6 39L10 23L30 4Q42 1 43 10L41 17L24 35Z"/><path d="M4 44L29 19M13 19L28 33"/>`],
  stitch:[84,42,`<path fill="none" stroke="#d9a245" stroke-dasharray="4 6" d="M2 27Q17 31 38 20C61 8 34 0 34 15Q35 35 82 13"/>`],
}
const pixels={
  disk:`..############..
.#bbbbwwwwwwbb#.
#sbbbswwkkwwbb#.
#sbbbswwkkwwbbb#
#sbbbswwkkwwbbb#
#sbbbsssssssbbb#
#sbbbbbbbbbbbbk#
#sbbbbbbbbbbbbk#
#s############k#
#s#wwwwwwwwww#k#
#s#wwggggggww#k#
#b#wwwwwwwwww#k#
#b#wwssssssww#k#
#k#wwwwwwwwww#k#
#k#wwwwwwwwww#k#
.##############.`,
  flask:`.....######.....
.....#oyyo#.....
....########....
....#swwwws#....
.....#swws#.....
.....#swws#.....
....#swwwws#....
...#swwwwwws#...
..#swwwrrrwws#..
..#wwrrppprws#..
..#wrwpppprrs#..
..#wrpppprrrs#..
..#srrprrrrks#..
...#srrrrrks#...
....#ssssss#....
.....######.....`,
  heart:`..###..###..
.#ppr##ppr#.
#pwwprppprr#
#pwppppprrr#
#pppppprrrr#
.#pppprrrr#.
..#pprrrr#..
...#prrr#...
....#rr#....
.....##.....`,
  gem:`....####....
...#ywwy#...
..#ywwyyo#..
.#ywwyyyoq#.
#ywwyyyooqk#
#yyyyyoooqk#
.#yyyoooqk#.
..#yoooqk#..
...#ooqk#...
....#qk#....
.....##.....`,
  coin:`...####...
..#yyyy#..
.#ywwyyo#.
#ywyoooyo#
#ywyoyoyo#
#yyyoyoyo#
#yyyoyoyo#
#yyyoooyo#
.#yyyyyo#.
..#oooo#..
...####...`,
  wand:`.........##.....
........#yy#....
.....###ywwy###.
.....#ywyyyyoo#.
......#yyyyoo#..
.......#yyyq#...
......#yooooq#..
.....#bo#..#q#..
....#sb#.##.#...
...#sb#.........
..#sb#..........
.#sb#...........
#bo#............
.##.............`,
  scan:`..#####.....
.#wwwss#....
#wssswss#...
#swwssss#...
#swsssss#...
#ssssssb#...
.#sssbb##...
..#####oo#..
.......#yo#.
........#yo#
.........##.`,
  bolt:`.....####.
....#yyo#.
...#yyo#..
..#yyo#...
.#yyyy###.
#yyyyyyo#.
.###yyo#..
..#yyo#...
.#yo#.....
.#o#......
.##.......`,
  hour:`##########
#yyyyyyyo#
.#wwwwww#.
.#syyyys#.
..#syys#..
...#ss#...
...#ss#...
..#sysy#..
.#ssyyss#.
.#syyyys#.
#yyyyyyyo#
##########`
}
function sprite(grid){
  const rows=grid.split('\n')
  const colors={'#':'#242245',y:'#ffda55',o:'#f59836',q:'#ad5345',w:'#fffdf2',s:'#91d6fa',b:'#557dd5',k:'#393878',r:'#cb405d',p:'#ff7f90',g:'#a18dfa'}
  const parts=[]
  rows.forEach((line,y)=>[...line].forEach((c,x)=>{
    if(colors[c])parts.push(`<path fill="${colors[c]}" d="M${x} ${y}h1v1h-1z"/>`)
  }))
  return [Math.max(...rows.map(s=>s.length)),rows.length,parts.join('')]
}
export function ornamentStyles(){
  function pack(theme,map){
    const vars=Object.entries(map).map(([name,[w,h,body]])=>{
      const style=theme==='pixel'?'shape-rendering="crispEdges"':'stroke="#253559" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.5"'
      const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" ${style}>${body}</svg>`
      return '--pb-art-'+name+':url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'");'
    }).join('')
    return 'body[data-phoebe='+theme+']{'+vars+'}'
  }
  return pack('sticker',shapes)+pack('pixel',Object.fromEntries(Object.entries(pixels).map(([k,v])=>[k,sprite(v)])))
}
