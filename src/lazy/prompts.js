const stock=[
 ['实现功能','请实现下面的功能。先检查现有结构和边界，再以最小必要变更完成实现、测试和使用说明。\n需求：'],
 ['继续开发','请从当前工作区的未完成项继续。先确认已完成的部分和剩余风险，保留我的改动，完成下一步并复测。'],
 ['完善测试','为下面的功能补足测试。覆盖正常路径、边界、空值和失败恢复，写明如何运行及验证结果。\n功能：'],
 ['重构代码','保持现有公开行为，消除重复逻辑，缩小模块职责。先补回归测试，再分步重构并解释关键取舍。\n范围：'],
 ['排查 Bug','请定位问题的最小复现，列出可验证的假设，找到根因后修复并增加回归测试。\n实际表现：\n期望表现：'],
 ['分析报错','请从第一条有意义的错误开始，梳理调用链，区分根因与后续报错。给出验证命令和修复建议。\n日志：'],
 ['代码审查','审查当前改动，优先检查正确性、兼容性、异常路径和缺失的测试。按严重度列出位置与复现条件，不修改文件。'],
 ['复现问题','请整理最小复现用例，明确环境、输入、触发步骤、期望与实际输出，并验证是否稳定复现。\n现象：'],
 ['解释代码','用一个具体输入解释这段代码。说明入口、关键数据流、输出、副作用及容易误解的细节。\n代码：'],
 ['分析需求','把下面的想法整理成用户目标、必需行为、边界条件与可执行的验收用例，标注仍需确认的假设。\n想法：'],
 ['探索方案','针对下面的问题提出两到三个可落地的方案，比较成本、性能、维护和迁移风险，给出推荐与原因。\n问题：'],
 ['学习知识','从直觉到实际代码讲清以下概念，给一个最小可运行示例、一个反例，再出三道自测题。\n概念：'],
 ['整理文档','根据当前实现更新说明文档。包含快速开始、配置、常见问题和已知限制，核对示例与实际接口。'],
 ['生成总结','总结本次工作的目标、关键改动、已验证结果、仍有风险的地方和下一步。区分实际完成与建议。'],
 ['制定计划','把目标分成可独立验收的小阶段，列出依赖、风险和测试方式。先给计划，暂时不要修改文件。\n目标：'],
 ['提交说明','根据当前版本差异拟一条简洁的提交标题和正文，说明动机、影响范围和验证结果。只生成文字，不执行提交。'],
 ['明日接续','根据我提供的便签，列出下一步、依赖项和验收方式。缺失信息请标明，先不要修改文件。\n便签：'],
 ['观察现象','帮我把观察到的现象写成可复现步骤，区分事实和推测，列出还能收集的证据。\n现象：'],
 ['整理线索','将以下零散记录按主题归类，合并重复内容，列出相互矛盾和有待核对之处。\n记录：'],
 ['收工留档','根据本轮已有信息生成一条简短的明日书签，写清下一步动作和需要验证的结果，省略敏感信息。']
].map(([title,body],i)=>({id:'stock'+i,hero:solo[i>>2],title,body}))
function View({inputActions,span,close}){
 const state=useLocal(),p=useDisplay()
 const [q,search]=React.useState(''),[filter,group]=React.useState('*'),[edit,change]=React.useState(null)
 const [note,msg]=React.useState(''),[confirm,ask]=React.useState(false)
 const rows=[...stock.map(item=>state.templates.find(x=>x.id===item.id)||item),...state.templates.filter(item=>!item.id.startsWith('stock'))]
 const visible=rows.filter(x=>(filter==='*'||filter===x.hero||filter==='stars'&&state.stars.includes(x.id))&&
   (x.title+' '+x.body).toLowerCase().includes(q.trim().toLowerCase()))
 function start(item){change({...item});ask(false);msg('')}
 async function save(remove=false){
   if(!remove&&(!edit.title.trim()||!edit.body.trim())){msg('请填写名称和内容');return}
   const item={...edit,title:edit.title.trim(),id:edit.id||crypto.randomUUID()}
   try{
     await local.update(s=>{
       s.templates=s.templates.filter(x=>x.id!==item.id)
       if(!remove){s.templates.push(item);if(p.collect)earn(s,'write')}
       else if(!item.id.startsWith('stock'))s.stars=s.stars.filter(id=>id!==item.id)
     })
     change(null);msg(remove?'已更新':'已保存到本机')
     if(!remove){group('*');search('')}
   }catch{msg('保存失败，编辑内容已保留。')}
 }
 function insert(item){
   if(!insertTemplate(inputActions,span,item.body)){msg('草稿或编辑状态已改变，未插入。请关闭后重新打开工具箱。');return}
   duty.mark('prompt');close()
 }
 const tabs=[['*','全部'],['stars','★ 收藏'],...solo.map(k=>[k,castName[k]])]
 const label=edit?.id?.startsWith('stock')?'恢复内置':'删除'
 return h('div',{className:'dq-stack dq-prompts'},
   h('h2',null,'提示词工具箱'),
   h('small',null,inputActions?'点选模板插入到光标或选区末尾，可撤销，不会自动发送。':'在这里整理模板。回到会话，点击输入框旁的便笺按钮即可插入。'),
   state.temporary&&h('small',null,'临时模式，本窗口关闭后编辑将丢失。'),
   note&&h('p',{role:'status',className:'dq-warning'},note),
   edit?h('div',{className:'dq-paper dq-stack'},
     h('input',{'aria-label':'模板名称',maxLength:60,value:edit.title,placeholder:'模板名称',onChange:e=>change({...edit,title:e.target.value})}),
     h('select',{'aria-label':'模板角色',value:edit.hero,onChange:e=>change({...edit,hero:e.target.value})},...solo.map(ch=>h('option',{value:ch,key:ch},castName[ch]))),
     h('textarea',{'aria-label':'模板内容',rows:7,maxLength:10000,value:edit.body,placeholder:'只保存在本机，请勿写入密钥。',onChange:e=>change({...edit,body:e.target.value})}),
     h('div',{className:'dq-flex'},btn('保存',()=>save(),'dq-main'),btn('取消',()=>change(null),'dq-button'),
       edit.id&&btn(confirm?'确认'+label:label,()=>confirm?save(true):ask(true),'dq-link'))):
   h(React.Fragment,null,
     h('div',{className:'dq-flex'},h('input',{type:'search',placeholder:'搜索模板','aria-label':'搜索模板',autoFocus:!!inputActions,value:q,onChange:e=>search(e.target.value)}),
       btn('＋ 新建',()=>start({title:'',body:'',hero:solo.includes(filter)?filter:'phoebe'}),'dq-main')),
     h('div',{className:'dq-tabs'},...tabs.map(([k,name])=>btn(name,()=>group(k),'',{key:k,'aria-pressed':filter===k}))),
     h('div',{className:'dq-library'},...visible.map(item=>h('article',{key:item.id},
       btn(h(React.Fragment,null,pic(p,item.hero,'work'+(solo.indexOf(item.hero)===3?0:1),'dq-row-art'),
         h('span',null,h('strong',null,item.title),h('small',null,item.body))),
         ()=>inputActions?insert(item):start(item),'dq-insert',{title:item.body,'aria-label':(inputActions?'插入':'编辑内容')+item.title}),
       btn(state.stars.includes(item.id)?'★':'☆',()=>local.update(s=>toggleStar(s,'stars',item.id)).catch(()=>msg('收藏失败')),'dq-link',{'aria-label':'收藏'+item.title,'aria-pressed':state.stars.includes(item.id)}),
       btn('编辑',()=>start(item),'dq-link',{'aria-label':'编辑'+item.title}))),
       !visible.length&&h('p',null,'还没有匹配的模板。'))))
}
