"""Genera los fondos decorativos del sitio (siluetas de naturaleza de Los Ríos).
Uso (desde la raíz del repo): python3 herramientas/generar_fondos.py assets/img
El segundo argumento opcional multiplica la opacidad (útil para revisar las formas)."""
import math, random, sys
OUT = sys.argv[1]; K = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
C = '#e8f0d6'
def style(fo=.045, so=.08):
    return (f'<style>.f{{fill:{C};fill-opacity:{fo*K:.3f}}}'
            f'.v{{fill:none;stroke:{C};stroke-opacity:{so*K:.3f};stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}}</style>')
def svg(w, h, body, par='xMidYMid slice', st=None):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="{par}">'
            + (st or style()) + body + '</svg>')
def g(x, y, rot, s, inner): return f'<g transform="translate({x:.0f} {y:.0f}) rotate({rot:.0f}) scale({s:.2f})">{inner}</g>'
def leaf(w, h):
    return (f'M0 0C{w*.62:.1f} {-h*.22:.1f} {w*.58:.1f} {-h*.72:.1f} 0 {-h:.1f}'
            f'C{-w*.58:.1f} {-h*.72:.1f} {-w*.62:.1f} {-h*.22:.1f} 0 0Z')

# ── piezas ─────────────────────────────────────────────
def simple(h):
    w = h*random.uniform(.38, .55)
    side = ''.join(f'<path d="M0 {-h*t:.1f} q{w*.22:.1f} {-h*.08:.1f} {w*.36:.1f} {-h*.2:.1f}M0 {-h*t:.1f} q{-w*.22:.1f} {-h*.08:.1f} {-w*.36:.1f} {-h*.2:.1f}" class="v"/>' for t in (.25, .45, .65))
    return f'<path d="{leaf(w,h)}" class="f"/><path d="M0 {h*.12:.1f}L0 {-h*.92:.1f}" class="v"/>' + side
def fern(h):
    n = 11; s = f'<path d="M0 0 Q{h*.08:.1f} {-h*.5:.1f} 0 {-h:.1f}" class="v"/>'
    for i in range(1, n):
        t = i/n; y = -h*t; x = h*.02*4*t*(1-t); L = h*.22*(1-t*.75)
        for sg in (1, -1):
            s += f'<g transform="translate({x:.1f} {y:.1f}) rotate({sg*62})"><path d="{leaf(L*.32,L)}" class="f"/></g>'
    return s
def branch(h):
    s = f'<path d="M0 0 C{h*.15:.1f} {-h*.35:.1f} {-h*.1:.1f} {-h*.65:.1f} 0 {-h:.1f}" class="v"/>'
    for i in range(1, 7):
        t = i/7; sg = 1 if i % 2 else -1; L = h*.2*(1-t*.4)
        s += f'<g transform="translate(0 {-h*t:.1f}) rotate({sg*48})"><path d="{leaf(L*.5,L)}" class="f"/><path d="M0 0L0 {-L*.85:.1f}" class="v"/></g>'
    return s
def copihue(s=1.0):
    # campana colgante (Lapageria rosea) con su guía y dos hojas
    bell = ('M-5 0C-7 9-12 22-14 36Q-8 33-5 38Q0 33 5 38Q8 33 14 36C12 22 7 9 5 0Z')
    inner = (f'<path d="M0 -70C-6 -50 -2 -24 0 0" class="v"/>'
             f'<g transform="translate(-2 -46) rotate(-58)"><path d="{leaf(12,30)}" class="f"/><path d="M0 0L0 -26" class="v"/></g>'
             f'<g transform="translate(-1 -24) rotate(52)"><path d="{leaf(10,24)}" class="f"/></g>'
             f'<path d="{bell}" class="f"/><path d="{bell}" class="v"/>'
             '<path d="M0 4L0 34M-5 8L-9 33M5 8L9 33" class="v"/>'
             '<path d="M-3 -4L0 2L3 -4" class="v"/>')
    return f'<g transform="scale({s:.2f})">{inner}</g>'
