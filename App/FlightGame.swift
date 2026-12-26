import Foundation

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
    var enemy = false
    var guided = false
}
struct Hangar: Identifiable {
    let id: Int
    let x: Double
    var hp: Int
    var kind = 0
    var cooldown = 0.0
}
struct Rival: Identifiable {
    let id: Int
    var p: V2
    let home: Double
    var phase: Double
    var hp: Int = 1
}
struct Spark: Identifiable {
    let id: Int
    let p: V2
    var life: Double = 0.9
}
struct Level {
    let name: String
    let terrain: [(Double,Double)]
    let targets: [(Double,Int,Int)]
    let rivals: Int
    static let all: [Level] = [
        Level(name: "Green Valley", terrain: [(0,142),(165,142),(240,132),(320,142),(410,142),(500,133),(580,142),(740,142),(830,132),(930,142),(1120,142)], targets: [(460,1,0),(715,1,0),(925,2,0)], rivals: 2),
        Level(name: "Alpine Pass", terrain: [(0,142),(170,142),(245,119),(320,71),(390,112),(445,142),(515,142),(590,113),(650,60),(710,103),(780,142),(930,142),(1010,95),(1120,120)], targets: [(480,1,0),(790,1,1),(920,2,0),(1060,1,1)], rivals: 2),
        Level(name: "Desert Canyon", terrain: [(0,142),(172,142),(250,104),(330,104),(390,143),(500,143),(555,96),(640,96),(720,142),(800,142),(880,103),(950,103),(1020,142),(1120,142)], targets: [(290,1,1),(455,2,0),(610,1,1),(775,1,0),(930,2,1),(1060,1,0)], rivals: 3),
        Level(name: "Coral Sea", terrain: [(0, 142), (1120, 142)], targets: [(355, 1, 0), (515, 1, 1), (680, 1, 0), (845, 1, 1), (1020, 1, 0)], rivals: 3),
        Level(name: "Thunder Pass", terrain: [(0, 142), (180, 142), (330, 130), (435, 109), (490, 139), (655, 133), (750, 100), (820, 140), (990, 124), (1120, 142)], targets: [(330, 1, 0), (490, 1, 1), (655, 1, 0), (820, 1, 1), (990, 1, 0)], rivals: 3),
        Level(name: "Moon Rush", terrain: [(0, 142), (170, 142), (245, 112), (370, 146), (505, 123), (610, 143), (750, 117), (885, 146), (990, 112), (1120, 142)], targets: [], rivals: 5)
    ]
    func ground(_ x: Double) -> Double {
        for i in 1..<terrain.count where x <= terrain[i].0 {
            let (x0,y0)=terrain[i-1], (x1,y1)=terrain[i]
            return y0+(y1-y0)*min(max((x-x0)/(x1-x0),0),1)
        }
        return terrain.last?.1 ?? 142
    }
}
struct ArcadeWeather {
    let name: String
    let dx: Double
    let dy: Double

