import {blankLocal,trimDays} from './model.js'
/** All local edits are one read-modify-write transaction against the latest state.
 * No reactive data or draft text is ever copied from the host. */
export function localStore(env,dbName='dsh-quartet-v3'){
  let value={...blankLocal(),loaded:false},db,channel,closed=false,tail=Promise.resolve()
  const listeners=new Set()
  const emit=s=>{if(!closed&&(!value.loaded||s.rev>=value.rev)){value=s;for(const fn of listeners)fn()}}
  function transact(fn){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('local',fn?'readwrite':'readonly')
      let result,state,reason
      const table=tx.objectStore('local'),req=table.get('state')
      req.onsuccess=()=>{
        state=req.result||blankLocal()
        if(fn){
          try{result=fn(state)}catch(e){reason=e;tx.abort();return}
          if(result!==false){state.rev++;table.put(state,'state')}
        }
      }
      tx.onabort=()=>reject(reason||tx.error||Error('本机存储不可用'))
      tx.oncomplete=()=>{
        emit({...state,loaded:true})
        if(!closed&&fn&&result!==false)channel?.postMessage(state.rev)
        resolve(result)
      }
    })
  }
  const refresh=()=>{if(db&&!closed)transact().catch(()=>{})}
  function fallback(){
    channel?.close();channel=null;db?.close();db=null
    emit({...value,loaded:true,temporary:true})
  }
  const ready=(async()=>{
    try{
      db=await new Promise((resolve,reject)=>{
        const req=env.indexedDB.open(dbName,1)
        let blocked=false
        req.onupgradeneeded=()=>req.result.createObjectStore('local')
        req.onsuccess=()=>{if(blocked||closed){req.result.close();reject(Error("已关闭"))}else resolve(req.result)}
        req.onblocked=()=>{blocked=true;reject(Error('数据库被占用'))}
        req.onerror=()=>reject(req.error)
      })
      db.onversionchange=fallback
      if(env.BroadcastChannel){
        channel=new env.BroadcastChannel(dbName)
        channel.onmessage=e=>{if(e.data>value.rev)refresh()}
      }
      env.addEventListener?.('focus',refresh)
      await transact(s=>{trimDays(s,new Date());return true})
    }catch{fallback()}
  })()
  function update(fn){
    const run=async()=>{
      await ready
      if(closed)return false
      if(db){
        try{return await transact(fn)}
        catch(e){if(!['QuotaExceededError','InvalidStateError','UnknownError','SecurityError','AbortError'].includes(e?.name))throw e;fallback()}
      }
      const next=structuredClone(value),result=fn(next)
      if(result!==false){next.rev++;emit(next)}
      return result
    }
    const p=tail.then(run)
    tail=p.catch(()=>{})
    return p
  }
  return {ready,update,refresh,get:()=>value,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    close(){closed=true;listeners.clear();channel?.close();db?.close();env.removeEventListener?.('focus',refresh)}}
}
