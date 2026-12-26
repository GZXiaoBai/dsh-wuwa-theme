import Foundation

enum Hero: String, Codable, CaseIterable {
    case phoebe, nuo, ai, yaya, xixi
    var display: String {
        switch self {
        case .phoebe: return "菲比啾比"
        case .nuo: return "弗糯糯"
        case .ai: return "小爱"
        case .yaya: return "娅娅"
        case .xixi: return "西西"
        }
    }
    var color: UInt32 {
        switch self {
        case .phoebe: return 0x245493
        case .nuo: return 0x912a47
        case .ai: return 0x973c74
        case .yaya: return 0x674292
        case .xixi: return 0x944421
        }
    }
    var specialty: [String] {
        switch self {
        case .phoebe: return ["抱紧键盘","整理文件","抄进笔记","面包枕头","早起开工","收好电线","便签提醒","准时收工"]
        case .nuo: return ["寻找线索","核对清单","热可可","有点乱","找到了","换副眼镜","起拍","小青蛙"]
        case .ai: return ["发出信号","举起提示牌","收到来信","庆祝一下","星际接线员","看星图","纸飞机","点火"]
        case .yaya: return ["对台本","抱紧小熊","专注计时","谢幕","开拍","沙漏","犯困","小奖牌"]
        case .xixi: return ["解读符文","橘橘宝","观鸟图鉴","举起相机","只拍到尾巴","明日书签","夜间观测","下课啦"]
        }
    }
    /// Lines are chosen only after a local interaction. No user content is involved.
    func line(_ kind: Gesture) -> String {
        let lines: [String]
        switch self {
        case .phoebe:
            lines = ["别摸帽子，里面藏着小面包！","先带上我的键盘呀！","好啦，在这里陪你。","咬一口，再留一口给你。","茶还热着，慢慢喝。","稍微趴一下，叫我就好。","我来陪你敲这一行。","空格键里有面包屑。"]
        case .nuo:
            lines = ["头发乱了……再摸一下也行。","等、等一下，放大镜！","这里的线索看得更清楚了。","悄悄收下一块小饼干。","这杯可可有双份棉花糖。","让我靠着谱架歇一会。","轻一点，我在听每个音。","我发现了可疑的面包屑。"]
        case .ai:
            lines = ["摸头信号，接收成功！","星际航行，出发！","着陆啦。新坐标收到！","能量补给收到，分你一半！","星星冰块正在杯里转圈。","小爱进入省电模式。","频道静音，我陪你。","报告，找到一颗糖果星球！"]
        case .yaya:
            lines = ["这一幕叫《被你发现》！","小熊也要一起上台！","新舞台，灯光就位。","甜点时间，小熊先挑。","幕间茶会，现在开始。","落幕了，给眼睛放个假。","我来守着这段安静时光。","下一个节目，由小熊主持。"]
        case .xixi:
            lines = ["嘻嘻，今天的橘子归你！","诶？我也会飞啦！","落地！刚才那只是什么鸟？","一人一瓣，刚好够分。","把橘子放进茶里试试看。","嘘，小鸟也要打盹。","翻开图鉴，我在这里陪你。","快看，拍到……一小截尾巴。"]
        }
        return lines[kind.rawValue]
    }
}

enum Gesture: Int {
    case pat, drag, release, snack, tea, rest, focus, surprise
    var face: String {
        switch self {
        case .pat: return ["love","star","pass","peek"].randomElement()!
        case .drag: return "gasp"
        case .release: return "pout"
        case .snack: return "love"
        case .tea: return "tea"
        case .rest: return "nap"
        case .focus: return "typing"
        case .surprise: return "idea"
        }
    }
}