    static func at(level: Int, elapsed: Double) -> ArcadeWeather {
        let cycle = (elapsed.truncatingRemainder(dividingBy:24)+24).truncatingRemainder(dividingBy:24)
        if level == 5 || cycle < 4 || cycle >= 18 { return ArcadeWeather(name:"CLEAR",dx:0,dy:0) }
        let wave = sin(elapsed*1.6), lift = cos(elapsed*1.1)
        return [
            ArcadeWeather(name:"RAIN",dx:5*wave,dy:1.2*lift),
            ArcadeWeather(name:"SNOW",dx:3*wave,dy:2.4*lift),
            ArcadeWeather(name:"DUST",dx:7*wave,dy:1.7*lift)
        ][level >= 3 ? 0 : level]
    }
}
struct FlightGame {
    enum Phase: Equatable { case ready, crashing, flying, servicing, cleared, won, lost }
    static let worldWidth = 1120.0
    static let groundY = 142.0
    static let runway = 100.0
    var roundNumber = 1
    var delayScale: Double { 1 - 0.08 * Double(min(roundNumber-1,5)) }
    var level = 0
    var phase: Phase = .ready
    var p = V2(x: runway, y: groundY-10)
    var health = 3
    var baseHP = 3
    var raid: V2? = nil
    var tanks: [Double] = []
    var tankTimer = 3.0
    var tankCountdown = 6.0
    var tankWarning: Bool { tanks.first == Self.runway + 90 && tankCountdown <= 6 }
    var pulseX: Double? { tankWarning && tankCountdown <= 2 ? Self.runway + 45*tankCountdown : nil }
    var service = 0.0
    var airCooldown = 0.0
    var raidTimer = 16.0
    var lossReason: String? = nil
    var heading = 0.0
    var fuel = 100.0
    var ammo = 50
    var bombs = 8
    var lives = 3
    var guided = 0, rankStart = 0
    var crate = true, pilot = true
    var salute = 0.0, fall = 0.0, startY = 0.0
    var rank: String {
        let n = score-rankStart
        return n >= 600 ? "LEGEND" : n >= 300 ? "ACE" : n >= 100 ? "PILOT" : "CADET"
    }
    var crateY: Double { min(ground(260)-8,18+7*elapsed) }
    var score = 0
    var elapsed = 0.0
    var immunity = 0.0
    var cooldown = 0.0
    var bombCooldown = 0.0
    var shots: [Shot] = []
    var hangars: [Hangar] = []
    var rivals: [Rival] = []
    var sparks: [Spark] = []
    private var nextID = 100
    init() { loadLevel() }
    var weather: ArcadeWeather { ArcadeWeather.at(level: level, elapsed: elapsed) }
    var levelName: String { Level.all[level].name }
    var moon: Bool { level == 5 }
    var clouds: [V2] { level == 4 ? [V2(x:325,y:36),V2(x:595,y:57),V2(x:875,y:45)] : [] }
    var rings: [V2] = []
    var bonusTime: Int { max(0,Int(ceil(30-elapsed))) }
    var remaining: Int { moon ? rivals.filter { $0.hp > 0 }.count : hangars.filter { $0.hp > 0 }.count }
    func ground(_ x: Double) -> Double { Level.all[level].ground(x) }
    static func uprightFlip(_ angle: Double) -> Double { cos(angle)<0 ? -1 : 1 }
    var canLand: Bool {
        !moon && phase == .flying && abs(p.x-Self.runway) <= 100
    }
    static func wrap(_ angle: Double) -> Double { atan2(sin(angle), cos(angle)) }
    mutating private func loadLevel() {
        rings = moon ? [V2(x:195,y:76),V2(x:340,y:46),V2(x:515,y:92),V2(x:695,y:56),V2(x:895,y:79)] : []
        crate = !moon; pilot = !moon; salute = 0
        elapsed = 0; airCooldown = 0; sparks.removeAll(); baseHP = 3; raid = nil; raidTimer = [16.0,14.0,12.0][min(level,2)] * delayScale; lossReason = nil
        let current = Level.all[level]
        hangars = current.targets.enumerated().map { i,t in
            Hangar(id:i+1,x:t.0,hp:t.1,kind:t.2,cooldown:1.5+Double(i)*0.48)
        }
        tanks = []; tankTimer = 3; tankCountdown = 6; service = 0
        rivals = hangars.filter { $0.kind == 0 }.prefix(current.rivals).map { h in
            Rival(id:10+h.id,p:V2(x:h.x,y:current.ground(h.x)-8),home:h.x,phase:0)
        }
        if moon {
            rivals = [240.0,425,605,790,975].map { x in
                Rival(id:Int(x),p:V2(x:x,y:70),home:x,phase:1)
            }
        }
        resetPlane()
    }
    private(set) var turnTime = 0.0
    private(set) var turnSide = 0.0
    var steeringHeading: Double {
        turnSide == 0 ? heading : (turnSide > 0 ? Double.pi : 0)
    }
    mutating func beginTurn() -> Bool {
        guard phase == .flying, turnSide == 0 else { return false }
        turnSide = Self.uprightFlip(heading)
        turnTime = 0
        heading = turnSide > 0 ? 0 : .pi
        return true
    }
    mutating func launch() {
        if phase == .servicing {
            let side = service < 2 ? arrival.side : 1
            salute = service >= 14 ? 1.5 : 0
            phase = .flying
            p.y = min(126,p.y)
            heading = side > 0 ? -0.16 : .pi + 0.16
            immunity = 1.5
            return
        }
        if phase == .cleared || phase == .won {
            if phase == .won { roundNumber += 1; level = 0 }
            else { level += 1 }
            loadLevel(); phase = .ready
        }
        guard phase == .ready else { return }
        phase = .flying
        p = V2(x: Self.runway, y: 126)
        turnSide = 0; heading = -0.16
        immunity = 1.5
    }
    private var arrival = (p:V2(x:100,y:132),side:1.0,ammo:50,bombs:8,fuel:100.0,health:3)
    var pitStage: Int { service < 2 ? 0 : service < 5 ? 1 : service < 9 ? 2 : service < 14 ? 3 : 4 }
    var pitLabel: String { ["LANDING","RELOAD","REFUEL","REPAIR","READY"][pitStage] }
    var pitProgress: Double {
        let i = pitStage, limits = [0.0,2,5,9,14]
        return i == 4 ? 1 : (service-limits[i])/(limits[i+1]-limits[i])
    }
    mutating func land() -> Bool {
        guard canLand else { return false }
        phase = .servicing; service = 0; turnSide = 0
        let side = p.x > Self.runway ? -1.0 : (p.x < Self.runway ? 1.0 : Self.uprightFlip(heading))
        arrival = (p,side,ammo,bombs,fuel,health)
        return true
    }
    private mutating func advancePit(_ dt: Double) {
        service = min(14,service+dt)
        for edge in [2.0,5,9,14] where abs(service-edge) < 1e-8 { service = edge }
        let a = arrival, t = service
        let u = min(1,t/2), glide = min(1,t/1.5)
        p.x = a.p.x + (Self.runway-a.p.x)*u*(2-u)
        p.y = 132 + (min(132,a.p.y)-132)*(1-glide)*(1-glide)
        heading = (a.side < 0 ? Double.pi : 0) + a.side*0.2*(1-glide)
        let load = min(1,max(0,(t-2)/3))
        ammo = a.ammo + Int(Double(50-a.ammo)*load+1e-8)
        bombs = a.bombs + Int(Double(8-a.bombs)*load+1e-8)
        fuel = a.fuel + (100-a.fuel)*min(1,max(0,(t-5)/4))
        health = a.health + Int(Double(3-a.health)*min(1,max(0,(t-9)/5))+1e-8)
    }
    mutating private func resetPlane() {
        p = V2(x: Self.runway, y: Self.groundY-10)
        health = 3
        turnSide = 0; heading = 0; fuel = 100; ammo = 50; bombs = 8; shots.removeAll()
        cooldown = 0; bombCooldown = 0; immunity = 0
    }
    mutating func crash() {
        guard phase == .flying else { return }
        lives -= 1
        rankStart = score; guided = 0; salute = 0
        phase = .crashing; fall = 0; startY = p.y; turnSide = 0
    }
    private mutating func fallStep(_ dt: Double) {
        fall += dt
        let t = min(1,fall/0.7)
        p.y = startY+(ground(p.x)-5-startY)*t*t
        heading += dt*5
        guard fall >= 1.6 else { return }
        sparks.removeAll()
        if lives <= 0 { phase = .lost; lossReason = "aircraft"; shots.removeAll() }
        else { resetPlane(); phase = .ready }
    }
    mutating func damage() {
        guard !moon, phase == .flying, immunity <= 0 else { return }
        health -= 1; addSpark(at: p); immunity = 1.1
        if health <= 0 { crash() }
    }
    mutating private func addSpark(at point: V2) {
        nextID += 1; sparks.append(Spark(id: nextID, p: point))
    }
    mutating private func hit(_ j: Int) {
        hangars[j].hp -= 1
        let x = hangars[j].x
        if hangars[j].hp == 0 { score += 100 }
        addSpark(at: V2(x:x,y:ground(x)-6))
    }
    mutating func shoot() {
        guard phase == .flying, ammo > 0, cooldown <= 0 else { return }
        ammo -= 1; cooldown = 0.17
        let d = V2(x: cos(heading), y: sin(heading))
        nextID += 1; shots.append(Shot(id: nextID, p: p+d*10, v: d*225, life: 0.8, bomb: false))
    }
    mutating func dropBomb() {
        guard phase == .flying, bombs+guided > 0, bombCooldown <= 0 else { return }
        let bonus = guided > 0
        if bonus { guided -= 1 } else { bombs -= 1 }
        bombCooldown = 0.30; nextID += 1
        shots.append(Shot(id: nextID, p: p+V2(x: 0, y: 5),
                          v: V2(x: cos(heading)*36, y: max(10, sin(heading)*36)), life: 3, bomb: true, guided: bonus))
    }
    private mutating func airFire(_ origin: V2, side: Double) {
        let gap = (p.x-origin.x)*side
        guard !moon, airCooldown <= 0, immunity <= 0, gap >= 70, gap <= 115 else { return }
        nextID += 1
        let start = V2(x:origin.x+side*13,y:origin.y)
        shots.append(Shot(id:nextID,p:start,v:V2(x:85*side,y:0),life:1.6,bomb:false,enemy:true))
        airCooldown = 3.5 * delayScale
    }
    mutating func step(_ delta: Double, crownDegrees: Double) {
        if phase == .crashing && delta.isFinite { fallStep(min(max(delta,0),0.05)); return }
        let parked = phase == .servicing
        guard parked || phase == .flying, delta.isFinite, crownDegrees.isFinite else { return }
        let dt = min(max(delta, 0), 0.05)
        elapsed += dt; airCooldown -= dt; cooldown -= dt; bombCooldown -= dt; immunity -= dt
        let from = p
        if parked {
            advancePit(dt)
        } else {
            if turnSide != 0 {
                let start = turnTime
                turnTime = min(0.3, start + dt)
                let omega = Double.pi / 0.3
                let dx = turnSide * 46 * (sin(omega * turnTime) - sin(omega * start)) / omega
                p.x = min(max(p.x + dx, 18), Self.worldWidth-18)
                if turnTime >= 0.15 - 1e-9 { heading = steeringHeading }
                if turnTime >= 0.3 - 1e-9 { turnSide = 0 }
            } else {
                let target = -crownDegrees * .pi / 180
                let error = Self.wrap(target-heading)
                heading = Self.wrap(heading + min(max(error, -4.2*dt), 4.2*dt))
                let speed = 46.0 + sin(heading)*5
                let w = weather
                p = p+V2(x: cos(heading)*speed+w.dx, y: sin(heading)*speed+w.dy)*dt
                p.x = min(max(p.x, 18), Self.worldWidth-18); p.y = max(16,p.y)
                let atEdge = cos(heading) > 0 ? p.x >= Self.worldWidth-24 : p.x <= 24
                if dt > 0 && atEdge { _ = beginTurn() }
            }
            salute = max(0,salute-dt)
            if crate && distance(p,V2(x:260,y:crateY)) <= 17 { crate = false; guided += 2 }
            if pilot && abs(p.x-385) <= 18 && ground(385)-p.y <= 32 { pilot = false; score += 100 }
            if moon && p.x != from.x {
                for i in rings.indices {
                    let t = (rings[i].x-from.x)/(p.x-from.x)
                    if t > 0 && t <= 1 && abs(from.y+t*(p.y-from.y)-rings[i].y) <= 13 {
                        rings.remove(at:i)
                        score += 50
                        break
                    }
                }
            }
            if immunity <= 0, let cloud = clouds.first(where: { hypot((p.x-$0.x)/29,(p.y-$0.y)/13) <= 1 }) {
                damage()
                guard phase == .flying else { return }
                p.y = max(16,cloud.y + (p.y < cloud.y ? -19 : 19))
            }
            fuel = max(0, fuel-dt)
            if p.y >= ground(p.x)-5 {
                if abs(p.x-Self.runway) < 52 && abs(sin(heading)) < 0.6 && land() { return }; damage()
                guard phase == .flying else { return }
                p.y = ground(p.x)-15; heading = cos(heading) >= 0 ? -0.45 : .pi+0.45
            }
            if fuel <= 0 { crash(); return }
        }
        let base = hangars.first { $0.kind == 0 && $0.hp > 0 }
        if tanks.isEmpty {
            tankTimer -= dt
            if let base, tankTimer <= 1e-8 { tanks.append(base.x) }
        } else if tanks[0] > Self.runway + 90 {
            tanks[0] = max(Self.runway + 90, tanks[0] - 6*dt)
        } else {
            tankCountdown -= dt
            if tankCountdown <= 1e-8 {
                baseHP -= 1; tankCountdown = 16; addSpark(at:V2(x:Self.runway,y:135))
                if baseHP <= 0 { phase = .lost; lossReason = "base"; shots.removeAll(); return }
            }
        }
        for i in rivals.indices where rivals[i].hp > 0 {
            let home = rivals[i].home
            if moon {
                let x = home+35*sin(elapsed*1.6+home)
                let y = 68+29*sin(elapsed*2+home)
                rivals[i].p = V2(x:x,y:y)
                continue
            }
            if rivals[i].phase == 0 {
                guard hangars.contains(where: { $0.x == home && $0.hp > 0 }) else {
                    rivals[i].hp = 0; continue
                }
                if abs(p.x-home) > 110 { continue }
            }
            rivals[i].phase += dt
            let t = rivals[i].phase
            let x = home-90*sin(t*0.55)
            let y = min(ground(x)-8,max(36,ground(home)-8-48*t))
            rivals[i].p = V2(x:x,y:y)
            if !parked && distance(p, rivals[i].p) < 11 { damage(); if phase != .flying { return } }
        }
        if raid == nil {
            raidTimer -= dt
            if let base, raidTimer <= 1e-8 { raid = V2(x:base.x,y:ground(base.x)-8) }
        }
        if var active = raid {
            active.x -= 32*dt; active.y = max(24,active.y-50*dt)
            raid = active
            if active.x <= Self.runway {
                baseHP -= 1; addSpark(at: V2(x: Self.runway,y:125))
                raid = nil; raidTimer = [18.0,16.0,14.0][min(level,2)] * delayScale
                if baseHP <= 0 { phase = .lost; lossReason = "base"; shots.removeAll(); return }
            }
        }
        if let active = raid { airFire(active,side:-1) }
        for r in rivals where r.hp > 0 && r.phase > 0 {
            let left = r.p.y > 36 || cos(r.phase*0.55) > 0
            airFire(r.p,side:left ? -1 : 1)
        }
        for i in hangars.indices where hangars[i].hp > 0 && hangars[i].kind == 1 {
            hangars[i].cooldown -= dt
            let x = hangars[i].x
            if hangars[i].cooldown <= 0 && abs(p.x-x)<170 {
                hangars[i].cooldown = 4.5; nextID += 1
                shots.append(Shot(id:nextID,p:V2(x:x,y:ground(x)-14),v:V2(x:i%2 == 1 ? 14 : -14,y:-68),life:2,bomb:false,enemy:true))
            }
        }
        for i in shots.indices {
            if shots[i].guided {
                var dx = Double.infinity
                for h in hangars where h.hp > 0 && abs(h.x-shots[i].p.x) < abs(dx) {
                    dx = h.x-shots[i].p.x
                }
                if abs(dx) <= 72 { shots[i].v.x = min(90,max(-90,dx*8)) }
            }
            if shots[i].bomb { shots[i].v.y += dt*110 }
            shots[i].p = shots[i].p+shots[i].v*dt; shots[i].life -= dt
        }
        for i in shots.indices where shots[i].life > 0 {
            let s = shots[i]
            if s.enemy {
                if !parked && distance(s.p,p)<8 { damage(); shots[i].life = 0; if phase != .flying { return } }
                if s.p.y >= ground(s.p.x) { shots[i].life = 0 }
                continue
            }
            let impact = s.bomb && s.p.y >= ground(s.p.x)-3
            if let index = tanks.firstIndex(where: { x in
                impact ? abs(x-s.p.x) <= 23 : !s.bomb && hypot(x-s.p.x,ground(x)-5-s.p.y) < 9
            }) {
                tanks.remove(at:index); tankTimer = 20; tankCountdown = 6; score += 40; addSpark(at:s.p); shots[i].life = 0
                if !impact { continue }
            }
            if impact {
                for j in hangars.indices where hangars[j].hp > 0 && abs(hangars[j].x-s.p.x) <= 23 { hit(j) }
                addSpark(at: V2(x:s.p.x,y:ground(s.p.x)-4)); shots[i].life = 0
            } else {
                if let active = raid, distance(s.p, active) < 10 {
                    addSpark(at: active); raid = nil; raidTimer = [18.0,16.0,14.0][min(level,2)] * delayScale
                    score += 75; shots[i].life = 0; continue
                }
                if let j = rivals.firstIndex(where: { $0.hp>0 && (!s.bomb || $0.phase > 0) && distance(s.p,$0.p)<9 }) {
                    rivals[j].hp = 0; score += moon ? 100 : 50; addSpark(at:rivals[j].p); shots[i].life = 0
                } else if !s.bomb, let j = hangars.firstIndex(where: { $0.hp>0 && abs($0.x-s.p.x)<12 && s.p.y>=ground($0.x)-14 && s.p.y<=ground($0.x) }) {
                    hit(j); shots[i].life = 0
                }
                if s.p.y >= ground(s.p.x) { shots[i].life = 0 }
            }
        }
        shots.removeAll { $0.life <= 0 || $0.p.x < -5 || $0.p.x > Self.worldWidth+5 || $0.p.y < -20 }
        for i in sparks.indices { sparks[i].life -= dt }; sparks.removeAll { $0.life <= 0 }
        if (remaining == 0 && rings.isEmpty) || (moon && elapsed >= 30-1e-8) { phase = level+1 == Level.all.count ? .won : .cleared }
    }
    private func distance(_ a: V2, _ b: V2) -> Double { hypot(a.x-b.x, a.y-b.y) }
}

