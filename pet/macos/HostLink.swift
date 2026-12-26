import Foundation
import Darwin

/// Version 1 is deliberately a closed vocabulary. No free-form dialogue,
/// identifiers, paths, URLs, or shell commands cross this pipe.
enum LinkedCast: String, CaseIterable {
    case phoebe, nuo, ai, yaya, xixi, trio, quartet, quintet

    var members: [Hero] {
        switch self {
        case .trio: return [.phoebe,.nuo,.ai]
        case .quartet: return [.phoebe,.nuo,.ai,.yaya]
        case .quintet: return [.phoebe,.nuo,.ai,.yaya,.xixi]
        default: return [Hero(rawValue:rawValue)!]
        }
    }
    var label: String {
        switch self {
        case .trio: return "三人同框"
        case .quartet: return "四人同框"
        case .quintet: return "五人同框"
        default: return members[0].display
        }
    }
}

enum LinkedStatus: String, CaseIterable {
    case idle, typing, ask, mail, oops
    var label: String {
        switch self {
        case .idle: return "空闲"
        case .typing: return "正在工作"
        case .ask: return "等待确认"
        case .mail: return "有新消息"
        case .oops: return "需要检查"
        }
    }
    var owner: Hero? {
        switch self {
        case .idle: return nil
        case .typing: return .phoebe
        case .ask, .mail: return .ai
        case .oops: return .nuo
        }
    }
}

struct LinkedTimer: Equatable {
    enum Kind: String { case work, rest }
    let kind: Kind
    let paused: Bool
    let end, left: Int

    var face: String { paused ? "tea" : kind == .rest ? "nap" : "work2" }
    func label(at now: Date = Date()) -> String {
        let millis = paused ? left : max(0,end - Int(now.timeIntervalSince1970 * 1000))
        let seconds=(millis+999)/1000
        let name=kind == .work ? "专注" : "休息"
        guard seconds>0 else { return name + " · 等待 DSH 更新" }
        return name + (paused ? "已暂停" : "中") + String(format:" · %02ld:%02ld",seconds/60,seconds%60)
    }
}

struct LinkedState: Equatable {
    let character: LinkedCast
    let style: Art
    let size: Size
    let status: LinkedStatus
    let quiet: Bool
    let dark: Bool
    let clock: LinkedTimer?

    /// Preserve native session semantics. No celebration on idle or unread,
    /// and a running timer never invents its own completion or next phase.
    func face(_ hero: Hero) -> String {
        let single = character.members.count == 1
        if status != .idle && (single || status.owner == hero) { return status.rawValue }
        if let clock, single || hero == .yaya {
            if single && hero != .yaya && !clock.paused && clock.kind == .work { return "typing" }
            return clock.face
        }
        if hero == .xixi && !single {
            if status == .typing { return "work0" }
            if status == .mail { return "work3" }
            return dark ? "work6" : "peek"
        }
        return "hello"
    }
}

enum HostCommand: Equatable {
    case state(Int,LinkedState), recover, stop

    static let limit=4096
    private static func natural(_ value:Any?) -> Int? {
        guard let n=value as? NSNumber,CFGetTypeID(n) != CFBooleanGetTypeID(),
              ["i","s","q","l","Q"].contains(String(cString:n.objCType)),
              let i=Int(n.stringValue),(0...9_007_199_254_740_991).contains(i) else {return nil}
        return i
    }
    private static func boolean(_ value:Any?) -> Bool? {
        guard let n=value as? NSNumber, CFGetTypeID(n)==CFBooleanGetTypeID() else {return nil}
        return n.boolValue
    }
    private static func token<T:RawRepresentable>(_ value:Any?) -> T? where T.RawValue==String {
        guard let s=value as? String else {return nil}
        return T(rawValue:s)
    }

