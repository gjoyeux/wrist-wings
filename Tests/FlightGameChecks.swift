import Foundation

@main
struct FlightGameChecks {
    static func main() {
        var g = FlightGame()
        precondition(g.phase == .ready && g.remaining == 3 && g.lives == 3)
        g.shoot(); g.dropBomb()
        precondition(g.ammo == 50 && g.bombs == 8)
        g.launch()
        precondition(g.phase == .flying)
        for _ in 0..<90 { g.step(1.0/30, crownDegrees: 15) }
        precondition(g.p.x > 200 && g.p.y < 115 && g.fuel < 100)
        g.shoot(); g.shoot()
        precondition(g.ammo == 49)
        g.dropBomb(); g.dropBomb()
        precondition(g.bombs == 7)
        g.p = V2(x: 100,y: 130); g.heading = 0
        precondition(g.land() && g.phase == .ready && g.bombs == 8 && g.ammo == 50)
        g.launch()
        // Check the fictional collision logic without timing dependencies.
        g.shots = [Shot(id: 500, p: V2(x: 460,y: 139), v: V2(x: 0,y: 0), life: 1, bomb: true)]
        g.step(1.0/30,crownDegrees: 0)
        precondition(g.remaining == 2 && g.score == 100)
        g.hangars[1].hp = 0
        g.hangars[2].hp = 1
        g.shots = [Shot(id: 501, p: V2(x: 925,y: 139), v: V2(x: 0,y: 0), life: 1, bomb: true)]
        g.step(1.0/30,crownDegrees: 0)
        precondition(g.phase == .won && g.remaining == 0)
        g = FlightGame()
        for _ in 0..<3 { g.launch(); g.crash() }
        precondition(g.lives == 0 && g.phase == .lost)
        print("FlightGame: checks passed")
    }
}
