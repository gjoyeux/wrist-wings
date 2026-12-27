import SwiftUI
import Combine
import WatchKit

struct FlightView: View {
    @State private var game = FlightGame()
    @State private var crown = 0.0
    @State private var pitch = Pitch()
    @State private var lastTick = Date()
    @FocusState private var crownFocus: Bool
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.isLuminanceReduced) private var dimmed
    @AppStorage("record") private var record = 0
    let tick = Timer.publish(every: 1.0/30, on: .main, in: .common).autoconnect()
    private let green = Color(red: 0.53, green: 0.97, blue: 0.72)
    private let amber = Color(red: 1, green: 0.78, blue: 0.33)

    private var compactReady: Bool {
        game.phase == .ready && WKInterfaceDevice.current().screenBounds.width == 187
    }

    var body: some View {
        VStack(spacing: 3) {
            HStack(spacing: 4) {
                Text("♥ \(game.lives)").foregroundStyle(green)
                Spacer(minLength: 0)
                Text("\(game.score)").lineLimit(1).minimumScaleFactor(0.7).foregroundStyle(amber)
                Spacer(minLength: 0)
                Text("R\(game.roundNumber) L\(game.level+1) ▣ \(game.remaining)").foregroundStyle(.white)
            }
            .font(.system(size: 12, weight: .bold, design: .monospaced))
            HStack(spacing: 5) {
                healthMeter("PLANE", value: game.health, tint: green)
                Spacer(minLength: 0)
                healthMeter("BASE", value: game.baseHP, tint: game.baseHP == 1 ? .red : green)
            }
            FlightCanvas(game: game)
                .clipShape(RoundedRectangle(cornerRadius: 9))
                .overlay(alignment: .top) {
                    if game.phase == .flying || game.phase == .servicing {
                        instruments
                    }
                }
                .overlay {
                    if compactReady {
                        readyPanel42
                    } else if game.phase != .servicing && game.phase != .flying && game.phase != .crashing {
                        statusPanel
                    }
                }
                .accessibilityLabel("Flight area, \(game.remaining) targets")
                .focusable()
                .focused($crownFocus)
                .digitalCrownRotation($crown, from: -180, through: 180, by: 5,
                                      sensitivity: .medium, isContinuous: true, isHapticFeedbackEnabled: false)
                .onChange(of: crown) { old, new in
                    guard game.phase == .flying, scenePhase == .active, !dimmed else { return }
                    pitch.rotate(from: old, to: new, heading: game.steeringHeading, now: ProcessInfo.processInfo.systemUptime)
                }
                .onTapGesture {
                    if game.phase == .flying { turnAround() }
                }

            HStack(spacing: 3) {
                if game.phase == .flying {
                    control("FIRE", value: "\(game.ammo)", tint: green) {
                        game.shoot(); crownFocus = true
                    }.disabled(game.ammo == 0)
                    control("BOMB", value: game.guided > 0 ? "G"+String(game.guided) : "\(game.bombs)", tint: amber) {
                        game.dropBomb(); crownFocus = true
                    }.disabled(game.bombs+game.guided == 0)
                    control("TURN", value: "↶", tint: .cyan) {
                        turnAround()
                    }
                    control("LAND", value: "↓", tint: green) {
                            if game.land() { crown = 0; WKInterfaceDevice.current().play(.success) }
                            crownFocus = true
                    }.disabled(!game.canLand)
                } else if game.phase == .servicing {
                    VStack(spacing: 2) {
                        Text(game.pitLabel + " " + String(Int(ceil(14-game.service))) + "s")
                        ProgressView(value: game.pitProgress).tint(green)
                        Text("AMMO " + String(game.ammo) + "  B " + String(game.bombs))
                    }.font(.system(size: 9, weight: .bold, design: .monospaced))
                    Button("GO") {
                        pitch = Pitch()
                        game.launch()
                        lastTick = Date()
                        crownFocus = true
                        WKInterfaceDevice.current().play(.start)
                    }.buttonStyle(.borderedProminent).tint(green).foregroundStyle(.black)
                    .frame(width:55)
                } else if game.phase == .crashing {
                    Text(game.fuel <= 0 ? "EMPTY" : "CRASH").foregroundStyle(.red)
                } else {
                    Button {
                        if game.phase == .lost { game = FlightGame() }
                        pitch = Pitch()
                        game.launch()
                        lastTick = Date()
                        crownFocus = true
                        WKInterfaceDevice.current().play(.start)
                    } label: {
                        Text(game.phase == .ready ? "TAKE OFF" : game.phase == .cleared ? "NEXT" : game.phase == .won ? "ROUND \(game.roundNumber+1)" : "RETRY")
                            .font(.system(size: 14, weight: .heavy, design: .monospaced))
                            .frame(maxWidth: .infinity, minHeight: compactReady ? 22 : 34)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(green)
                    .foregroundStyle(.black)
                }
            }
        }
        .padding(.horizontal, 3)
        .padding(.bottom, 2)
        .background(.black)
        .onAppear { crownFocus = true; lastTick = Date() }
        .onChange(of: scenePhase) { _, _ in lastTick = Date() }
        .onReceive(tick) { date in
            let dt = date.timeIntervalSince(lastTick)
            lastTick = date
            guard scenePhase == .active, !dimmed else { return }
            guard game.phase == .flying || game.phase == .servicing || game.phase == .crashing else { return }
            let oldPhase = game.phase
            let oldLives = game.lives
            let oldRemaining = game.remaining
            let oldHealth = game.health; let oldBase = game.baseHP; let oldRaid = game.raid != nil
            let command = pitch.command(heading: game.steeringHeading, y: game.p.y, now: ProcessInfo.processInfo.systemUptime)
            let wasTurning = game.turnSide != 0
            game.step(dt, crownDegrees: command)
            if !wasTurning && game.turnSide != 0 { pitch = Pitch(launching:false) }
            if game.score > record { record = game.score }
            if game.lives < oldLives || game.baseHP < oldBase { WKInterfaceDevice.current().play(.failure) }
            else if game.health < oldHealth || (!oldRaid && game.raid != nil) { WKInterfaceDevice.current().play(.notification) }
            else if game.phase == .won { WKInterfaceDevice.current().play(.success) }
            else if game.remaining < oldRemaining { WKInterfaceDevice.current().play(.click) }
            if oldPhase == .flying && game.phase != .flying { crown = 0 }
        }
    }

    private var instrumentLabel: String {
        if game.moon {
            return "◎\(5 - game.rings.count)/5 \(game.bonusTime)s"
        }
        let weather = game.level == 4 ? "STORM" : game.weather.name
        return "\(game.rank) \(weather)"
    }

    private var instruments: some View {
        HStack(spacing: 5) {
            Text(game.fuel < 15 ? "LOW!" : "FUEL")
                .foregroundStyle(game.fuel < 15 && sin(game.elapsed*8) > 0 ? Color.red : Color.white)
                .font(.system(size: 8, weight: .bold, design: .monospaced))
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(.black.opacity(0.7))
                    Capsule().fill(game.fuel < 15 ? Color.red : green)
                        .frame(width: geo.size.width * CGFloat(game.fuel / 100))
                }
            }.frame(width: 42, height: 5)
            Text(instrumentLabel)
                .font(.system(size: 8, weight: .bold, design: .monospaced))
                .foregroundStyle(game.weather.name == "CLEAR" ? .white : amber)
            if game.tankWarning || game.raid != nil {
                Text(game.tankWarning ? "TANK " + String(Int(ceil(game.tankCountdown))) : "RAID!").foregroundStyle(.pink)
                    .font(.system(size: 9, weight: .heavy, design: .monospaced))
            } else if game.canLand {
                Text("BASE").foregroundStyle(green)
                    .font(.system(size: 9, weight: .heavy, design: .monospaced))
            }
        }.padding(4).background(.black.opacity(0.7), in: Capsule())
         .padding(3)
    }

    private func healthMeter(_ title: String, value: Int, tint: Color) -> some View {
        HStack(spacing: 2) {
            Text(title).font(.system(size: 8, weight: .bold, design: .monospaced))
            ForEach(0..<3) { i in
                Capsule().fill(i < value ? tint : Color.gray.opacity(0.35)).frame(width: 8, height: 5)
            }
        }.accessibilityLabel("\(title), \(value) of 3")
    }

    private func turnAround() {
        if game.beginTurn() { pitch = Pitch(launching: false) }
        crownFocus = true
    }

    private func control(_ title: String, value: String, tint: Color, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            VStack(spacing: 1) {
                Text(title).font(.system(size: 10, weight: .heavy, design: .monospaced))
                Text(value).font(.system(size: 12, weight: .bold, design: .monospaced))
            }.frame(maxWidth: .infinity, minHeight: 36).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .foregroundStyle(tint)
        .background(tint.opacity(0.16), in: RoundedRectangle(cornerRadius: 8))
        .accessibilityLabel("\(title), \(value)")
    }

    private var readyPanel42: some View {
        VStack(spacing: 1) {
            Text(game.levelName.uppercased())
                .font(.system(size: 14, weight: .heavy, design: .monospaced))
                .foregroundStyle(green)
            Text("Crown ↑↓ · Tap sky to turn")
            Text("Protect your airfield")
            Text("Land to repair and refuel")
        }
        .font(.system(size: 10, weight: .semibold, design: .monospaced))
        .lineLimit(1)
        .minimumScaleFactor(0.9)
        .padding(.horizontal, 4)
        .padding(.vertical, 3)
        .background(.black.opacity(0.88), in: RoundedRectangle(cornerRadius: 10))
    }

    private var statusPanel: some View {
        VStack(spacing: 5) {
            Text(game.phase == .won ? "VICTORY!" : game.phase == .lost ? (game.lossReason == "base" ? "AIRFIELD LOST" : "GAME OVER") : game.phase == .cleared ? "NEXT MISSION" : game.levelName.uppercased())
                .font(.system(size: 16, weight: .heavy, design: .monospaced))
                .foregroundStyle(game.phase == .lost ? Color.red : green)
            if game.phase == .ready {
                Text("Crown: up / down\nTap sky to turn.")
                Text("Protect your airfield.\nLand to repair and refuel.")
            } else if game.phase == .won {
                Text("Green Valley")
                Text("Faster raids and fire")
            } else if game.phase == .cleared {
                Text(Level.all[game.level+1].name)
                if game.level == 3 { Text("Dodge the clouds") }
                if game.level == 4 { Text("30s • Rings + UFOs") }
                Text("\(game.score) points")
            } else {
                Text("\(game.score) points\nBest: \(record)")
            }
        }
        .font(.system(size: 11, weight: .semibold, design: .monospaced))
        .multilineTextAlignment(.center)
        .padding(9)
        .background(.black.opacity(0.88), in: RoundedRectangle(cornerRadius: 10))
    }
}