struct Pitch {
    private(set) var target = 8.0
    private var direction = 0.0
    private var last = -Double.infinity
    private var launching = true
    init(launching: Bool = true) { self.launching = launching }

    mutating func command(heading: Double, y: Double, now: Double) -> Double {
        if direction != 0 && now - last < 0.18 { return target }
        if launching && y > 96 { return FlightGame.uprightFlip(heading) > 0 ? 8 : 172 }
        launching = false
        direction = 0
        let dive = y < 26 ? 18.0 : 0.0
        return FlightGame.uprightFlip(heading) > 0 ? -dive : 180 + dive
    }

    mutating func rotate(from old: Double, to new: Double, heading: Double, now: Double) {
        var delta = new - old
        if delta > 180 { delta -= 360 }
        if delta < -180 { delta += 360 }
        guard delta != 0 else { return }
        launching = false
        let sign = delta > 0 ? 1.0 : -1.0
        let current = -heading * 180 / Double.pi
        direction = sign
        let side = FlightGame.uprightFlip(heading)
        last = now
        let level = side > 0 ? 0.0 : 180.0
        let relative = (current - level) * Double.pi / 180
        let offset = atan2(sin(relative), cos(relative)) * 180 / Double.pi
        target = level + min(40, max(-40, offset + min(30, max(-30, side * delta))))
    }
}
