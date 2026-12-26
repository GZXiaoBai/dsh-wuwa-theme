import AppKit

final class FloatingPanel: NSPanel {
    init(size: NSSize) {
        super.init(contentRect: NSRect(origin:.zero,size:size), styleMask:[.borderless,.nonactivatingPanel],
                   backing:.buffered,defer:false)
        isFloatingPanel = true
        becomesKeyOnlyIfNeeded = true
        hidesOnDeactivate = false
        isOpaque = false
        backgroundColor = .clear
        hasShadow = false
        isReleasedWhenClosed = false
        animationBehavior = .none
        isMovable = false
        collectionBehavior = [.canJoinAllSpaces,.fullScreenAuxiliary,.ignoresCycle,.transient]
        isExcludedFromWindowsMenu = true
    }
    override var canBecomeKey: Bool { false }
    override var canBecomeMain: Bool { false }
}

final class Portrait: NSView {
    let hero: Hero
    var style: Art = .sticker
    weak var host: Companion?
    private var image: NSImage?
    private var down: NSPoint?
    private var offset: NSPoint = .zero
    private var dragging = false

    init(hero: Hero) {
        self.hero = hero
        super.init(frame:.zero)
        setAccessibilityElement(true)
        setAccessibilityRole(.button)
        setAccessibilityLabel(hero.display)
        setAccessibilityHelp("点击摸头，拖动位置，右键打开菜单")
    }
    required init?(coder: NSCoder) { fatalError() }
    override func accessibilityPerformPress() -> Bool { host?.react(hero,.pat); return true }
    override func acceptsFirstMouse(for event: NSEvent?) -> Bool { true }
    override var acceptsFirstResponder: Bool { false }
    func show(_ art: Art, _ face: String) {
        style = art
        image = Self.resource(hero, art, face) ?? Self.resource(hero, art, "hello")
        needsDisplay = true
    }
    static func resource(_ hero: Hero, _ art: Art, _ face: String) -> NSImage? {
        guard expressions.contains(face), let url = Bundle.main.url(forResource:face, withExtension:"png",
                subdirectory:"Cast/\(hero.rawValue)/\(art.rawValue)") else { return nil }
        return NSImage(contentsOf:url)
    }
    override func draw(_ dirtyRect: NSRect) {
        NSColor.clear.setFill(); bounds.fill(using:.copy)
        guard let picture = image else { return }
        let scale = window?.backingScaleFactor ?? 1
        let cell = CGFloat(picture.representations.first?.pixelsWide ?? 0)
        var side = min(bounds.width,bounds.height)
        if style == .pixel && cell > 0 && side*scale >= cell {
            side = floor(side*scale/cell) * cell / scale
        }
        let origin = round((bounds.width-side)*scale/2)/scale
        let dest = NSRect(x:origin,y:origin,width:side,height:side)
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current?.imageInterpolation = style == .pixel ? .none : .high
        picture.draw(in:dest,from:.zero,operation:.sourceOver,fraction:1)
        NSGraphicsContext.restoreGraphicsState()
    }
    override func viewDidChangeBackingProperties() { needsDisplay = true }
    override func mouseDown(with e: NSEvent) {
        if e.modifierFlags.contains(.control) { rightMouseDown(with:e); return }
        down = window?.convertPoint(toScreen:e.locationInWindow)
        offset = e.locationInWindow
        dragging = false
    }
    override func mouseDragged(with e: NSEvent) {
        guard let origin=down, let pointer=window?.convertPoint(toScreen:e.locationInWindow) else { return }
        if !dragging {
            guard hypot(pointer.x-origin.x,pointer.y-origin.y) >= 4 else { return }
            dragging = true
            host?.react(hero,.drag)
        }
        host?.move(hero,pointer,offset)
    }
    override func mouseUp(with e: NSEvent) {
        guard down != nil else { return }
        down = nil
        if dragging { dragging = false; host?.land(hero) }
        else { host?.react(hero,.pat) }
    }
    override func rightMouseDown(with e: NSEvent) { host?.popup(hero,e,self) }
}

private func hue(_ rgb: UInt32) -> NSColor {
    NSColor(srgbRed:CGFloat((rgb>>16)&255)/255,green:CGFloat((rgb>>8)&255)/255,
            blue:CGFloat(rgb&255)/255,alpha:1)
}

/// A compact, noninteractive caption on its own mouse-transparent panel.
final class Caption: NSView {
    var hero = Hero.xixi
    var style = Art.sticker
    var words = ""
    var label = ""

    override func draw(_ dirtyRect: NSRect) {
        NSColor.clear.setFill(); bounds.fill(using:.copy)
        let px = style == .pixel
        let dark = effectiveAppearance.bestMatch(from:[.darkAqua,.aqua]) == .darkAqua
        let outline = hue(dark ? 0x161129 : 0x40334d)
        let paper = hue(dark ? 0x302942 : 0xfffbf4)
        let text = hue(dark ? 0xfff8e5 : 0x33263a)
        let mark = dark ? hue(0xffd399) : hue(hero.color)
        let area = bounds.insetBy(dx:3,dy:3)
        let radius:CGFloat = px ? 2 : 16
        let field = NSBezierPath(roundedRect:area,xRadius:radius,yRadius:radius)
        outline.withAlphaComponent(px ? 1 : 0.36).setFill()
        NSBezierPath(roundedRect:area.offsetBy(dx:2,dy:-2),xRadius:radius,yRadius:radius).fill()
        paper.setFill(); field.fill()
        (px ? outline : mark).setStroke(); field.lineWidth=px ? 2:1.4;field.stroke()
        let pos = NSRect(x:15,y:area.maxY-21,width:8,height:8)
        mark.setFill()
        if px { pos.fill() } else { NSBezierPath(ovalIn:pos).fill() }
        let attrs: [NSAttributedString.Key:Any] = [.font:NSFont.systemFont(ofSize:11,weight:.bold),.foregroundColor:mark]
        (hero.display+"   /   "+label as NSString).draw(at:NSPoint(x:29,y:area.maxY-24),withAttributes:attrs)
        let body: [NSAttributedString.Key:Any] = [.font:NSFont.systemFont(ofSize:13,weight:.medium),.foregroundColor:text]
        (words as NSString).draw(with:NSRect(x:15,y:9,width:area.width-24,height:area.height-36),
                                  options:[.usesLineFragmentOrigin,.usesFontLeading],attributes:body,context:nil)
    }
}
