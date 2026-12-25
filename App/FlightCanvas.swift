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
            let palettes: [(Color,Color,Color,Color,Color)] = [
                (Color(red:0.41,green:0.72,blue:0.80), Color(red:0.44,green:0.62,blue:0.60), Color(red:0.27,green:0.49,blue:0.41), Color(red:0.23,green:0.38,blue:0.28), Color(red:0.56,green:0.71,blue:0.41)),
                (Color(red:0.44,green:0.60,blue:0.73), Color(red:0.63,green:0.72,blue:0.79), Color(red:0.33,green:0.44,blue:0.55), Color(red:0.35,green:0.42,blue:0.47), Color(red:0.89,green:0.93,blue:0.94)),
                (Color(red:0.87,green:0.62,blue:0.38), Color(red:0.76,green:0.55,blue:0.41), Color(red:0.64,green:0.36,blue:0.26), Color(red:0.55,green:0.31,blue:0.24), Color(red:0.94,green:0.71,blue:0.43))
            ]
            let (day,far,near,ground,edge) = palettes[game.level]
            box(0,0,width,160,day)
            c.fill(Path(ellipseIn:CGRect(x:width*0.78-camera*0.04,y:16,width:24,height:24)),with:.color(Color(red:1,green:0.94,blue:0.73)))
            for i in 0..<8 {
                let x = (Double(i*181+45)-camera*0.22).truncatingRemainder(dividingBy:max(width,1))
                let y = Double(18+(i%3)*15)
                box(x,y,21,3,.white.opacity(0.55)); box(x+5,y-3,12,4,.white.opacity(0.65))
            }
            for (shade,factor,base,amp) in [(far,0.35,102.0,17.0),(near,0.64,126.0,12.0)] {
                var hills=Path(); hills.move(to:CGPoint(x:0,y:160))
                for i in 0...Int(ceil(width/4)) {
                    let x=Double(i)*4
                    let h=base+amp*sin((x+camera*factor)*0.023)+amp*0.45*cos((x+camera*factor)*0.064)
                    hills.addLine(to:CGPoint(x:x,y:h))
                }
                hills.addLine(to:CGPoint(x:width,y:160)); hills.closeSubpath()
                c.fill(hills,with:.color(shade))
            }
            var terrain=Path();terrain.move(to:CGPoint(x:0,y:160))
            for i in 0...Int(ceil(width/2)) {
                let x=Double(i)*2;terrain.addLine(to:CGPoint(x:x,y:game.ground(x+camera)))
            }
            terrain.addLine(to:CGPoint(x:width,y:160)); terrain.closeSubpath()
            c.fill(terrain,with:.color(ground))
            for i in 0...Int(ceil(width/2)) {
                let x=Double(i)*2;let y=game.ground(x+camera)
                box(x,y,2,2,edge)
                if Int(x+camera)%11<2 { box(x,y+5,2,3,.black.opacity(0.2)) }
            }
            // Weather is a background effect; keep gameplay sprites on top.
            let weather = game.weather
            if weather.name != "CLEAR" {
                box(0,0,width,115,weather.name == "DUST" ? .orange.opacity(0.18) : .blue.opacity(0.10))
                let drift = weather.name == "DUST" ? 32.0 : weather.name == "RAIN" ? 12.0 : 5.0
                let fall = weather.name == "RAIN" ? 63.0 : weather.name == "SNOW" ? 13.0 : 5.0
                for i in 0..<32 {
                    let x = (Double(i)*43.7+game.elapsed*drift).truncatingRemainder(dividingBy:max(width,1))
                    let y = (Double(i)*19.1+game.elapsed*fall).truncatingRemainder(dividingBy:128)
                    if weather.name == "RAIN" {
                        var rain = Path()
                        rain.move(to:CGPoint(x:x,y:y));rain.addLine(to:CGPoint(x:x-4,y:y+7))
                        c.stroke(rain,with:.color(.white.opacity(0.65)),lineWidth:1)
                    } else if weather.name == "SNOW" {
                        box(x,y,i%3 == 0 ? 2 : 1,2,.white.opacity(0.75))
                    } else {
                        box(x,y,Double(3+i%5),1,.yellow.opacity(0.65))
                    }
                }
            }
            let home = rx(FlightGame.runway)
            box(home-43,139,86,3,.white.opacity(0.45))
            for i in -3...3 { box(home+Double(i)*11-3,140,6,1,.white) }
            box(home-31,125,18,14,green.opacity(0.55))
            box(home-28,129,12,10,sky)
            box(home-32,123,20,3,game.baseHP == 0 ? .gray : game.baseHP == 1 ? .red : green)
            for i in 0..<3 { box(home-31+Double(i)*6,119,5,2,i<game.baseHP ? green : .red.opacity(0.35)) }
            for h in game.hangars {
                let x=rx(h.x),y=game.ground(h.x)
                if h.hp>0 && h.kind==1 {
                    box(x-9,y-5,18,5,Color(red:0.3,green:0.2,blue:0.18))
                    box(x-6,y-9,12,4,orange);box(x-2,y-14,4,9,.black.opacity(0.75))
                    box(x-2,y-14,2,5,.white)
                } else if h.hp>0 {
                    box(x-11,y-10,22,10,Color(red:0.6,green:0.33,blue:0.2))
                    box(x-13,y-12,26,3,orange);box(x-5,y-7,10,7,sky)
                    if h.hp>1 { box(x-7,y-18,14,6,orange.opacity(0.9)) }
                    box(x+7,y-17,2,5,.brown)
                } else {box(x-10,y-3,20,3,.gray);box(x-7,y-7,4,4,.gray.opacity(0.6))}
            }
            if let x = game.pulseX {
                box(rx(x)-3,127,6,5,.pink); box(rx(x)+3,129,6,2,.white)
            }
            for tank in game.tanks {
                let x = rx(tank), y = game.ground(tank)
                box(x-8,y-4,16,4,.black); box(x-7,y-7,14,4,.pink)
                box(x-4,y-10,8,4,.pink); box(x-13,y-9,11,2,.pink)
                for dx in [-5.0,0.0,5.0] { box(x+dx-1,y-3,2,2,.gray) }
            }
            for r in game.rivals where r.hp>0 {
                let angle: Double = r.phase == 0 ? .pi : (r.p.y > 36 ? .pi + 0.48 : (cos(r.phase*0.55) > 0 ? .pi : 0))
                plane(c,x:rx(r.p.x),y:r.p.y,angle:angle,tint:orange)
            }
            if let raid = game.raid { plane(c,x:rx(raid.x),y:raid.y,angle:raid.y > 24 ? .pi + 0.48 : .pi,tint:.pink);box(rx(raid.x)-2,raid.y-13,4,3,.red) }
            for shot in game.shots {
                box(rx(shot.p.x)-1,shot.p.y-1,shot.enemy ? 3 : shot.bomb ? 3 : 2,
                    shot.enemy ? 5 : shot.bomb ? 4 : 2,shot.enemy ? .pink : shot.bomb ? orange : .white)
            }
            for s in game.sparks {
                let radius = 4+(0.45-s.life)*23
                let x = rx(s.p.x)
                box(x-radius,s.p.y-1,2*radius,2,orange.opacity(max(0,s.life/0.45)))
                box(x-1,s.p.y-radius,2,2*radius,orange.opacity(max(0,s.life/0.45)))
            }
            if game.phase != .lost {
                var aircraft = c
                if game.phase == .flying && game.immunity > 0 && Int(game.immunity*10)%2 == 0 { aircraft.opacity = 0.55 }
                if game.turnSide != 0 {
                    depthTurn(aircraft,x:rx(game.p.x),y:game.p.y,tint:green)
                } else {
                    plane(aircraft,x:rx(game.p.x),y:game.p.y,angle:game.heading,tint:green)
                }
            }
            // Mini-map of the entire fictional level.
            let mapY = 154.0
            box(7,mapY,width-14,4,.black.opacity(0.8))
            let mapScale = (width-14)/FlightGame.worldWidth
            box(7+FlightGame.runway*mapScale,mapY,2,4,green)
            for h in game.hangars where h.hp > 0 {
                box(7+h.x*mapScale,mapY,2,4,orange)
            }
            for tank in game.tanks { box(7+tank*mapScale,mapY-2,3,6,.pink) }
            if let raid = game.raid { box(7+raid.x*mapScale,mapY-2,3,6,.red) }
            box(7+game.p.x*mapScale,mapY-1,2,6,.white)
        }
    }

    private func depthTurn(_ context: GraphicsContext, x: Double, y: Double, tint: Color) {
        let yaw = Double.pi * game.turnTime / 0.6
        let axis = game.turnSide * cos(yaw), depth = sin(yaw)
        let span = 15*depth, scale = 1-0.18*depth
        let nose = 11*axis, tail = -12*axis, wing = 3*axis
        let ink = Color(red:0.1,green:0.16,blue:0.2)
        let cream = Color(red:0.97,green:0.92,blue:0.79)
        var c = context
        c.translateBy(x:x,y:y)
        c.scaleBy(x:scale,y:scale)
        func rect(_ a:Double,_ b:Double,_ w:Double,_ h:Double,_ color:Color) {
            c.fill(Path(CGRect(x:a,y:b,width:w,height:h)),with:.color(color))
        }
        rect(nose-1,-4,2,8,cream)
        for side in [-1.0,1.0] {
            let strut = wing+side*span*0.72
            let wheel = 4*axis+side*4*depth
            rect(strut-1,-6,2,10,ink)
            rect(wheel-1,4,2,4,ink)
            rect(wheel-2,7,4,3,ink)
        }
        for h in [-8.0,3.0] {
            let width = 7*abs(axis)+span
            rect(wing-width,h,2*width,3,tint)
            rect(wing-width,h,2*width,1,cream)
        }
        rect(min(nose,tail)-2,-2,abs(nose-tail)+5,5,tint)
        rect(-4,-4,8,4,ink)
        rect(tail-2-6*depth,-1,4+12*depth,2,cream)
        rect(tail-1,-6,3,8,tint)
        rect(tail-1,-6,3,1,cream)
    }

    private func plane(_ context: GraphicsContext, x: Double, y: Double, angle: Double, tint: Color) {
        var c = context
        c.translateBy(x: x, y: y)
        c.rotate(by: .radians(angle))
        c.scaleBy(x:1,y:FlightGame.uprightFlip(angle))
        let cream=Color(red:0.97,green:0.92,blue:0.79)
        let ink=Color(red:0.10,green:0.16,blue:0.20)
        let trim=Color(red:0.35,green:0.34,blue:0.25)
        func rect(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ color:Color) {
            c.fill(Path(CGRect(x:x,y:y,width:w,height:h)),with:.color(color))
        }
        func poly(_ pts:[(Double,Double)],_ color:Color) {
            guard let first=pts.first else {return}
            var p=Path();p.move(to:CGPoint(x:first.0,y:first.1))
            for v in pts.dropFirst(){p.addLine(to:CGPoint(x:v.0,y:v.1))}
            p.closeSubpath();c.fill(p,with:.color(color))
        }
        poly([(-13,-1),(-9,-3),(-1,-3),(3,-4),(10,-3),(13,-1),(11,2),(4,3),(-5,2),(-13,1)],ink)
        poly([(-12,-1),(-6,-2),(3,-3),(10,-2),(12,0),(9,2),(-5,1)],tint)
        poly([(-12,-1),(-13,-6),(-10,-6),(-7,-1)],tint)
        rect(-13,0,6,1,cream);rect(-9,2,3,1,trim)
        rect(-4,-7,14,2,ink);rect(-5,-8,14,2,cream);rect(-4,-7,14,1,tint)
        rect(-5,3,15,2,ink);rect(-5,3,14,1,cream);rect(-3,4,11,1,tint)
        rect(-2,-6,1,8,.brown);rect(6,-6,1,8,.brown)
        rect(0,-4,4,2,ink);rect(2,-5,2,1,cream)
        rect(10,-2,3,4,trim);rect(13,-4,1,8,cream)
        poly([(1,2),(4,2),(5,7),(3,7)],ink);poly([(8,2),(9,2),(5,7),(4,7)],ink)
        c.fill(Path(ellipseIn:CGRect(x:1.3,y:4.3,width:5.4,height:5.4)),with:.color(ink))
        c.fill(Path(ellipseIn:CGRect(x:2.9,y:5.9,width:2.2,height:2.2)),with:.color(cream))
        poly([(-12,1),(-11,1),(-12,4),(-14,4)],ink)
    }
}
