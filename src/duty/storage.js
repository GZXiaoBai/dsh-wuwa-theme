import {blankLocal,blankBook,trimDays,projectLocal,restoreLocal,earn} from './model.js'

const photoPrefix='photo:'
const photoKey=serial=>photoPrefix+String(serial).padStart(16,'0')
const bookmarkKey='bookmark'

/** Writes are serialized on the current client and across same-origin windows.
 * Keep v3's store + version; upgrading its version would break rollback.
 * Pages and private text never enter the reactive snapshot or notifications. */
export function localStore(env,dbName='dsh-quartet-v3'){
  let value={...blankLocal(),loaded:false},db,channel,closed=false,tail=Promise.resolve()
  const listeners=new Set(),memory=new Map()
  const ranges=env.IDBKeyRange||globalThis.IDBKeyRange
  const photos=ranges?.bound(photoPrefix,'photo;',false,true)
  const emit=s=>{if(!closed&&(!value.loaded||s.rev>=value.rev)){value=s;for(const fn of listeners)fn()}}
  function transact(fn,key){
    return new Promise((resolve,reject)=>{
      const tx=db.transaction('local',fn?'readwrite':'readonly')
      let result,state,reason
      const table=tx.objectStore('local')
      const old=table.get('state'),record=key?table.get(key):null,extra=table.get('v4')
      extra.onsuccess=()=>{
        try{
          state=restoreLocal(old.result,extra.result)
          if(!fn)return
          result=fn(state,photo=>table.add(photo,photoKey(photo.serial)),record?.result,table)
          if(result===false)return
          state.rev++
          const [legacy,v4]=projectLocal(state)
          table.put(legacy,'state');table.put(v4,'v4')
        }catch(e){reason=e;tx.abort()}
      }
      tx.onabort=()=>reject(reason||tx.error||Error('本机存储不可用'))
      tx.oncomplete=()=>{
        emit({...state,loaded:true})
        if(!closed&&fn&&result!==false)channel?.postMessage(state.rev)
        resolve(result)
      }
    })
  }
  const refresh=()=>{if(db&&!closed)return transact().catch(()=>{})}
  function fallback(){
    channel?.close();channel=null;db?.close();db=null
    emit({...value,book:blankBook(),bookmarkRev:0,hasBookmark:false,loaded:true,temporary:true})
  }
  const ready=(async()=>{
    try{
      db=await new Promise((resolve,reject)=>{
        const req=env.indexedDB.open(dbName,1)
        let blocked=false
        req.onupgradeneeded=()=>req.result.createObjectStore('local')
        req.onsuccess=()=>{if(blocked||closed){req.result.close();reject(Error('已关闭'))}else resolve(req.result)}
        req.onblocked=()=>{blocked=true;reject(Error('数据库被占用'))}
        req.onerror=()=>reject(req.error)
      })
      db.onversionchange=fallback
      if(env.BroadcastChannel){
        channel=new env.BroadcastChannel(dbName)
        channel.onmessage=e=>{if(e.data>value.rev)refresh()}
      }
      env.addEventListener?.('focus',refresh)
      await transact()
      // A full disk should not make a readable archive disappear on startup.
      await transact(s=>{
        const n=Object.keys(s.days).length
        trimDays(s,Date.now())
        return n!==Object.keys(s.days).length
      }).catch(()=>{})
    }catch{fallback()}
  })()
  function update(fn,key){
    const run=async()=>{
      await ready
      if(closed)return false
      // A failed write to an already opened DB must not be silently replayed
      // into an unrelated memory copy. Keep the original data and allow retry.
      if(db)return transact(fn,key)
      const next=structuredClone(value),changes=[]
      const table={put:(record,k)=>changes.push([k,record]),delete:k=>changes.push([k])}
      const result=fn(next,photo=>table.put(photo,photoKey(photo.serial)),memory.get(key),table)
      if(result!==false){
        for(const [k,record] of changes)record?memory.set(k,record):memory.delete(k)
        next.rev++;emit(next)
      }
      return result
    }
    const p=tail.then(run)
    tail=p.catch(()=>{})
    return p
  }
  async function readBookmark(){
    await ready
    if(closed)throw Error('已关闭')
    const empty={text:'',rev:0}
    if(!db)return {...(memory.get(bookmarkKey)||empty)}
    return new Promise((resolve,reject)=>{
      const req=db.transaction('local').objectStore('local').get(bookmarkKey)
      req.onsuccess=()=>resolve(req.result||empty)
      req.onerror=()=>reject(req.error)
    })
  }
  function writeBookmark(text,rev,collect=false){
    return update((state,save,existing,table)=>{
      if((existing?.rev??0)!==rev||state.bookmarkRev!==rev)return false
      if(typeof text!=='string'||text.length>280)throw Error('书签最多 280 字')
      text=text.trim()
      state.bookmarkRev++
      state.hasBookmark=!!text
      // Retain the revision even after deletion. A stale editor must never
      // restore a cleared note, including an editor opened on an empty note.
      table.put({text,rev:state.bookmarkRev},bookmarkKey)
      if(collect&&text)earn(state,'bookmark')
      return true
    },bookmarkKey)
  }
  async function listPhotos(page=0,size=6){
    await ready
    if(closed)throw Error('已关闭')
    if(!Number.isInteger(page)||page<0||!Number.isInteger(size)||size<1||size>48)throw Error('页码无效')
    const offset=page*size
    if(!db)return Array.from(memory.values()).filter(v=>v.serial).reverse().slice(offset,offset+size).map(v=>({...v}))
    return new Promise((resolve,reject)=>{
      const table=db.transaction('local').objectStore('local')
      const req=table.openCursor(photos,'prev'),rows=[]
      let skip=offset
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>{
        const c=req.result
        if(!c)return resolve(rows)
        if(!c.key.startsWith(photoPrefix))return c.continue()
        if(skip){c.advance(skip);skip=0;return}
        rows.push(c.value)
        if(rows.length<size)c.continue()
        else resolve(rows)
      }
    })
  }
  function removePhoto(serial){
    if(!Number.isSafeInteger(serial)||serial<=0)return Promise.resolve(false)
    const key=photoKey(serial)
    return update((state,save,existing,table)=>{
      if(!existing)return false
      state.book.counts[existing.subject]--
      state.book.total--
      state.book.rev++
      table.delete(key)
      return true
    },key)
  }
  function clearPhotos(rev){
    return update((state,save,existing,table)=>{
      if(rev!==state.book.rev)return false
      if(!db){
        for(const key of memory.keys())if(key.startsWith(photoPrefix))table.delete(key)
      }else if(photos)table.delete(photos)
      else{
        const cursor=table.openKeyCursor()
        cursor.onsuccess=()=>{
          const c=cursor.result
          if(c){if(c.key.startsWith(photoPrefix))table.delete(c.key);c.continue()}
        }
      }
      state.book={...blankBook(),rev:rev+1}
      return true
    })
  }
  return {ready,update,refresh,readBookmark,writeBookmark,listPhotos,removePhoto,clearPhotos,
    get:()=>value,subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    close(){closed=true;listeners.clear();memory.clear();channel?.close();db?.close();env.removeEventListener?.('focus',refresh)}}
}
