import z from '@deepseek-ai/schemastery'
import {cast,defaults,faces,groups,styles} from './catalog.js'

const choices={character:cast,style:styles,portrait:faces,nuoPortrait:faces,aiPortrait:faces,
  yayaPortrait:faces,groupPortrait:groups,quartetPortrait:groups,density:['rich','normal','quiet']}
export const Config=z.object(Object.fromEntries(Object.entries(defaults).map(([key,value])=>[
  key,(choices[key]?z.union(choices[key]):z.boolean()).default(value).volatile()
])))
export function apply(ctx) {
  ctx.inject(['settings'], scope => {
    scope.effect(() => scope.settings.configure({auto:false}, ctx.fiber))
  })
}