let expressions = ["hello","peek","nap","typing","ask","mail","oops","pass","tears","debug","love","book","tea","gasp","pout","idea","star"] + (0..<8).map { "work\($0)" }
let expressionNames = ["招手","探头","打盹","敲代码","举手","信封","冒汗","点赞","眼泪","找问题","比心","看书","喝茶","惊讶","鼓嘴","灵感","星星"]
enum Art: String, Codable, CaseIterable {
    case sticker, pixel
    var display: String { self == .pixel ? "像素冒险" : "手绘贴纸" }
}
enum Size: String, Codable, CaseIterable {
    case small, normal, large
    var side: CGFloat {
        switch self { case .small: return 96; case .normal: return 144; case .large: return 192 }
    }
    var display: String {
        switch self { case .small: return "小巧"; case .normal: return "标准"; case .large: return "大图" }
    }
}

struct Look: Decodable {
    let character: Hero
    let style: Art
    let size: Size
    static func parse(_ data: Data) throws -> Look {
        guard data.count <= 4096,
              let map = try JSONSerialization.jsonObject(with: data) as? [String:String],
              Set(map.keys) == ["character","style","size"] else { throw ImportError.invalid }
        return try JSONDecoder().decode(Look.self, from: data)
    }
    enum ImportError: Error { case invalid }
}

struct Clock: Codable {
    let isRest: Bool
    let minutes: Int
    var deadline: Date?
    var paused: TimeInterval?
    init(minutes: Int, rest: Bool, now: Date) {
        self.isRest = rest
        self.minutes = minutes
        self.deadline = now.addingTimeInterval(Double(minutes) * 60)
    }
    var name: String { isRest ? "休息" : "专注" }
    func remaining(_ now: Date) -> TimeInterval { max(0, paused ?? deadline?.timeIntervalSince(now) ?? 0) }
    mutating func toggle(_ now: Date) {
        if let left = paused { deadline = now.addingTimeInterval(left); paused = nil }
        else { paused = remaining(now); deadline = nil }
    }
}

struct Preferences: Codable {
    var cast: Set<Hero> = [.xixi]
    var selected: Hero = .xixi
    var style: Art = .sticker
    var size: Size = .normal
    var pinned = true
    var talk = true
    var clickThrough = false
    var poses: [String:String] = [:]
    var positions: [String:CGPoint] = [:]
    var clock: Clock?
    mutating func apply(_ look: Look) {
        cast = [look.character]; selected = look.character
        style = look.style; size = look.size
    }
}

/// Coordinates here are screen points (bottom left origin) from NSScreen.visibleFrame.
enum Placement {
    static func intersect(_ point: CGPoint, screens: [CGRect], size: CGSize) -> CGRect {
        precondition(!screens.isEmpty)
        return screens.min(by: { distance(point, $0) < distance(point, $1) })!
    }
    private static func distance(_ p: CGPoint, _ frame: CGRect) -> CGFloat {
        let x = max(0, frame.minX - p.x, p.x - frame.maxX)
        let y = max(0, frame.minY - p.y, p.y - frame.maxY)
        return x*x + y*y
    }
    static func safe(_ origin: CGPoint, _ size: CGSize, _ area: CGRect) -> CGPoint {
        CGPoint(x:max(area.minX,min(origin.x,area.maxX-size.width)),y:max(area.minY,min(origin.y,area.maxY-size.height)))
    }
    static func free(_ size: CGSize, _ screen: CGRect, _ others: [CGRect]) -> CGPoint {
        let cols = max(1, Int((screen.width - 12)/(size.width + 8)))
        let rows = max(1, Int((screen.height - 12)/(size.height + 8)))
        for i in 0..<(rows * cols) {
            let x = screen.maxX - 12 - size.width - CGFloat(i%cols)*(size.width+8)
            let y = screen.minY + 12 + CGFloat(i/cols)*(size.height+8)
            let box = CGRect(origin: safe(CGPoint(x:x,y:y),size,screen), size:size)
            if !others.contains(where:{box.intersects($0)}) { return box.origin }
        }
        return safe(screen.origin,size,screen)
    }
}
