import SwiftUI

struct FlightCanvas: View {
    let game: FlightGame
    private let sky = Color(red: 0.035, green: 0.08, blue: 0.15)
    private let green = Color(red: 0.51, green: 0.98, blue: 0.70)
    private let orange = Color(red: 1, green: 0.63, blue: 0.32)

    var body: some View {
        Canvas { context, size in
            var c = context
            let scale = max(0.01, size.height / 160)
            let width = Double(size.width / scale)
            let camera = min(max(game.p.x-width*0.47, 0), max(0, FlightGame.worldWidth-width))
            c.scaleBy(x: scale, y: scale)
            func rx(_ x: Double) -> Double { x-camera }
            func box(_ x: Double,_ y: Double,_ w: Double,_ h: Double,_ color: Color) {
                c.fill(Path(CGRect(x: x, y: y, width: w, height: h)), with: .color(color))
            }
            box(0,0,width,160,sky)
            // Fixed-coded pixel scenery, drawn at the same scale as the sprites.
            for i in 0..<38 {
                let x = Double((i*97+53)%1120)
                let y = Double((i*37+11)%75+12)
                if rx(x) >= 0 && rx(x) < width { box(rx(x),y,1,1,.white.opacity(0.22)) }
            }
            var hills = Path()
            hills.move(to: CGPoint(x: 0, y: 145))
            for i in 0...Int(ceil(width/4)) {
                let x = Double(i)*4
                let h = 113+10*sin((x+camera)*0.018)+6*sin((x+camera)*0.045)
                hills.addLine(to: CGPoint(x: x,y: h))
            }
            hills.addLine(to: CGPoint(x: width,y: 145)); hills.closeSubpath()
            c.fill(hills, with: .color(Color(red: 0.09, green: 0.19, blue: 0.26)))
            box(0,142,width,18,Color(red: 0.12,green: 0.23,blue: 0.25))
            box(0,142,width,1,green.opacity(0.75))
            for i in 0...Int(ceil(width/9)) {
                let x = Double(i)*9-camera.truncatingRemainder(dividingBy: 9)
                box(x,150,3,1,green.opacity(0.2))
            }
            let home = rx(FlightGame.runway)
            box(home-43,139,86,3,.white.opacity(0.45))
            for i in -3...3 { box(home+Double(i)*11-3,140,6,1,.white) }
            box(home-31,125,18,14,green.opacity(0.55))
            box(home-28,129,12,10,sky)
            box(home-32,123,20,3,green)
            for h in game.hangars {
                let x = rx(h.x)
                if h.hp > 0 {
                    box(x-11,132,22,10,orange.opacity(0.7))
                    box(x-13,130,26,3,orange)
                    box(x-5,135,10,7,sky)
                    if h.hp > 1 { box(x-7,124,14,6,orange.opacity(0.75)) }
                    box(x+7,125,2,5,orange)
                } else {
                    box(x-10,139,20,3,.gray)
                    box(x-7,135,4,4,.gray.opacity(0.6))
                }
            }
            for r in game.rivals where r.hp > 0 {
                plane(c, x: rx(r.p.x), y: r.p.y, angle: .pi, tint: orange)
            }
            for shot in game.shots {
                box(rx(shot.p.x)-1,shot.p.y-1,shot.bomb ? 3 : 2,shot.bomb ? 4 : 2,
                    shot.bomb ? orange : green)
            }
            for s in game.sparks {
                let radius = 4+(0.45-s.life)*23
                let x = rx(s.p.x)
                box(x-radius,s.p.y-1,2*radius,2,orange.opacity(max(0,s.life/0.45)))
                box(x-1,s.p.y-radius,2,2*radius,orange.opacity(max(0,s.life/0.45)))
            }
            if game.phase != .lost {
                plane(c,x: rx(game.p.x),y: game.p.y,angle: game.heading,tint: green)
            }
            // Mini-map of the entire fictional level.
            let mapY = 154.0
            box(7,mapY,width-14,4,.black.opacity(0.8))
            let mapScale = (width-14)/FlightGame.worldWidth
            box(7+FlightGame.runway*mapScale,mapY,2,4,green)
            for h in game.hangars where h.hp > 0 {
                box(7+h.x*mapScale,mapY,2,4,orange)
            }
            box(7+game.p.x*mapScale,mapY-1,2,6,.white)
        }
    }

    private func plane(_ context: GraphicsContext, x: Double, y: Double, angle: Double, tint: Color) {
        var c = context
        c.translateBy(x: x, y: y)
        c.rotate(by: .radians(angle))
        let pieces: [(Double,Double,Double,Double)] = [
            (-9,-2,16,4), (-7,-5,2,6), (-3,-6,9,2), (-3,3,9,2),
            (0,-5,2,9), (7,-3,2,6), (9,-5,1,10), (-5,2,2,4), (4,2,2,4)
        ]
        for (x,y,w,h) in pieces {
            c.fill(Path(CGRect(x: x,y: y,width: w,height: h)),with: .color(tint))
        }
        c.fill(Path(CGRect(x: 0,y: -2,width: 3,height: 2)), with: .color(.white))
    }
}