def cisne(s=1.0, flip=False):
    # cisne de cuello negro nadando, con ondas bajo el cuerpo
    body = 'M-46 -2C-50 -14-40-22-30-20C-14-26 10-24 22-16C30-11 36-6 38 0C22 9-24 10-46-2Z'
    neck = 'M16-16C12-32 12-48 22-55C29-60 38-58 40-52L52-49L40-46C35-50 29-49 26-44C21-36 22-26 26-17Z'
    wing = 'M-30-14C-16-20 4-20 16-12'
    inner = (f'<path d="{body}" class="f"/><path d="{neck}" class="f"/>'
             f'<path d="{body}" class="v"/><path d="{neck}" class="v"/><path d="{wing}" class="v"/>'
             '<path d="M-62 10Q-40 6-18 10T26 10T62 10M-40 20Q-22 16-4 20T32 20" class="v"/>')
    return f'<g transform="scale({-s if flip else s:.2f} {s:.2f})">{inner}</g>'
def gota(s=1.0):
    return f'<path transform="scale({s:.2f})" d="M0-14C5-6 8-1 8 3A8 8 0 0 1-8 3C-8-1-5-6 0-14Z" class="f"/>'
def ondas(rx, n):
    return ''.join(f'<ellipse cx="0" cy="0" rx="{rx*(i+1)/n:.0f}" ry="{rx*(i+1)/n*.32:.0f}" class="v" style="stroke-opacity:{(.08-.015*i)*K:.3f}"/>' for i in range(n))
def corriente(w):
    a = random.uniform(6, 12)
    return f'<path d="M0 0 q{w/4:.0f} {-a:.1f} {w/2:.0f} 0 t{w/2:.0f} 0" class="v"/>'
def alerce(h):
    # conífera alta y estrecha, en pisos
    s = f'<path d="M-3 0L-2 {-h*.15:.0f}L2 {-h*.15:.0f}L3 0Z" class="f"/>'
    for i in range(6):
        y = -h*.12 - i*h*.15; w = h*.2*(1-i*.13)
        s += f'<path d="M{-w:.0f} {y:.0f}Q0 {y-h*.06:.0f} {w:.0f} {y:.0f}L0 {y-h*.26:.0f}Z" class="f"/>'
    return s
def coigue(h):
    s = f'<path d="M-4 0C-3 {-h*.3:.0f} -6 {-h*.5:.0f} -2 {-h*.6:.0f}L3 {-h*.6:.0f}C5 {-h*.4:.0f} 3 {-h*.2:.0f} 5 0Z" class="f"/>'
    for (dx, dy, r) in [(-.18, .62, .17), (.16, .64, .16), (0, .78, .2), (-.1, .9, .13), (.14, .86, .12)]:
        s += f'<ellipse cx="{dx*h:.0f}" cy="{-dy*h:.0f}" rx="{r*h*1.15:.0f}" ry="{r*h*.8:.0f}" class="f"/>'
    return s
def semilla(s=1.0):
    return (f'<g transform="scale({s:.2f})"><ellipse rx="7" ry="11" class="f"/>'
            '<path d="M0-9C-3-3-3 3 0 9" class="v"/></g>')
def brote(h):
    return (f'<path d="M0 0C1 {-h*.4:.0f} -1 {-h*.7:.0f} 0 {-h:.0f}" class="v"/>'
            f'<g transform="translate(0 {-h:.0f}) rotate(-55)"><path d="{leaf(h*.35,h*.6)}" class="f"/><path d="M0 0L0 {-h*.5:.0f}" class="v"/></g>'
            f'<g transform="translate(0 {-h:.0f}) rotate(55)"><path d="{leaf(h*.35,h*.6)}" class="f"/><path d="M0 0L0 {-h*.5:.0f}" class="v"/></g>'
            f'<path d="M{-h*.3:.0f} 2Q0 -3 {h*.3:.0f} 2" class="v"/>')
def vilano(r):
    # semilla de diente de león llevada por el viento
    s = f'<path d="M0 0L0 {r*1.6:.0f}" class="v"/><ellipse cy="{r*1.7:.0f}" rx="2" ry="4" class="f"/>'
    for i in range(11):
        a = math.radians(-180 + i*18)
        s += f'<path d="M0 0L{r*math.cos(a):.1f} {r*math.sin(a):.1f}" class="v"/>'
    return s