    static func parse(_ bytes: Data) -> HostCommand? {
        guard bytes.count<=limit, !bytes.contains(0), String(data:bytes,encoding:.utf8) != nil,
              let raw=try? JSONSerialization.jsonObject(with:bytes) as? [String:Any],
              let kind=raw["type"] as? String else {return nil}
        // All admitted strings are fixed ASCII tokens with no colon. Counting
        // separators rejects duplicate keys that JSONSerialization would merge.
        let pairs=bytes.reduce(0){$0 + ($1==58 ? 1:0)}
        if kind == "stop" || kind == "recover" {
            guard raw.count==1 && pairs==1 else {return nil}
            return kind=="stop" ? .stop : .recover
        }
        guard kind=="state",raw.count==10,natural(raw["v"])==1,
              let seq=natural(raw["seq"]),
              let cast:LinkedCast=token(raw["character"]),
              let style:Art=token(raw["style"]),let size:Size=token(raw["size"]),
              let status:LinkedStatus=token(raw["status"]),
              let quiet=boolean(raw["quiet"]),let dark=boolean(raw["dark"]) else {return nil}
        let clock:LinkedTimer?
        if raw["clock"] is NSNull { guard pairs==10 else {return nil};clock=nil }
        else {
            guard let c=raw["clock"] as? [String:Any],c.count==4,pairs==14,
                  let mode:LinkedTimer.Kind=token(c["type"]),let paused=boolean(c["paused"]),
                  let end=natural(c["end"]),let left=natural(c["left"]),
                  paused ? end==0 : left==0 && end>0 else {return nil}
            clock=LinkedTimer(kind:mode,paused:paused,end:end,left:left)
        }
        return .state(seq,LinkedState(character:cast,style:style,size:size,status:status,
                                      quiet:quiet,dark:dark,clock:clock))
    }
}

enum LinkedAction {
    case character(LinkedCast), style(Art), size(Size), pause, resume, focus, desk, birds
    var payload: [String:Any] {
        var object: [String:Any] = ["type":"action"]
        switch self {
        case .character(let member): object["op"]="character"; object["value"]=member.rawValue
        case .style(let art): object["op"]="style"; object["value"]=art.rawValue
        case .size(let size): object["op"]="size"; object["value"]=size.rawValue
        case .pause: object["op"]="pause"
        case .resume: object["op"]="resume"
        case .focus: object["op"]="focus"
        case .desk: object["op"]="desk"
        case .birds: object["op"]="birds"
        }
        return object
    }
}

/// One bounded line in memory. Partial frames, oversized records and unknown
/// commands are discarded without echoing input. EOF always ends this child.
struct LinkFramer {
    private var bytes=Data()
    private var dropping=false

    mutating func feed(_ input: ArraySlice<UInt8>, handler:(HostCommand)->Void) {
        for byte in input {
            if byte == 10 {
                if !dropping, let command=HostCommand.parse(bytes) { handler(command) }
                bytes.removeAll(keepingCapacity:true)
                dropping=false
            } else if !dropping {
                if bytes.count < HostCommand.limit {bytes.append(byte)}
                else {dropping=true}
            }
        }
    }
}

enum HostPipe {
    static func start(_ receive: @escaping @MainActor (HostCommand)->Void) {
        DispatchQueue(label:"local.dsh.quintet.input").async {
            var buffer=[UInt8](repeating:0,count:HostCommand.limit)
            var frame=LinkFramer()
            // Main-queue handoff provides backpressure instead of accumulating
            // unbounded dispatch work when the application is busy.
            let dispatch: (HostCommand)->Void = { command in
                DispatchQueue.main.sync { receive(command) }
            }
            while true {
                let size=buffer.withUnsafeMutableBytes { Darwin.read(STDIN_FILENO,$0.baseAddress,$0.count) }
                if size == -1 && errno == EINTR {continue}
                guard size>0 else { dispatch(.stop);return }
                frame.feed(buffer.prefix(size),handler:dispatch)
            }
        }
    }

    @MainActor static func send(_ payload:[String:Any]) {
        guard var data=try? JSONSerialization.data(withJSONObject:payload) else {return}
        data.append(10)
        // Each event fits within PIPE_BUF. Do not buffer in stdout's stdio layer.
        data.withUnsafeBytes { bytes in
            var count=0
            while count<bytes.count {
                let wrote=Darwin.write(STDOUT_FILENO,bytes.baseAddress?.advanced(by:count),bytes.count-count)
                if wrote == -1 && errno == EINTR {continue}
                if wrote<=0 {return}
                count += wrote
            }
        }
    }
}
