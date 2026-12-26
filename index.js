import {attachHost} from './host/linked.js'
import z from '@deepseek-ai/schemastery'
import {choices,defaults} from "./catalog.js"
export const Config=z.object(Object.fromEntries(Object.entries(defaults).map(([key,value])=>[
  key,(key==='customColor'?z.string().pattern(/^#[0-9a-fA-F]{6}$/):choices[key]?z.union(choices[key]):z.boolean()).default(value).volatile()
])))
export function apply(ctx) {
  ctx.inject(['connection','webServer'],attachHost)
  ctx.inject(['settings'], scope => {
    scope.effect(() => scope.settings.configure({auto:false}, ctx.fiber))
  })
}