def rejilla(W, H, cols, rows, pick, seed, dy=0):
    random.seed(seed); out = []
    for r in range(rows):
        for c in range(cols):
            x = (c+.5+random.uniform(-.35, .35))*W/cols
            y = (r+.5+random.uniform(-.35, .35))*H/rows + dy
            out.append(pick(x, y, r, c))
    return ''.join(out)

# 1. portada y cabeceras: hojas, helechos, ramas, algunos copihues y dos cisnes
W, H = 1200, 800
random.seed(7)
def p_hojas(x, y, r, c):
    rot = random.uniform(-70, 70) + (180 if random.random() < .25 else 0)
    if (r, c) in [(0, 2), (1, 5), (3, 1), (4, 4)]:
        return g(x, y-40, random.uniform(-12, 12), 1, copihue(random.uniform(1.7, 2.0)))
    if (r, c) in [(2, 3), (1, 1)]:
        return g(x, y, 0, 1, cisne(random.uniform(1.2, 1.5), flip=(c == 1)))
    k = random.choices(['s', 'f', 'b'], [5, 2, 2])[0]
    if k == 's': return g(x, y, rot, 1, simple(random.uniform(70, 150)))
    if k == 'f': return g(x, y, rot, 1, fern(random.uniform(170, 260)))
    return g(x, y, rot, 1, branch(random.uniform(150, 220)))
open(f'{OUT}/hojas.svg', 'w').write(svg(W, H, rejilla(W, H, 7, 5, p_hojas, 7, 60)))

# 2. la ruta: agua — ondas, gotas y corrientes
def p_agua(x, y, r, c):
    k = random.choices(['o', 'g', 'c'], [3, 3, 3])[0]
    if k == 'o': return g(x, y, 0, 1, ondas(random.uniform(60, 120), random.randint(3, 4)))
    if k == 'g':
        return ''.join(g(x+random.uniform(-40, 40), y+random.uniform(-30, 30), random.uniform(-10, 10), 1, gota(random.uniform(.8, 1.6))) for _ in range(random.randint(1, 3)))
    return ''.join(g(x-60, y+i*14, 0, 1, corriente(random.uniform(120, 220))) for i in range(random.randint(2, 3)))
open(f'{OUT}/agua.svg', 'w').write(svg(W, H, rejilla(W, H, 8, 6, p_agua, 11)))

# 3. pie: bosque nativo — alerces y coigües en dos planos, helechos al suelo
W3, H3 = 1440, 320
random.seed(5); trees = []
for capa, (n, hmin, hmax, op) in enumerate([(16, 120, 190, .03), (12, 170, 270, .05)]):
    xs = sorted(random.uniform(0, W3) for _ in range(n)); plano = []
    for x in xs:
        h = random.uniform(hmin, hmax); kind = alerce if random.random() < .45 else coigue
        plano.append(g(x, H3, random.uniform(-3, 3), 1, kind(h)))
    if capa == 1:
        for x in range(30, W3, 110):
            plano.append(g(x+random.uniform(-30, 30), H3, random.uniform(-40, 40), 1, fern(random.uniform(50, 80))))
    trees.append(f'<g opacity="{op*K:.3f}">' + ''.join(plano) + '</g>')
st3 = f'<style>.f{{fill:{C}}}.v{{fill:none;stroke:{C};stroke-width:1.4;stroke-linecap:round}}</style>'
open(f'{OUT}/bosque.svg', 'w').write(svg(W3, H3, ''.join(trees), par='xMidYMax slice', st=st3))

# 4. llamado de Inscripción: semillas, brotes y vilanos
W4, H4 = 1200, 400
random.seed(3)
def p_sem(x, y, r, c):
    k = random.choices(['s', 'b', 'v'], [3, 3, 2])[0]
    if k == 's': return ''.join(g(x+random.uniform(-30, 30), y+random.uniform(-20, 20), random.uniform(0, 180), 1, semilla(random.uniform(.8, 1.3))) for _ in range(random.randint(1, 3)))
    if k == 'b': return g(x, y+30, random.uniform(-10, 10), 1, brote(random.uniform(40, 70)))
    return g(x, y, random.uniform(-30, 30), 1, vilano(random.uniform(14, 22)))
open(f'{OUT}/semillas.svg', 'w').write(svg(W4, H4, rejilla(W4, H4, 9, 3, p_sem, 3)))
print('ok')
