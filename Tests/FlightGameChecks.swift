import Foundation

@main
struct FlightGameChecks {
    static func main() {
        for start in [0.0, Double.pi] {
            for delta in [-5.0, 5.0] {
                var pitch = Pitch()
                var h = start
                var raw = 175.0
                for i in 0..<72 {
                    var next = raw + delta
                    if next > 180 { next -= 360 }
                    if next < -180 { next += 360 }
                    pitch.rotate(from: raw, to: next, heading: h, now: Double(i) * 0.04)
                    let angle = -pitch.target * Double.pi / 180
                    let expected = min(40.0, Double(i+1)*5)
                    precondition(abs(cos(angle - start) - cos(expected * Double.pi / 180)) < 1e-8)
                    precondition(sin(angle) * delta < 0)
                    h = atan2(sin(angle), cos(angle))
                    raw = next
                }
                pitch.rotate(from: 0, to: delta, heading: start + .pi, now: 4)
                precondition(sin(-pitch.target * Double.pi / 180) * delta < 0)
                pitch = Pitch()
                precondition(pitch.target == 8)
            }
        }
        for heading in [0.0, Double.pi] {
            var control = Pitch()
            var plane = FlightGame()
            plane.launch()
            plane.p = V2(x: 240, y: 10)
            plane.heading = heading
            control.rotate(from: 0, to: 5, heading: heading, now: 0)
            for i in 0..<45 {
                let target = control.command(heading: plane.heading, y: plane.p.y, now: Double(i)/30)
                plane.step(1.0/30, crownDegrees: target)
            }
            precondition(plane.p.y >= 26 && abs(sin(plane.heading)) < 0.001)
        }
        var burst = Pitch(launching: false)
        for i in 0..<600 { burst.rotate(from:0,to:5,heading:0,now:Double(i)/1000) }
        precondition(burst.target == 5)
        burst.rotate(from:5,to:0,heading:0,now:0.601)
        precondition(burst.target == -5)
        var turn = Pitch()
        var pilot = FlightGame()
        pilot.launch()
        for side in [-1.0, 1.0] {
            let initialY = pilot.p.y
            precondition(pilot.beginTurn() && !pilot.beginTurn())
            turn = Pitch(launching: false)
            for i in 0..<9 {
                let target = turn.command(heading: pilot.steeringHeading, y: pilot.p.y, now: Double(i)/30)
                pilot.step(1.0/30, crownDegrees: target)
            }
            precondition(cos(pilot.heading) * side > 0.999 && pilot.p.y == initialY && pilot.turnSide == 0)
            turn.rotate(from:175,to:-175,heading:pilot.heading,now:1)
            let up = turn.command(heading:pilot.heading,y:pilot.p.y,now:1)
            pilot.step(1.0/30,crownDegrees:up)
            precondition(pilot.p.y < initialY)
        }
        var g = FlightGame()
        precondition(g.phase == .ready && g.remaining == 3 && g.lives == 3)
        g.shoot(); g.dropBomb()
        precondition(g.ammo == 50 && g.bombs == 8)
        g.launch()
        for _ in 0..<90 { g.step(1.0/30, crownDegrees: 15) }
        precondition(g.p.x > 200 && g.p.y < 115 && g.fuel < 100)
        g.shoot(); g.shoot(); g.dropBomb(); g.dropBomb()
        precondition(g.ammo == 49 && g.bombs == 7)
        g.p = V2(x: 100,y: 130); g.heading = 0
        precondition(g.land() && g.phase == .servicing)
        for _ in 0..<280 { g.step(0.05,crownDegrees:0) }
        precondition(g.phase == .servicing && g.bombs == 8 && g.ammo == 50)
        g = FlightGame(); g.launch()
        for level in Level.all.indices {
            precondition(g.level == level)
            if g.moon {
                precondition(g.remaining == 5 && !g.canLand)
                var reverse = g
                reverse.p = V2(x:194,y:92); reverse.heading = 0
                reverse.step(0.05,crownDegrees:0)
                precondition(reverse.rings.count == 5)
                reverse.p = V2(x:196,y:76); reverse.heading = .pi
                reverse.step(0.05,crownDegrees:180)
                precondition(reverse.rings.count == 4 && reverse.score == g.score+50)
                var timeout = g
                for _ in 0..<600 { timeout.step(0.05,crownDegrees:0) }
                precondition(timeout.phase == .won && timeout.lives == 3 && timeout.remaining == 5)
                g.step(0.01,crownDegrees:0)
                for i in g.rivals.indices {
                    let pos = g.rivals[i].p
                    g.shots = [Shot(id:501,p:pos,v:V2(x:0,y:0),life:1,bomb:true)]
                    g.step(0.001,crownDegrees:0)
                }
                precondition(g.phase == .flying)
                for ring in g.rings {
                    g.p = V2(x:ring.x-1,y:ring.y); g.heading = 0
                    g.step(0.05,crownDegrees:0)
                }
                precondition(g.rings.isEmpty)
            }
            if level == 4 {
                var storm = g
                storm.p = V2(x:325,y:38); storm.immunity = 0
                storm.step(0.01,crownDegrees:0)
                precondition(storm.health == 2 && storm.p.y == 55)
            }
            for i in g.hangars.indices {
                while g.hangars[i].hp > 0 {
                    let x=g.hangars[i].x
                    g.shots=[Shot(id:500,p:V2(x:x,y:g.ground(x)-3),v:V2(x:0,y:0),life:1,bomb:true)]
                    g.step(1.0/30,crownDegrees:0)
                }
            }
            precondition(g.remaining == 0 && g.lives == 3)
            if level+1 < Level.all.count {
                precondition(g.phase == .cleared)
                let oldScore=g.score; g.launch()
                precondition(g.phase == .flying && g.score == oldScore && g.bombs == 8)
            } else { precondition(g.phase == .won) }
        }
        precondition(g.score == 3050)
        g.lives = 2; g.guided = 1; g.rankStart = 2850; g.launch()
        precondition(g.phase == .flying && g.level == 0 && g.roundNumber == 2 && g.remaining == 3)
        precondition(g.score == 3050 && g.rank == "PILOT" && g.lives == 2 && g.guided == 1)
        precondition(abs(g.raidTimer-14.72) < 1e-8)
        g.roundNumber = 6; g.phase = .won; g.launch()
        precondition(g.roundNumber == 7 && abs(g.raidTimer-9.6) < 1e-8)
        precondition(FlightGame().roundNumber == 1)
        g=FlightGame();g.phase = .cleared;g.launch()
        precondition(g.ground(320)==71)
        g.p=V2(x:320,y:80);g.immunity=0;g.step(0.01,crownDegrees:0)
        precondition(g.health==2 && g.lives==3 && g.phase == .flying)
        g.p=V2(x:790,y:80);g.immunity=0
        if let i=g.hangars.firstIndex(where:{$0.kind==1}){g.hangars[i].cooldown=0}
        g.step(0.01,crownDegrees:0)
        precondition(g.shots.contains(where:{$0.enemy}))
        g.shots=[Shot(id:501,p:g.p,v:V2(x:0,y:0),life:1,bomb:false,enemy:true)]
        g.step(0.01,crownDegrees:0); precondition(g.health==1 && g.lives==3)
        precondition(FlightGame.uprightFlip(0)==1 && FlightGame.uprightFlip(.pi) == -1 && FlightGame.uprightFlip(2 * .pi)==1)
        g=FlightGame();g.launch();g.p=V2(x:100,y:65)
        for a in stride(from:0,through:360,by:5){g.step(1.0/30,crownDegrees:Double(a))}
        precondition(abs(g.heading)<0.25 && FlightGame.uprightFlip(g.heading)==1)
        g=FlightGame()
        for _ in 0..<3 { g.launch(); g.crash(); for _ in 0..<33 { g.step(0.05,crownDegrees:0) } }
        precondition(g.lives==0 && g.phase == .lost)
        g=FlightGame();g.launch();let p=g.p
        g.step(.nan,crownDegrees:0);g.step(0.1,crownDegrees:.nan)
        precondition(g.p==p);g.step(100,crownDegrees:0);precondition(g.elapsed<=0.05)
        g=FlightGame();g.launch();g.immunity=0;g.damage()
        precondition(g.health==2);g.damage();precondition(g.health==2)
        g.immunity=0;g.damage();precondition(g.health==1)
        g.p=V2(x:100,y:130);g.heading=0;precondition(g.land() && g.phase == .servicing)
        for _ in 0..<280 { g.step(0.05,crownDegrees:0) }
        precondition(g.health==3)
        g.launch();for _ in 0..<3 { g.immunity=0;g.damage() }
        precondition(g.phase == .crashing)
        for _ in 0..<33 { g.step(0.05,crownDegrees:0) }
        precondition(g.phase == .ready && g.lives==2 && g.health==3)
        g=FlightGame();g.launch();g.p=V2(x:150,y:60);g.raidTimer=0;g.step(0.01,crownDegrees:0)
        precondition(g.raid != nil)
        g.shots=[Shot(id:502,p:g.raid!,v:V2(x:0,y:0),life:1,bomb:false)]
        g.step(0.01,crownDegrees:0);precondition(g.raid == nil && g.score==75 && g.baseHP==3)
        g.raid=V2(x:100.1,y:24);g.step(0.01,crownDegrees:0);precondition(g.baseHP==2)
        g.p=V2(x:100,y:130);g.heading=0;precondition(g.land() && g.phase == .servicing)
        for _ in 0..<280 { g.step(0.05,crownDegrees:0) }
        precondition(g.baseHP==2)
        g.launch();g.p=V2(x:150,y:60)
        for _ in 0..<2 { g.raid=V2(x:100.1,y:24);g.step(0.01,crownDegrees:0) }
        precondition(g.baseHP==0 && g.phase == .lost && g.lossReason=="base" && g.lives==3)
        for level in Level.all.indices {
            precondition(ArcadeWeather.at(level:level,elapsed:0).name=="CLEAR")
            precondition(ArcadeWeather.at(level:level,elapsed:4).name==["RAIN","SNOW","DUST","RAIN","RAIN","CLEAR"][level])
            precondition(ArcadeWeather.at(level:level,elapsed:18).name=="CLEAR")
            precondition(ArcadeWeather.at(level:level,elapsed:28).name==["RAIN","SNOW","DUST","RAIN","RAIN","CLEAR"][level])
            for t in stride(from:0.0,to:48.0,by:0.1) {
                let w=ArcadeWeather.at(level:level,elapsed:t)
                precondition(abs(w.dx)<=7 && abs(w.dy)<=2.4)
            }
        }
        g=FlightGame();g.launch();g.p=V2(x:200,y:50);g.heading=0;g.elapsed=5
        g.step(0.01,crownDegrees:0)
        let w=ArcadeWeather.at(level:0,elapsed:5.01)
        precondition(abs(g.p.x-(200+(46+w.dx)*0.01))<1e-8 && abs(g.p.y-(50+w.dy*0.01))<1e-8)
        g.phase = .ready;let time=g.elapsed;g.step(0.05,crownDegrees:0);precondition(g.elapsed==time)
        g = FlightGame(); g.launch(); g.p = V2(x:201,y:30); g.heading = 1
        precondition(!g.land()); g.p.x = 200; g.shoot(); g.dropBomb()
        precondition(g.land()); g.launch()
        precondition(g.phase == .flying && g.ammo == 49 && g.bombs == 7)
        g.ammo = 10; g.bombs = 0; g.fuel = 20; g.health = 1
        precondition(g.land())
        for _ in 0..<20 { g.step(0.05,crownDegrees:0) }
        precondition(g.p.x > 100 && g.p.x < 200 && g.p.y > 30 && g.p.y < 132)
        for _ in 0..<50 { g.step(0.05,crownDegrees:0) }
        precondition(g.ammo == 30 && g.bombs == 4 && g.fuel == 20)
        for _ in 0..<70 { g.step(0.05,crownDegrees:0) }
        precondition(abs(g.fuel-60) < 1e-6 && g.health == 1)
        var early = g
        early.launch()
        precondition(early.phase == .flying && abs(early.fuel-60) < 1e-6 && early.health == 1)
        for _ in 0..<100 { g.step(0.05,crownDegrees:0) }
        precondition(g.health == 2 && g.fuel == 100 && g.ammo == 50)
        g.baseHP = 1; g.raid = V2(x:101,y:24)
        g.step(0.05,crownDegrees:0)
        precondition(g.phase == .lost && g.lossReason == "base")
        g = FlightGame()
        g.launch(); g.p = V2(x:355,y:42); g.tankTimer = 0; g.raidTimer = 0
        let parked = g.rivals[0].p
        g.step(0.05,crownDegrees:0)
        precondition(parked.x == 460 && g.rivals[0].p.y < parked.y && g.raid!.y > 100)
        precondition(g.tanks == [460])
        g.step(0.05,crownDegrees:0); precondition(abs(g.tanks[0]-459.7) < 1e-6)
        g.hangars[1].hp = 0
        g.tanks = [250]
        g.shots = [Shot(id:503,p:V2(x:250,y:g.ground(250)-2),v:V2(x:0,y:0),life:1,bomb:true)]
        g.step(0.01,crownDegrees:0)
        precondition(g.tanks.isEmpty && g.score == 40 && g.rivals[1].hp == 0)
        g = FlightGame(); g.launch(); g.tanks = [190.1]; g.baseHP = 1
        g.step(0.05,crownDegrees:8)
        precondition(g.tanks == [190] && g.tankWarning && g.pulseX == nil)
        for _ in 0..<100 { g.step(0.05,crownDegrees:8) }
        precondition(abs(g.pulseX! - 145) < 1e-6 && g.baseHP == 1)
        for _ in 0..<20 { g.step(0.05,crownDegrees:8) }
        precondition(g.phase == .lost && g.lossReason == "base")
        for side in [-1.0,1.0] {
            g = FlightGame(); g.launch()
            g.p = V2(x:side > 0 ? 1095 : 25,y:60)
            g.heading = side > 0 ? 0 : .pi
            g.step(1.0/30,crownDegrees:side > 0 ? 0 : 180)
            precondition(g.turnSide == side)
            for _ in 0..<15 { g.step(1.0/30,crownDegrees:side > 0 ? 180 : 0) }
            precondition(g.turnSide == 0 && g.p.y == 60 && g.p.x > 25 && g.p.x < 1095)
        }
        for red in [false,true] {
            g = FlightGame(); g.launch(); g.p = V2(x:360,y:50); g.immunity = 0
            if red { g.raid = V2(x:450,y:65) }
            g.step(0.01,crownDegrees:0)
            precondition(g.shots.count == 1 && g.shots[0].v.x == -85)
            let target = red ? g.raid! : g.rivals[0].p
            g.shots.append(Shot(id:505,p:target,v:V2(x:0,y:0),life:1,bomb:true))
            g.step(0.01,crownDegrees:0)
            precondition(g.shots.count == 1 && g.score == (red ? 75 : 50) && g.sparks.count == 1)
            for _ in 0..<30 { g.step(1.0/30,crownDegrees:0) }
            precondition(g.sparks.isEmpty)
        }
        g = FlightGame(); g.launch(); g.heading = 0
        g.p = V2(x:260,y:20); g.step(0.01,crownDegrees:0)
        precondition(g.guided == 2 && !g.crate)
        g.p = V2(x:385,y:120); g.step(0.01,crownDegrees:0)
        precondition(g.rank == "PILOT" && !g.pilot)
        g.p = V2(x:402,y:40); g.bombs = 0; g.dropBomb(); g.step(0.01,crownDegrees:0)
        precondition(g.guided == 1 && g.shots[0].v.x == 90)
        for _ in 0..<30 { g.step(0.05,crownDegrees:0) }
        precondition(g.hangars[0].hp == 0)
        g.score = 600; precondition(g.rank == "LEGEND")
        g.fuel = 0.01; g.step(0.05,crownDegrees:0); g.launch()
        precondition(g.phase == .crashing)
        for _ in 0..<33 { g.step(0.05,crownDegrees:0) }
        precondition(g.phase == .ready && g.rank == "CADET" && g.lives == 2 && g.guided == 0)
        print("FlightGame: campaign, terrain, upright sprite and arcade hazard checks passed")
    }
}
