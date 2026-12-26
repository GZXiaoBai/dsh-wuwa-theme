import AppKit
import UniformTypeIdentifiers

@MainActor final class Companion: NSObject, NSApplicationDelegate, NSMenuDelegate {
    private var settings = Preferences()
    private var panels: [Hero:FloatingPanel] = [:]
    private var speaker: Hero?
    private var speakingStatus = false
    private var conversationIndex = 0
    private let words = Caption(frame: NSRect(x:0,y:0,width:238,height:78))
    private let caption = FloatingPanel(size:NSSize(width:238,height:78))
    private var status: NSStatusItem?
    private var fade, bell: Timer?
    private var picker: NSOpenPanel?
    private let defaults: UserDefaults
    private let testing: Bool
    private let linked: Bool
    private var hostState: LinkedState?
    private var lastSeq = -1
    private var ending = false
    private var send: ([String:Any])->Void = HostPipe.send
    private var localLayoutKey: String { "local-layout-v1" }
    private struct LocalLayout: Codable {
        let positions: [String:CGPoint]
        let pinned, clickThrough: Bool
    }
    private var hidden = false
    private let prefsKey = "companion-v1"
    private var active: [Hero] { Hero.allCases.filter(settings.cast.contains) }
    private var screens: [CGRect] {
        let list = NSScreen.screens.map { $0.visibleFrame.insetBy(dx:6,dy:6) }
        return list.isEmpty ? [CGRect(x:0,y:0,width:800,height:600)] : list
    }
    init(defaults: UserDefaults = .standard, testing: Bool = false, linked: Bool = false) {
        self.defaults = defaults
        self.testing = testing
        self.linked = linked
        super.init()
        if linked {
            if !testing,let data=defaults.data(forKey:localLayoutKey),
                let p=try? JSONDecoder().decode(LocalLayout.self,from:data) {
                settings.positions=p.positions;settings.pinned=p.pinned;settings.clickThrough=p.clickThrough
            }
        } else if let data = defaults.data(forKey:prefsKey), let p=try? JSONDecoder().decode(Preferences.self,from:data), !p.cast.isEmpty {
            settings = p
            if !p.cast.contains(p.selected) { settings.selected = active.first! }
        }
        caption.contentView = words
        caption.ignoresMouseEvents = true
    }
    func applicationDidFinishLaunching(_ notice: Notification) {
        if linked {
            HostPipe.start { [weak self] command in self?.accept(command) }
            send(["type":"ready","v":1])
            return
        }
        makeStatusItem()
        NSWorkspace.shared.notificationCenter.addObserver(self,selector:#selector(wake),name:NSWorkspace.didWakeNotification,object:nil)
        NotificationCenter.default.addObserver(self,selector:#selector(wake),name:.NSSystemClockDidChange,object:nil)
        arrange()
        if !expire() {
            schedule()
            if !settings.clickThrough {
                say(settings.selected,"hello","来报到啦","点击摸头 · 拖动搬家 · 右键互动",8)
            }
        }
    }
    private func makeStatusItem() {
        guard !testing, status == nil else {return}
        let item = NSStatusBar.system.statusItem(withLength:NSStatusItem.squareLength)
        status = item
        item.button?.image = NSImage(systemSymbolName:"pawprint.fill",accessibilityDescription:"鸣潮桌宠")
        item.button?.toolTip = "鸣潮五重奏 · 左键摸头，拖动搬家，右键互动"
        let menu = NSMenu()
        menu.delegate = self; item.menu = menu
    }
    private func accept(_ command:HostCommand) {
        guard linked && !ending else {return}
        switch command {
        case .stop:
            ending=true
            NSApp.terminate(nil)
        case .recover:
            if hostState != nil { recover() }
        case .state(let seq,let state):
            guard seq>lastSeq else {return}
            let old=hostState
            lastSeq=seq
            if state != old {
                hostState=state
                settings.cast=Set(state.character.members)
                if !settings.cast.contains(settings.selected) { settings.selected=state.character.members[0] }
                settings.style=state.style
                settings.size=state.size
                settings.talk = !state.quiet
                makeStatusItem()
                status?.button?.image=NSImage(systemSymbolName:state.clock == nil ? "pawprint.fill":"timer",
                                              accessibilityDescription:"鸣潮桌宠 · DSH 联动")
                if state.dark != old?.dark {
                    let appearance=NSAppearance(named:state.dark ? .darkAqua:.aqua)
                    caption.appearance=appearance
                    status?.menu?.appearance=appearance
                    words.needsDisplay=true
                }
                if state.character != old?.character || state.size != old?.size {
                    arrange()
                } else {
                    if (speakingStatus && old?.status != state.status) ||
                        state.quiet || state.style != old?.style { clearCaption() }
                    for h in active where h != speaker { showNormal(h) }
                }
                // A new event may update one short caption. Never claim success
                // on idle, announce on launch, or react again to timer ticks.
                if let old, state.status != old.status, !state.quiet, speaker == nil,
                   let owner=state.status.owner, state.status != .typing {
                    let h=settings.cast.contains(owner) ? owner : settings.selected
                    let text=state.status == .ask ? "有件事等你确认。" :
                        state.status == .mail ? "收到一封新消息。" : "这里好像不太对……"
                    if !hidden { say(h,state.face(h),state.status.label,text);speakingStatus=true }
                }
            }
            send(["type":"ack","seq":seq])
        }
    }
    func applicationWillTerminate(_ notice: Notification) {
        bell?.invalidate(); fade?.invalidate()
        NSWorkspace.shared.notificationCenter.removeObserver(self)
        NotificationCenter.default.removeObserver(self)
        if let item=status { NSStatusBar.system.removeStatusItem(item) }
        save()
    }
    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { false }
    func applicationShouldHandleReopen(_ sender: NSApplication,hasVisibleWindows flag: Bool) -> Bool {
        recover()
        return false
    }
    func applicationDidChangeScreenParameters(_ notice: Notification) { arrange() }
    @objc private func wake() {
        if !expire() { schedule() }
    }
    private func save() {
        if linked {
            guard !testing,hostState != nil else {return}
            // Only native window geometry and the two local display switches
            // survive a linked child. Do not save DSH's clock or UI state.
            let layout=LocalLayout(positions:settings.positions,pinned:settings.pinned,clickThrough:settings.clickThrough)
            if let data=try? JSONEncoder().encode(layout) { defaults.set(data,forKey:localLayoutKey) }
            return
        }
        if let data=try? JSONEncoder().encode(settings) { defaults.set(data,forKey:prefsKey) }
    }
    private func portrait(_ hero: Hero) -> Portrait? { panels[hero]?.contentView as? Portrait }
    private func showNormal(_ hero: Hero) {
        if let state=hostState {
            portrait(hero)?.show(state.style,state.face(hero))
            return
        }
        let pose = settings.poses[hero.rawValue] ?? "hello"
        if let clock = settings.clock {
            portrait(hero)?.show(settings.style,clock.paused != nil ? "tea" : clock.isRest ? "nap" : "typing")
        } else { portrait(hero)?.show(settings.style,pose) }
    }
    private func clearCaption() {
        speakingStatus=false
        fade?.invalidate();fade=nil
        caption.orderOut(nil)
        if let h=speaker { showNormal(h) }
        speaker=nil
    }
    private func arrange() {
        guard !linked || hostState != nil else {return}
        clearCaption()
        let areas=screens
        let size=NSSize(width:settings.size.side,height:settings.size.side)
        let level:NSWindow.Level=settings.pinned ? .floating : .normal
        caption.level=level
        for h in Hero.allCases where !settings.cast.contains(h) {
            panels.removeValue(forKey:h)?.close()
        }
        var occupied = [CGRect]()
        let order = active.sorted { settings.positions[$0.rawValue] != nil && settings.positions[$1.rawValue] == nil }
        for h in order {
            let panel=panels[h] ?? FloatingPanel(size:size)
            if panel.contentView as? Portrait == nil {
                let pet=Portrait(hero:h);pet.host=self
                panel.contentView=pet
            }
            panels[h]=panel
            panel.ignoresMouseEvents=settings.clickThrough
            panel.level=level
            var pos=settings.positions[h.rawValue]
            if let p=pos {
                let frame=CGRect(origin:p,size:size)
                if let area=areas.first(where:{ $0.intersects(frame) }) {
                    let clamped=Placement.safe(p,size,area)
                    let candidate=CGRect(origin:clamped,size:size)
                    if occupied.contains(where:{
                        let overlap=$0.intersection(candidate)
                        return !overlap.isNull && overlap.width*overlap.height > size.width*size.height*0.30
                    }) { pos=nil } else { pos=clamped }
                } else { pos=nil }
            }
            let destination=pos ?? Placement.free(size,areas[0],occupied)
            settings.positions[h.rawValue]=destination
            let frame=CGRect(origin:destination,size:size)
            occupied.append(frame)
            panel.setFrame(frame,display:true,animate:false)
            showNormal(h)
            if hidden || testing { panel.orderOut(nil) } else { panel.orderFrontRegardless() }
        }
        save()
    }
    private func recover() {
        hidden=false;settings.clickThrough=false;settings.positions=[:];arrange()
        say(settings.selected,"peek","集合","回到主屏幕啦。")
    }
    func move(_ h: Hero,_ pointer: CGPoint,_ offset: CGPoint) {
        guard let panel=panels[h] else { return }
        let destination = CGPoint(x:pointer.x-offset.x,y:pointer.y-offset.y)
        let area=Placement.intersect(pointer,screens:screens,size:panel.frame.size)
        panel.setFrameOrigin(Placement.safe(destination,panel.frame.size,area))
        if speaker == h { positionCaption(h) }
    }
    func land(_ h: Hero) {
        settings.positions[h.rawValue]=panels[h]?.frame.origin
        save();react(h,.release)
    }
    private func positionCaption(_ h: Hero) {
        guard let p=panels[h] else { return }
        let rect=p.frame, size=caption.frame.size
        let area=(p.screen?.visibleFrame ?? screens[0]).insetBy(dx:5,dy:5)
        let y=rect.maxY+size.height+3 > area.maxY ? rect.minY-size.height-3 : rect.maxY+3
        let origin=CGPoint(x:rect.midX-size.width/2,y:y)
        caption.setFrameOrigin(Placement.safe(origin,size,area))
    }
    private func say(_ hero: Hero,_ pose: String,_ label: String,_ line: String,_ seconds: TimeInterval = 5) {
        clearCaption()
        guard !hidden, panels[hero] != nil else {return}
        speaker=hero
        portrait(hero)?.show(settings.style,pose)
        if settings.talk {
            words.hero=hero;words.style=settings.style
            words.label=label;words.words=line;words.needsDisplay=true
            positionCaption(hero)
            if !testing { caption.orderFrontRegardless() }
        }
        if seconds>0 {
            let timer = Timer(timeInterval:seconds,target:self,selector:#selector(reset),userInfo:nil,repeats:false)
            fade=timer
            RunLoop.main.add(timer,forMode:.common)
        }
    }
    @objc private func reset() { clearCaption() }
    func react(_ hero: Hero,_ gesture: Gesture) {
        guard settings.cast.contains(hero) else {return}
        settings.selected=hero
        let labels=["摸摸头","搬家中","已落地","小点心","喝口茶","歇一会","一起开工","今日彩蛋"]
        let face=gesture == .snack && hero == .xixi ? "work1" : gesture.face
        say(hero,face,labels[gesture.rawValue],hero.line(gesture),gesture == .drag ? 0 : 5)
    }
    private func schedule() {
        bell?.invalidate(); bell=nil
        let clock=settings.clock
        status?.button?.image=NSImage(systemSymbolName:clock == nil ? "pawprint.fill" : "timer",accessibilityDescription:"鸣潮桌宠")
        guard let date=clock?.deadline else { return }
        let timer=Timer(fireAt:date,interval:0,target:self,selector:#selector(ring),userInfo:nil,repeats:false)
        bell=timer;RunLoop.main.add(timer,forMode:.common)
    }
    @objc private func ring() { wake() }
    @discardableResult private func expire() -> Bool {
        guard let c=settings.clock, c.deadline != nil, c.remaining(Date())<=0 else {return false}
        settings.clock=nil;schedule();arrange()
        say(settings.selected,c.isRest ? "peek":"star",c.name+"结束",c.isRest ? "休息结束，准备好了再开工。" : "\(c.minutes) 分钟到啦，看看远处吧。",14)
        return true
    }
    private func clockLine(_ clock:Clock) -> String {
        let n=Int(ceil(clock.remaining(Date())))
        return "\(clock.name)\(clock.paused==nil ? "中":"暂停") · 剩余 "+String(format:"%02d:%02d",n/60,n%60)
    }
    private func importLook() {
        guard picker==nil else {return}
        let panel=NSOpenPanel()
        panel.canChooseDirectories=false
        panel.canChooseFiles=true
        panel.allowsMultipleSelection=false
        panel.allowedContentTypes=[.json]
        panel.message="选择桌宠专用 JSON，导入后将显示该搭档。"
        picker=panel
        panel.begin { [weak self] response in
            guard let self else {return}
            defer {self.picker=nil}
            guard response == .OK,let url=panel.url else{return}
            do {
                guard url.isFileURL, (try url.resourceValues(forKeys:[.isRegularFileKey])).isRegularFile==true else { throw Look.ImportError.invalid }
                let f=try FileHandle(forReadingFrom:url)
                defer {try? f.close()}
                let look=try Look.parse(f.read(upToCount:4097) ?? Data())
                self.settings.apply(look)
                self.hidden=false;self.arrange()
                self.say(look.character,"hello","搭配已导入","今天由我来陪你。")
            } catch {
                let dialog=NSAlert()
                dialog.messageText="没有更改桌宠搭配"
                dialog.informativeText="请选择仅含 character、style 和 size 的桌宠 JSON，文件最大 4 KB。"
                dialog.runModal()
            }
        }
    }

    private enum Action {
        case solo(Hero), member(Hero), gather, art(Art), size(Size), pose(String), react(Gesture), reply
        case clock(Int,Bool), pause, end, notice, toggleTalk, pin, pass, hide, home, load, quit
        case relay(LinkedAction)
    }
    func popup(_ h: Hero,_ event:NSEvent,_ view:NSView) {
        guard settings.cast.contains(h) else {return}
        settings.selected=h
        let menu=NSMenu()
        populate(menu)
        NSMenu.popUpContextMenu(menu,with:event,for:view)
    }
    func menuNeedsUpdate(_ menu:NSMenu){ populate(menu) }
    private func populate(_ menu:NSMenu) {
        expire()
        menu.removeAllItems()
        let h=settings.selected
        @discardableResult
        func add(_ title:String,_ action:Action?=nil,_ check:Bool=false,to parent:NSMenu?=nil) -> NSMenuItem {
            let item=NSMenuItem(title:title,action:action==nil ? nil : #selector(select(_:)),keyEquivalent:"")
            item.target=self;item.representedObject=action
            item.state=check ? .on : .off
            (parent ?? menu).addItem(item)
            return item
        }
        func sub(_ title:String)->NSMenu {
            let submenu=NSMenu()
            add(title).submenu=submenu
            return submenu
        }
        add("鸣潮五重奏 · "+h.display)
        if hidden { add("显示桌宠",.hide) }
        if settings.clickThrough { add("恢复鼠标互动",.pass) }
        add("摸摸头",.react(.pat));add("投喂小点心",.react(.snack));add("一起喝茶",.react(.tea))
        add("听下一位接话",.reply)
        if let state=hostState {
            let team=sub("切换 DSH 搭档")
            for person in LinkedCast.allCases {
                add(person.label,.relay(.character(person)),state.character==person,to:team)
            }
            let look=sub("切换 DSH 外观")
            for art in Art.allCases {add(art.display,.relay(.style(art)),state.style==art,to:look)}
            look.addItem(.separator())
            for size in Size.allCases {add(size.display,.relay(.size(size)),state.size==size,to:look)}
            menu.addItem(.separator())
            add("DSH · "+state.status.label+(state.quiet ? " · 安静" : ""))
            if let timer=state.clock {
                add(timer.label())
                add(timer.paused ? "继续计时":"暂停计时",.relay(timer.paused ? .resume:.pause))
            }
            add("打开值班室",.relay(.desk))
            add("打开专注钟",.relay(.focus))
            add("打开观鸟手帐",.relay(.birds))
            menu.addItem(.separator())
            add("保持置顶",.pin,settings.pinned)
            add("鼠标穿透",.pass,settings.clickThrough)
            add("在主屏幕找回并排好",.home)
            if !hidden {add("暂时隐藏",.hide)}
            add("退出联动桌宠",.quit)
            return
        }
        let solo=sub("单人值班")
        let team=sub("同屏搭档 · \(active.count) 位")
        for hero in Hero.allCases {
            add(hero.display,.solo(hero),settings.cast == [hero],to:solo)
            add(hero.display,.member(hero),settings.cast.contains(hero),to:team)
        }
        team.addItem(.separator());add("五人到齐",.gather,to:team)
        let poses=sub("常驻表情 · "+h.display)
        let pins=expressionNames+h.specialty
        for (index,face) in expressions.enumerated() {
            if index==17 { poses.addItem(.separator()) }
            add(pins[index],.pose(face),(settings.poses[h.rawValue] ?? "hello")==face,to:poses)
        }
        menu.addItem(.separator())
        if let clock=settings.clock {
            add(clockLine(clock),.notice)
            add(clock.paused==nil ? "暂停计时" : "继续计时",.pause)
            add("提前结束",.end)
        } else {
            let work=sub("专注陪伴")
            for minutes in [15,25,50]{add("\(minutes) 分钟",.clock(minutes,false),to:work)}
            add("休息 5 分钟",.clock(5,true))
        }
        menu.addItem(.separator())
        let look=sub("外观和互动")
        for art in Art.allCases { add(art.display,.art(art),settings.style==art,to:look) }
        look.addItem(.separator())
        for size in Size.allCases { add(size.display,.size(size),settings.size==size,to:look) }
        look.addItem(.separator())
        add("显示短句",.toggleTalk,settings.talk,to:look)
        add("保持置顶",.pin,settings.pinned,to:look)
        add("鼠标穿透",.pass,settings.clickThrough,to:look)
        add("导入桌宠搭配…",.load,to:look)
        add("在主屏幕找回并排好",.home)
        if !hidden {add("暂时隐藏",.hide)}
        add("退出桌宠",.quit)
    }
    @objc private func select(_ sender:NSMenuItem) {
        guard let action=sender.representedObject as? Action else{return}
        perform(action)
    }
    private func perform(_ action:Action) {
        let h=settings.selected
        if linked {
            switch action {
            case .react,.reply,.pin,.pass,.hide,.home,.quit,.relay:break
            default:return
            }
        }
        switch action {
        case .relay(let command):
            if linked && !ending {send(command.payload)}
            return
        case .solo(let p):
            settings.cast=[p];settings.selected=p;hidden=false
        case .member(let p):
            if settings.cast.contains(p) {
                guard settings.cast.count>1 else {return}
                settings.cast.remove(p)
                if p==h {settings.selected=active[0]}
            } else {settings.cast.insert(p);settings.selected=p}
            hidden=false
        case .gather: settings.cast=Set(Hero.allCases);hidden=false
        case .art(let a):settings.style=a
        case .size(let s):settings.size=s
        case .pose(let key):settings.poses[h.rawValue]=key
        case .react(let kind):react(h,kind);return
        case .reply:
            let p=active[(active.firstIndex(of:h)!+1)%active.count]
            settings.selected=p
            let talks=["我就写完这一行。","……昨天也是这么说的。","报告，上一行还在排队！","看来还要加演一场。","快看，早起的小鸟来啦！"]
            if active.count == 1 {
                let options=[h.line(.surprise),h.line(.tea),h.line(.rest)]
                say(h,"work\(conversationIndex%8)","悄悄话",options[conversationIndex%3])
            } else {
                let idx=Hero.allCases.firstIndex(of:p)!
                say(p,"work\(conversationIndex%8)","轮到我啦",talks[idx])
            }
            conversationIndex += 1;return
        case .clock(let mins,let rest):
            guard settings.clock==nil else {return}
            settings.clock=Clock(minutes:mins,rest:rest,now:Date())
            arrange();schedule();react(h,rest ? .rest : .focus);return
        case .pause:
            guard !expire(),settings.clock != nil else {return}
            settings.clock?.toggle(Date())
            schedule()
        case .notice:
            if !expire(),let c=settings.clock { say(h,c.isRest ? "nap":"typing","陪伴计时",clockLine(c)) }
            return
        case .end:settings.clock=nil;schedule()
        case .toggleTalk:settings.talk.toggle()
        case .pin:settings.pinned.toggle()
        case .pass:settings.clickThrough.toggle()
        case .hide:hidden.toggle()
        case .home:recover();return
        case .load:importLook();return
        case .quit:
            if linked && !ending { ending=true; send(["type":"quit"]) }
            NSApp.terminate(nil);return
        }
        arrange()
    }

}

extension Companion {
    /// Exercise the native state machine with hidden windows, a private test suite
    /// and no application event monitoring or synthesized system input.
    static func checkBundle() {
        let suite = "local.dsh.quintet.qa." + UUID().uuidString
        let db = UserDefaults(suiteName:suite)!
        defer { db.removePersistentDomain(forName:suite) }
        let app = Companion(defaults:db,testing:true)
        let cases = ["{}", "{\"character\":\"trio\",\"style\":\"pixel\",\"size\":\"normal\"}",
                     "{\"character\":\"xixi\",\"style\":\"pixel\",\"size\":\"large\",\"url\":\"ignore\"}",
                     "{\"character\":\"xixi\",\"style\":\"pixel\",\"size\":true}"]
        for text in cases { precondition((try? Look.parse(Data(text.utf8))) == nil) }
        precondition((try? Look.parse(Data(repeating:65,count:4097))) == nil)
        var seen=0
        for h in Hero.allCases {
            precondition(expressionNames.count+h.specialty.count==expressions.count)
            for style in Art.allCases {
                let json = "{\"character\":\"" + h.rawValue + "\",\"style\":\"" + style.rawValue + "\",\"size\":\"normal\"}"
                let look = try! Look.parse(Data(json.utf8))
                app.settings.apply(look)
                app.arrange()
                precondition(app.panels.count==1 && app.portrait(h) != nil)
                for key in expressions {
                    let pic = Portrait.resource(h,style,key)
                    precondition(pic?.isValid==true && pic!.size.width>0)
                    seen+=1
                }
            }
        }
        app.perform(.gather)
        precondition(app.panels.count==5)
        for panel in app.panels.values {
            precondition(!panel.canBecomeKey && !panel.canBecomeMain && !panel.isOpaque)
            precondition(panel.styleMask.contains(.nonactivatingPanel))
            precondition(!panel.isVisible)
        }
        precondition(app.caption.ignoresMouseEvents)
        let menu=NSMenu()
        app.populate(menu)
        precondition(menu.items.contains{$0.title=="退出桌宠"})
        let item=menu.items.first(where:{$0.title=="投喂小点心"})!
        app.select(item)
        precondition(app.speaker == .xixi && app.fade != nil)
        app.perform(.reply)
        precondition(app.speaker == .phoebe)
        app.perform(.size(.large));app.perform(.pin);app.perform(.pass)
        precondition(app.panels.values.allSatisfy { $0.frame.width==192 && $0.ignoresMouseEvents && $0.level == .normal })
        app.react(.xixi,.drag)
        precondition(app.fade==nil && app.speaker == .xixi)
        app.move(.xixi,CGPoint(x:-100000,y:100000),CGPoint(x:40,y:40))
        app.land(.xixi)
        let rect=app.panels[.xixi]!.frame
        precondition(app.fade != nil && app.screens.contains(where:{$0.insetBy(dx:-1,dy:-1).contains(rect)}))
        let restored=Companion(defaults:db,testing:true)
        precondition(restored.active.count==5 && restored.settings.size == .large)
        precondition(restored.settings.positions[Hero.xixi.rawValue]==rect.origin)
        app.perform(.home)
        precondition(app.panels.values.allSatisfy { !$0.ignoresMouseEvents })
        app.perform(.clock(15,false))
        precondition(app.bell?.isValid == true)
        app.perform(.pause); precondition(app.settings.clock?.paused != nil && app.bell==nil)
        app.perform(.pause); precondition(app.settings.clock?.deadline != nil && app.bell?.isValid==true)
        app.settings.clock?.deadline = Date(timeIntervalSinceNow:-1)
        precondition(app.expire() && !app.expire() && app.bell==nil)
        app.perform(.clock(5,true));app.perform(.end)
        precondition(app.settings.clock==nil)
        app.clearCaption()
        checkHost(db)
        print("OK · \(seen) PNG / 5 non-activating panels / drag clamp / menu / preferences / timer / import")
    }

    private static func checkHost(_ db:UserDefaults) {
        let before=db.data(forKey:"companion-v1")
        let a=Companion(defaults:db,testing:true,linked:true)
        var events=[[String:Any]]()
        a.send={events.append($0)}
        a.arrange()
        precondition(a.panels.isEmpty)
        var seq=0
        for cast in LinkedCast.allCases {
            for status in LinkedStatus.allCases {
                for style in Art.allCases {
                    seq+=1
                    let state=LinkedState(character:cast,style:style,size:.small,status:status,quiet:false,dark:style == .pixel,clock:nil)
                    a.accept(.state(seq,state))
                    a.accept(.state(seq,state))
                    precondition(events.count==seq && events.last?["seq"] as? Int == seq)
                    precondition(a.panels.count==cast.members.count && a.settings.style==style)
                    if status == .idle { precondition(a.speaker == nil) }
                    if let h=status.owner,cast.members.contains(h) {precondition(state.face(h)==status.rawValue)}
                }
            }
        }
        let paused=LinkedTimer(kind:.work,paused:true,end:0,left:75000)
        let state=LinkedState(character:.quintet,style:.pixel,size:.normal,status:.typing,quiet:true,dark:true,clock:paused)
        a.accept(.state(seq+1,state))
        precondition(!a.settings.talk && a.speaker==nil && state.face(.yaya)=="tea")
        precondition(paused.label().contains("01:15"))
        a.perform(.solo(.phoebe));a.perform(.clock(15,false));a.perform(.pause)
        precondition(a.settings.cast.count==5 && a.settings.clock==nil && a.bell==nil)
        let menu=NSMenu()
        a.populate(menu)
        let commands=menu.items+menu.items.flatMap { $0.submenu?.items ?? [] }
        for (name,op) in [("西西","character"),("标准","size"),("手绘贴纸","style"),("打开值班室","desk"),
                          ("打开观鸟手帐","birds"),("打开专注钟","focus"),("继续计时","resume")] {
            a.select(commands.first(where:{$0.title==name})!)
            precondition(events.last?["type"] as? String=="action" && events.last?["op"] as? String==op)
        }
        precondition(a.settings.cast.count==5 && a.settings.style == .pixel)
        precondition(db.data(forKey:"companion-v1")==before)
        print("OK · 80 live states / 8 casts / hidden until first frame / quiet / menu events / no local timer")
    }
}
