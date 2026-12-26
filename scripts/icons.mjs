// Drawn at 16 units for the actual sidebar icon seats.
const icons = {
  fieldbook:[
    '<path fill="#BFA5F2" d="M1 4Q1 2 3 2h3l2 2h5q2 0 2 2v6H1z"/><path fill="#FFA24E" d="M1 7l14-1-1 7H2z"/><path fill="#fff8d7" d="M8 7L10 10L8 13L6 10Z"/>',
    '<path fill="#37284F" d="M0 2h7v1h2v1h7v10H0z"/><path fill="#BF99F7" d="M1 3h5v1h2v1h7v2H1z"/><path fill="#FFA141" d="M1 7h14v6H1z"/><path fill="#FFFADD" d="M7 7h2v2h2v1H9v2H7v-2H5V9h2z"/>'
  ],
  archive:[
    '<path fill="#89A7E1" d="M1 4Q1 2 3 2h3l2 2h5q2 0 2 2v6H1z"/><path fill="#FFF7E4" d="M1 7l14-1-1 7H2z"/><path fill="#ff9564" d="M10 6.5v5l1.7-1 1.7 1V6.2Z"/>',
    '<path fill="#37284F" d="M0 2h7v1h2v1h7v10H0z"/><path fill="#89A7E1" d="M1 3h5v1h2v1h7v2H1z"/><path fill="#FFF7E4" d="M1 7h14v6H1z"/><path fill="#FF7646" d="M10 6h3v6h-1v-1h-1v1h-1z"/>'
  ],
  folder:[
    '<path fill="#FFCD60" d="M1 4Q1 2 3 2h3l2 2h5q2 0 2 2v6q0 2-2 2H3q-2 0-2-2z"/><path fill="#FFE8A7" d="M1 7l14-1-1 7H2z"/><path d="m7 10 1 1 2-2"/>',
    '<path fill="#35406B" d="M0 2h7v1h2v1h7v10H0z"/><path fill="#E99F39" d="M1 3h5v1h2v1h7v8H1z"/><path fill="#FFE085" d="M1 7h14v5H1z"/><path fill="#fff" d="M1 7h14v1H1z"/>'
  ],
  clock:[
    '<circle cx="8" cy="8" r="6.4" fill="#EFF7FF"/><path d="M8 4v4l3 1"/><path d="M3 1 1 3m12-2 2 2"/>',
    '<path fill="#35406B" d="M5 0h6v2h3v3h2v6h-2v3h-3v2H5v-2H2v-3H0V5h2V2h3z"/><path fill="#FFF2CB" d="M5 2h6v2h2v2h1v4h-1v2h-2v2H5v-2H3v-2H2V6h1V4h2z"/><path fill="#BE544D" d="M7 4h2v4h3v2H7z"/>'
  ],
  terminal:[
    '<rect x="1" y="2" width="14" height="12" rx="3" fill="#4E71A8"/><path stroke="white" d="m4 6 2 2-2 2m4 0h4"/>',
    '<path fill="#242443" d="M0 2h16v12H0z"/><path fill="#81EEBF" d="M3 5h2v2H3zm2 2h2v2H5zm-2 2h2v2H3zm5 0h5v2H8z"/>'
  ],
  plugin:[
    '<path fill="#94C7FF" d="M2 5h4C4-1 12-1 10 5h4v4c-5-2-5 5 0 3v2H2Z"/>',
    '<path fill="#28365A" d="M2 2h12v2h2v10H0V4h2z"/><path fill="#B55837" d="M2 4h12v3H2zm0 5h12v3H2z"/><path fill="#FFCE53" d="M2 4h2v8H2zm10 0h2v8h-2zM6 7h4v3H6z"/>'
  ],
  pin:[
    '<path fill="#FFD369" d="m8 1 7 7-4 1-2 4-6-6 4-2z"/><path d="m6 10-5 5"/>',
    '<path fill="#293055" d="M2 0h12v16h-3v-2H9v-2H7v2H5v2H2z"/><path fill="#EF7467" d="M4 2h8v11h-1v-2H9v-1H7v1H5v2H4z"/>'
  ],
}
export function iconStyles(){
  const ids={folder:['folder-open','folder-close'],clock:['clock-outline'],plugin:['plugin-pinwheel-outline'],terminal:['terminal-outline'],pin:['pin-fill']}
  const variables=['sticker','pixel'].map((skin,i)=>'body[data-phoebe='+skin+']{'+Object.keys(icons).map(name=>{
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" '+(i?'shape-rendering="crispEdges"':'stroke="#34405D" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round" fill="none"')+'>'+icons[name][i]+'</svg>'
    return '--pb-icon-'+name+':url("data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'");'
  }).join('')+'}').join('')
  const area='body:not([data-pb-off~=icons])[data-phoebe] :is([data-slot="sidebar"],[data-dockkit-pane],[class*="_heroWorkspaceRow"]) '
  const select=prefixes=>':is('+prefixes.map(p=>'svg[data-icon^="dsw-icon-'+p+'"]').join(',')+')'
  return variables+Object.entries(ids).map(([name,prefixes])=>area+select(prefixes)+'{background:center/contain no-repeat var(--pb-seat-'+name+',var(--pb-icon-'+name+'))}').join('')
    +area+select(Object.values(ids).flat())+'>use{visibility:hidden}'
}
