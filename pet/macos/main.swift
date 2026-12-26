import AppKit

@main
struct QuintetPet {
    @MainActor static func main() {
        let app = NSApplication.shared
        if CommandLine.arguments.contains("--check-bundle") {
            app.setActivationPolicy(.prohibited)
            Companion.checkBundle()
        } else {
            app.setActivationPolicy(.accessory)
            let controller = Companion()
            app.delegate = controller
            withExtendedLifetime(controller) { app.run() }
        }
    }
}
