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
            let extra: [(Color,Color,Color,Color,Color)] = [
                (.cyan,.blue,.cyan,.blue,.white),
                (Color(red:0.31,green:0.26,blue:0.48),.purple,.indigo,.black,.gray),
                (sky,.indigo,.gray,.gray,.white)
            ]
            let (day,far,near,ground,edge) = (palettes+extra)[game.level]
            box(0,0,width,160,day)
            if !game.moon {
            c.fill(Path(ellipseIn:CGRect(x:width*0.78-camera*0.04,y:16,width:24,height:24)),with:.color(Color(red:1,green:0.94,blue:0.73)))
            for i in 0..<8 {
                let x = (Double(i*181+45)-camera*0.22).truncatingRemainder(dividingBy:max(width,1))
                let y = Double(18+(i%3)*15)
                box(x,y,21,3,.white.opacity(0.55)); box(x+5,y-3,12,4,.white.opacity(0.65))
            }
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
            specialStage(c,width:width,camera:camera)
            let home = rx(FlightGame.runway)
            box(home-43,139,86,3,.white.opacity(0.45))
            for i in -3...3 { box(home+Double(i)*11-3,140,6,1,.white) }
            box(home-31,125,18,14,green.opacity(0.55))
            box(home-28,129,12,10,sky)
            box(home-32,123,20,3,game.baseHP == 0 ? .gray : game.baseHP == 1 ? .red : green)
            for i in 0..<3 { box(home-31+Double(i)*6,119,5,2,i<game.baseHP ? green : .red.opacity(0.35)) }
            for h in game.hangars where game.level != 3 {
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
            for tank in game.tanks where game.level != 3 {
                let x = rx(tank), y = game.ground(tank)
                box(x-8,y-4,16,4,.black); box(x-7,y-7,14,4,.pink)
                box(x-4,y-10,8,4,.pink); box(x-13,y-9,11,2,.pink)
                for dx in [-5.0,0.0,5.0] { box(x+dx-1,y-3,2,2,.gray) }
            }
            for r in game.rivals where r.hp>0 && !game.moon {
                let angle: Double = r.phase == 0 ? .pi : (r.p.y > 36 ? .pi + 0.48 : (cos(r.phase*0.55) > 0 ? .pi : 0))
                plane(c,x:rx(r.p.x),y:r.p.y,angle:angle,tint:orange)
            }
            if let raid = game.raid { plane(c,x:rx(raid.x),y:raid.y,angle:raid.y > 24 ? .pi + 0.48 : .pi,tint:.pink);box(rx(raid.x)-2,raid.y-13,4,3,.red) }
            let flutter = sin(game.elapsed*8)
            if !game.moon {
            let wind = game.weather.dx < 0 ? -1.0 : 1.0
            box(home-43,121,2,21,.black)
            for i in 0..<4 {
                let d = Double(i)
                let drop = abs(game.weather.dx) < 1 ? d*2 : d*flutter
                box(home-43+wind*d*3,121+drop,3,4,i%2 == 0 ? .red : .white)
            }
            }
            if game.crate {
                let x = rx(260), y = game.crateY
                box(x-6,y-15,12,4,.white)
                box(x-9,y-12,18,4,.white)
                box(x-2,y-15,4,7,.red)
                box(x-6,y-8,1,6,.black)
                box(x+5,y-8,1,6,.black)
                box(x-6,y-4,12,10,.black)
                box(x-5,y-3,10,8,.yellow)
                box(x-1,y-3,2,8,.red)
            }
            if game.pilot {
                let x = rx(385), y = game.ground(385)
                box(x-3,y-10,6,10,.black)
                box(x-3,y-10,6,6,.cyan)
                box(x-2,y-14,4,4,.orange)
                box(x-3,y-16,6,3,.white)
                box(x+3,y-11+flutter*2,4,2,.cyan)
                box(x-1,y-25,2,5,.yellow)
                box(x-1,y-19,2,2,.yellow)
            }
            if game.salute > 0 {
                for side in [-1.0,1.0] {
                    let x = home+side*22
                    box(x-3,132,6,10,.black)
                    box(x-2,132,4,6,.cyan)
                    box(x-2,128,4,4,.orange)
                    box(x+3,130+flutter*2,4,2,.cyan)
                    box(x+4,126+flutter*2,6,3,.yellow)
                }
            }
            if game.phase == .crashing {
                let x = rx(game.p.x), y = game.p.y
                if game.fall < 0.7 {
                    for i in 1...5 {
                        let d = Double(i)
                        box(x+sin(d+game.fall*12)*3,y-d*5,d+2,d+2,.gray)
                    }
                } else {
                    burst(c,x:x,y:y,t:game.fall-0.7)
                }
            }
            for s in game.sparks {
                burst(c,x:rx(s.p.x),y:s.p.y,t:0.9-s.life)
            }
            for shot in game.shots {
                if shot.enemy && shot.v.y == 0 {
                    box(rx(shot.p.x)-4,shot.p.y-2,9,4,.pink)
                    box(rx(shot.p.x)-2,shot.p.y-1,5,2,.yellow)
                    continue
                }
                box(rx(shot.p.x)-1,shot.p.y-1,shot.enemy ? 3 : shot.bomb ? 3 : 2,
                    shot.enemy ? 5 : shot.bomb ? 4 : 2,shot.enemy ? .pink : shot.guided ? .cyan : shot.bomb ? orange : .white)
            }
            if game.phase == .flying || (game.phase == .servicing && (game.pitStage == 0 || game.pitStage == 4)) {
                exhaust(c,x:rx(game.p.x),y:game.p.y)
            }
            if game.phase != .lost && (game.phase != .crashing || game.fall < 0.7) {
                var aircraft = c
                if game.phase == .flying && game.immunity > 0 && Int(game.immunity*10)%2 == 0 { aircraft.opacity = 0.55 }
                plane(aircraft,x:rx(game.p.x),y:game.p.y,angle:game.heading,tint:green)
            }
            if game.phase == .servicing && game.service >= 1.5 {
                crew(c,home:home)
            }
            // Mini-map of the entire fictional level.
            let mapY = 154.0
            box(7,mapY,width-14,4,.black.opacity(0.8))
            let mapScale = (width-14)/FlightGame.worldWidth
            box(7+FlightGame.runway*mapScale,mapY,2,4,green)
            for r in game.rivals where game.moon && r.hp > 0 { box(7+r.p.x*mapScale,mapY,3,4,.cyan) }
            for h in game.hangars where h.hp > 0 {
                box(7+h.x*mapScale,mapY,2,4,orange)
            }
            for tank in game.tanks { box(7+tank*mapScale,mapY-2,3,6,.pink) }
            if let raid = game.raid { box(7+raid.x*mapScale,mapY-2,3,6,.red) }
            box(7+game.p.x*mapScale,mapY-1,2,6,.white)
        }
    }

    private func specialStage(_ context: GraphicsContext, width: Double, camera: Double) {
        guard game.level >= 3 else { return }
        let ink = Color(red:0.13,green:0.16,blue:0.25)
        let sea = Color(red:0.07,green:0.41,blue:0.58)
        func rx(_ x: Double) -> Double { x-camera }
        func box(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ color:Color) {
            context.fill(Path(CGRect(x:floor(x),y:floor(y),width:w,height:h)),with:.color(color))
        }
        let home = rx(100)
        let time = game.elapsed
        if game.level == 3 {
            box(0,104,width,56,sea)
            box(0,105,width,2,.cyan)
            for i in 0..<38 {
                let d = Double(i)
                let x = rx(37*d+5*sin(time*2+d))
                box(x,114+21*sin(d*7)+12,18,1,.cyan)
                box(x+15,145+3*cos(time+d),12,2,.white)
            }
            box(home-72,139,145,5,ink)
            box(home-64,144,122,6,ink)
            box(home-56,150,106,2,.red)
            box(home-70,138,140,2,.gray)
            box(home-29,109,3,14,ink)
            box(home-34,113,13,3,.white)
            box(home-37,117,18,6,ink)
            box(home-35,118,12,2,.cyan)
            if game.pilot {
                box(rx(376),141,18,3,.yellow)
            }
            for h in game.hangars where h.hp > 0 {
                let x = rx(h.x)
                box(x-21,136,42,4,ink)
                box(x-17,140,34,4,ink)
                box(x-13,144,26,2,.red)
                box(x-19,135,38,2,.orange)
                box(x-7,126,14,9,.gray)
                box(x-8,125,16,3,.orange)
                box(x-5,129,9,2,ink)
                box(x,115,2,10,ink)
                box(x+2,116,7,4,.orange)
                if h.kind == 1 {
                    box(x-16,130,4,6,.black)
                }
            }
            for tank in game.tanks {
                let x = rx(tank)
                box(x-11,137,22,4,.pink)
                box(x-8,141,16,3,ink)
                box(x-4,132,9,5,.white)
                box(x-15,143,6,1,.cyan)
            }
        }
        for cloud in game.clouds {
            let x = rx(cloud.x), y = cloud.y
            let glow = sin(time*4+cloud.x) > 0.65 ? Color.white : Color.cyan
            box(x-28,y-3,56,8,ink)
            box(x-23,y-7,46,16,ink)
            box(x-16,y-10,32,21,ink)
            box(x-9,y-14,17,5,ink)
            box(x-6,y-13,12,3,glow)
            box(x-12,y-10,21,4,.purple)
            box(x-22,y-7,12,4,.purple)
            box(x+10,y-9,9,5,.purple)
            box(x+17,y-5,8,3,.purple)
            box(x-26,y-3,6,2,glow)
            box(x-18,y+6,10,2,.purple)
            box(x+6,y+7,10,2,.purple)
            box(x,y-5,5,4,.yellow)
            box(x-3,y-1,5,4,.yellow)
            box(x-5,y+3,10,3,glow)
            box(x,y+6,3,4,.yellow)
            box(x-3,y+10,4,4,.yellow)
        }
        for ring in game.rings {
            let x = rx(ring.x), y = ring.y
            for side in [-1.0,1.0] {
                box(x+side*9-2,y-9,4,18,.orange)
                box(x+side*9-1,y-8,2,16,.yellow)
                box(x+side*7-2,y-14,4,6,.yellow)
                box(x+side*7-2,y+8,4,6,.orange)
                box(x-6,y+side*15-2,12,4,.orange)
                box(x-4,y+side*15-1,8,2,.yellow)
            }
            let glint = y+7*sin(time*4+ring.x)
            box(x-12,glint,7,1,.white)
            box(x-9,glint-3,1,7,.white)
        }
        if game.moon {
            for i in 0..<54 {
                let d = Double(i)
                box(width*(0.5+0.49*sin(d*23)),50+47*cos(d*19),1,1,.white)
            }
            let earth = width*0.75
            box(earth-13,15,26,28,.blue)
            box(earth-16,20,32,18,.blue)
            box(earth-11,19,14,7,.green)
            box(earth-4,26,8,10,.green)
            box(earth+5,31,9,5,.green)
            box(earth-9,15,18,3,.white)
            for r in game.rivals where r.hp > 0 {
                let x = rx(r.p.x), y = r.p.y
                box(x-7,y-10,14,9,.cyan)
                box(x-5,y-8,10,7,.green)
                box(x-3,y-6,2,3,.black)
                box(x+2,y-6,2,3,.black)
                box(x-13,y-1,26,4,.purple)
                box(x-9,y+3,18,3,.gray)
                box(x-5,y+6,10,2,.cyan)
                for light in [-9.0,0.0,9.0] {
                    box(x+light-1,y,3,2,sin(time*8+light) > 0 ? .yellow : .white)
                }
            }
        }
    }

    private func exhaust(_ context: GraphicsContext, x: Double, y: Double) {
        let flying = game.phase == .flying
        let time = game.elapsed * (flying ? 2.0 : 1.0)
        for i in 0..<3 {
            let age = (time + Double(i)/3).truncatingRemainder(dividingBy:1)
            let size = 1 + age*3
            let d = 7 - age * (flying ? 31.0 : 16.0)
            let px = x + d*cos(game.heading) - size/2
            let py = y + d*sin(game.heading) - 4 - age*7
            let frame = CGRect(x:floor(px),y:floor(py),width:ceil(size),height:ceil(size))
            context.fill(Path(frame),with:.color(.white.opacity(0.55*(1-age))))
        }
    }

    private func crew(_ context: GraphicsContext, home: Double) {
        let walk = min(1,(game.service-1.5)*1.6)
        let beat = Double(Int(game.service*7)%2)
        let ink = Color(red:0.09,green:0.15,blue:0.22)
        let gold = Color(red:1,green:0.79,blue:0.33)
        func box(_ x:Double,_ y:Double,_ w:Double,_ h:Double,_ color:Color) {
            let frame = CGRect(x:floor(x),y:floor(y),width:w,height:h)
            context.fill(Path(frame),with:.color(color))
        }
        for side in [-1.0,1.0] {
            let x = home+side*(34-19*walk)
            let shirt: Color = side < 0 ? gold : .cyan
            let arm = beat + (side > 0 ? 1.0 : 0.0)
            let hand = x-side*6
            box(x-3,131,6,7,ink); box(x-2,132,4,5,shirt)
            box(x-2,128,4,4,Color(red:1,green:0.81,blue:0.61))
            box(x-3,126,6,3,shirt); box(x-4,128,8,1,ink)
            box(x-3-beat,137,2,4,ink); box(x+1+beat,137,2,4,ink)
            box(x-side*5-1,134-arm,5,2,shirt)
            switch game.pitStage {
            case 1:
                box(hand-3,135-arm,6,5,.brown); box(hand-2,136-arm,4,1,gold)
            case 2:
                box(x+side*6-3,134,6,7,.red); box(x+side*6-2,132,4,2,ink)
                box(hand-1,134,2,7,ink); box(x-6,140,13,1,ink)
            case 3:
                box(hand,129+beat*3,2,6,.white); box(hand-1,128+beat*3,4,2,.white)
                if beat > 0 { box(hand-side*3,126,2,2,gold) }
            default: break
            }
        }
    }

    private func burst(_ context: GraphicsContext, x: Double, y: Double, t: Double) {
        var c = context
        func pixel(_ a:Double,_ b:Double,_ w:Double,_ h:Double,_ color:Color) {
            let frame = CGRect(x:floor(a),y:floor(b),width:ceil(w),height:ceil(h))
            c.fill(Path(frame),with:.color(color))
        }
        c.opacity = max(0,0.54*(1-t/0.9))
        for i in 0..<4 {
            let age = t-Double(i)*0.055
            if age < 0 { continue }
            let r = 3+age*7
            let side = i%2 == 0 ? -1.0 : 1.0
            let cx = x+side*(2+Double(i)+age*5)
            let cy = y-age*21-Double(i)
            pixel(cx-r,cy-r*0.6,r*2,r*1.3,Color(white:0.23))
            pixel(cx-r*0.65,cy-r,r*1.3,r*1.8,Color(white:0.44))
            pixel(cx-r*0.45,cy-r,r,0.4*r,Color(white:0.72))
        }
        guard t < 0.42 else { return }
        c.opacity = 1-t/0.42
        for i in 0..<9 {
            let a = Double(i)*2.4
            let radius = 4+t*(28+Double(i)*3)
            let py = y+sin(a)*radius+45*t*t
            pixel(x+cos(a)*radius,py,2,2,i%2 == 0 ? .yellow : .orange)
        }
        let r = 2+8*sin(t/0.42*Double.pi)
        pixel(x-r,y-r*0.6,2*r,1.2*r,.red)
        pixel(x-r*0.65,y-r,1.3*r,2*r,.orange)
        pixel(x-r*0.45,y-r*0.45,0.9*r,0.9*r,.white)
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
