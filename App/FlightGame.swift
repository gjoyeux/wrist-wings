import Foundation

// Original arcade rules. Coordinates deliberately use a small fictional world.
struct V2: Equatable {
    var x: Double
    var y: Double
    static func + (a: V2, b: V2) -> V2 { V2(x: a.x+b.x, y: a.y+b.y) }
    static func * (v: V2, k: Double) -> V2 { V2(x: v.x*k, y: v.y*k) }
}
struct Shot: Identifiable {
    let id: Int
    var p: V2
    var v: V2
    var life: Double
    let bomb: Bool
}
struct Hangar: Identifiable {
    let id: Int
    let x: Double
    var hp: Int
}
struct Rival: Identifiable {
    let id: Int
    var p: V2
    var phase: Double
    var hp: Int = 1
}
struct Spark: Identifiable {
    let id: Int
    let p: V2
    var life: Double = 0.45
}
struct FlightGame {
    enum Phase: Equatable { case ready, flying, won, lost }
    static let worldWidth = 1120.0
    static let groundY = 142.0
    static let runway = 100.0
    var phase: Phase = .ready
    var p = V2(x: runway, y: groundY-6)
    var heading = 0.0
    var fuel = 100.0
    var ammo = 50
    var bombs = 8
    var lives = 3
    var score = 0
    var elapsed = 0.0
    var immunity = 0.0
    var cooldown = 0.0
    var bombCooldown = 0.0
    var shots: [Shot] = []
    var hangars = [Hangar(id: 1, x: 460, hp: 1), Hangar(id: 2, x: 715, hp: 1), Hangar(id: 3, x: 925, hp: 2)]
    var rivals = [Rival(id: 10, p: V2(x: 650, y: 58), phase: 0), Rival(id: 11, p: V2(x: 880, y: 38), phase: 2.4)]
    var sparks: [Spark] = []
    private var nextID = 100
    var remaining: Int { hangars.filter { $0.hp > 0 }.count }
    var canLand: Bool {
        phase == .flying && abs(p.x-Self.runway) < 52 && p.y > 112 &&
        abs(sin(heading)) < 0.60
    }
    static func wrap(_ angle: Double) -> Double {
        atan2(sin(angle), cos(angle))
    }
    mutating func launch() {
        guard phase == .ready else { return }
        phase = .flying
        p = V2(x: Self.runway, y: 126)
        heading = -0.16
        immunity = 1.5
    }
    mutating func land() -> Bool {
        guard canLand else { return false }
        resetPlane()
        phase = .ready
        return true
    }
    mutating private func resetPlane() {
        p = V2(x: Self.runway, y: Self.groundY-6)
        heading = 0
        fuel = 100
        ammo = 50
        bombs = 8
        shots.removeAll()
        cooldown = 0
        bombCooldown = 0
    }
    mutating func crash() {
        guard phase == .flying else { return }
        lives -= 1
        addSpark(at: p)
        if lives <= 0 { phase = .lost; shots.removeAll() }
        else { resetPlane(); phase = .ready }
    }
    mutating private func addSpark(at point: V2) {
        nextID += 1
        sparks.append(Spark(id: nextID, p: point))
    }
    mutating func shoot() {
        guard phase == .flying, ammo > 0, cooldown <= 0 else { return }
        ammo -= 1
        cooldown = 0.17
        let d = V2(x: cos(heading), y: sin(heading))
        nextID += 1
        shots.append(Shot(id: nextID, p: p+d*10, v: d*225, life: 0.8, bomb: false))
    }
    mutating func dropBomb() {
        guard phase == .flying, bombs > 0, bombCooldown <= 0 else { return }
        bombs -= 1
        bombCooldown = 0.30
        nextID += 1
        shots.append(Shot(id: nextID, p: p+V2(x: 0, y: 5),
                          v: V2(x: cos(heading)*36, y: max(10, sin(heading)*36)), life: 3, bomb: true))
    }
    mutating func step(_ delta: Double, crownDegrees: Double) {
        guard phase == .flying, delta.isFinite, crownDegrees.isFinite else { return }
        let dt = min(max(delta, 0), 0.05)
        elapsed += dt
        cooldown -= dt
        bombCooldown -= dt
        immunity -= dt
        let target = -crownDegrees * .pi / 180
        let error = Self.wrap(target-heading)
        heading = Self.wrap(heading + min(max(error, -3.4*dt), 3.4*dt))
        let speed = 61.0 + sin(heading)*8
        p = p+V2(x: cos(heading), y: sin(heading))*speed*dt
        p.x = min(max(p.x, 8), Self.worldWidth-8)
        p.y = max(10,p.y)
        fuel = max(0, fuel-dt*1.35)
        if p.y >= Self.groundY-5 {
            if land() { return }
            crash(); return
        }
        if fuel <= 0 { crash(); return }
        for i in rivals.indices where rivals[i].hp > 0 {
            let time = elapsed*0.52+rivals[i].phase
            rivals[i].p = V2(x: (i == 0 ? 650 : 880)+105*sin(time), y: 51+20*cos(time*1.3))
            if immunity <= 0 && distance(p, rivals[i].p) < 11 {
                crash(); return
            }
        }
        for i in shots.indices {
            if shots[i].bomb { shots[i].v.y += dt*110 }
            shots[i].p = shots[i].p+shots[i].v*dt
            shots[i].life -= dt
        }
        for i in shots.indices where shots[i].life > 0 {
            let s = shots[i]
            if s.bomb && s.p.y >= Self.groundY-3 {
                for j in hangars.indices where hangars[j].hp > 0 && abs(hangars[j].x-s.p.x) <= 23 {
                    hangars[j].hp -= 1
                    if hangars[j].hp == 0 { score += 100 }
                }
                addSpark(at: V2(x: s.p.x, y: Self.groundY-4))
                shots[i].life = 0
            } else if !s.bomb {
                for j in rivals.indices where rivals[j].hp > 0 && distance(s.p, rivals[j].p) < 9 {
                    rivals[j].hp = 0
                    score += 50
                    addSpark(at: rivals[j].p)
                    shots[i].life = 0
                    break
                }
                if s.p.y >= Self.groundY { shots[i].life = 0 }
            }
        }
        shots.removeAll { $0.life <= 0 || $0.p.x < -5 || $0.p.x > Self.worldWidth+5 || $0.p.y < -20 }
        for i in sparks.indices { sparks[i].life -= dt }
        sparks.removeAll { $0.life <= 0 }
        if remaining == 0 { phase = .won }
    }
    private func distance(_ a: V2, _ b: V2) -> Double {
        hypot(a.x-b.x, a.y-b.y)
    }
}
