import AppKit

@main
struct QuintetPet {
    @MainActor static func main() {
        let arguments = CommandLine.arguments
        let linked = arguments.contains("--dsh-linked")
        let check = arguments.contains("--check-bundle")
        let testing = linked && arguments.contains("--check")
        if !linked && !check && Bundle.main.object(forInfoDictionaryKey:"DSHLinkedOnly") as? Bool == true {
            return
        }
        if linked { signal(SIGPIPE,SIG_IGN) }
        let app = NSApplication.shared
        if check {
            app.setActivationPolicy(.prohibited)
            Companion.checkBundle()
        } else {
            app.setActivationPolicy(testing ? .prohibited : .accessory)
            let controller = Companion(testing:testing,linked:linked)
            app.delegate = controller
            withExtendedLifetime(controller) { app.run() }
        }
    }
}
