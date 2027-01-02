# The trams and buses on the map, made in Blender after the real ones: De Lijn (Albatros tram, VDL Citea bus) and MIVB (T3000 tram, Citaro bus). Own models, without logos.
# blender --background --factory-startup --python scripts/models/vehicles.py   ->   vehicles.json (read by build-models.mjs) and vehicles.blend (to look at)
# Metres, nose towards +x, the middle of the piece at 0. A tram is a nose, a middle piece and a nose turned round.
import bpy, bmesh, json, math, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__)); bpy.ops.wm.read_factory_settings(use_empty=True)
GLASS, DARK, LAMP, TAIL, AMBER = "#22304a", "#2b313c", "#fff6d8", "#c8352a", "#ffb52e"
LINE = dict(side="#f5f3ec", skirt="#59616e", roof="#e9e7df", nose="#f5f3ec", stripe="#ffcb1f", door="#ffcb1f", post="#3a4252")
STIB = dict(side="#c3c6c9", skirt="#8d9197", roof="#cfd1d3", nose="#c8974c", stripe="#c8974c", door="#e3e4e4", post="#3a4252")
STIBBUS = dict(STIB, skirt="#b1452d", roof="#d5d7d8", nose="#c3c6c9", stripe="#b1452d")
models, now = {}, None
def ink(c):
    m = bpy.data.materials.get(c)
    if not m: m = bpy.data.materials.new(c); h = "#3b8fa0" if c == "tint" else c; m.diffuse_color = [(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [1]
    return m
def keep(bm, colours, bevel=0):
    me = bpy.data.meshes.new(now); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(f"{now}.{len(models[now])}", me)
    for c in colours: me.materials.append(ink(c))
    bpy.context.scene.collection.objects.link(o)
    if bevel: b = o.modifiers.new("soft", "BEVEL"); b.width = bevel; b.segments = 1
    models[now].append(o); return o
def box(x, y, z, w, d, h, c, bevel=0):
    """x, y = middle; z = underside."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((x + v.co.x * w, y + v.co.y * d, z + h / 2 + v.co.z * h))
    return keep(bm, [c], bevel)
def both(x, y, z, w, d, h, c, bevel=0): [box(x, s * y, z, w, d, h, c, bevel) for s in (-1, 1)]
def rod(a, b, r, c, n=5):
    bm = bmesh.new(); a, b = Vector(a), Vector(b); q = Vector((0, 0, 1)).rotation_difference((b - a).normalized()); R = [[bm.verts.new(p + q @ Vector((math.cos(i * math.tau / n) * r, math.sin(i * math.tau / n) * r, 0))) for i in range(n)] for p in (a, b)]
    for i in range(n): bm.faces.new((R[0][i], R[0][(i + 1) % n], R[1][(i + 1) % n], R[1][i]))
    bm.faces.new(R[0][::-1]); bm.faces.new(R[1]); return keep(bm, [c])
def wheel(x, y, r=.48):
    for s in (-1, 1): rod((x, s * (y - .14), r), (x, s * (y + .05), r), r, DARK, 12); rod((x, s * (y + .05), r), (x, s * (y + .075), r), r * .52, "#aeb4bb", 8)

def hull(stations, levels, colours):
    """A body: rings across at every station (x, width, lower, upper, lean), with a flat colour per level, so windows and stripes run round the corners. lean pushes the top back, for a raked nose."""
    names = sorted(set(c for row in colours for c in row)); bm = bmesh.new(); rings = []
    for x, w, lo, hi, lean in stations:
        pts = [(y * w, lo + (z - levels[0][1]) * (hi - lo) / (levels[-1][1] - levels[0][1])) for y, z in levels]; top = pts[-1][1]; put = lambda y, z: bm.verts.new((x - lean * max(0, (z - 1.1) / (top - 1.1)) ** 1.3, y, z)); rings.append(([put(y, z) for y, z in pts], [put(-y, z) for y, z in pts]))
    def face(v, c): f = bm.faces.new(v); f.material_index = names.index(c)
    n = len(levels)
    for s in range(len(rings) - 1):
        (a, b), (c, d) = rings[s], rings[s + 1]
        for i in range(n - 1): k = colours[s][i]; face((a[i], c[i], c[i + 1], a[i + 1]), k); face((b[i], b[i + 1], d[i + 1], d[i]), k)
        face((a[-1], c[-1], d[-1], b[-1]), colours[s][-1]); face((a[0], b[0], d[0], c[0]), DARK if DARK in names else colours[s][0])
    for r, s in ((rings[0], 0), (rings[-1], len(rings) - 2)):
        for i in range(n - 1): face((r[0][i], r[0][i + 1], r[1][i + 1], r[1][i]), colours[s][i])
    return keep(bm, names)

def bands(c): return [c["skirt"], c["side"], GLASS, c["stripe"], c["roof"], c["roof"]]
LEVELS = [(1.08, .22), (1.2, .58), (1.2, 1.2), (1.17, 2.42), (1.13, 2.62), (.98, 2.86), (.6, 2.98)]
def doors(xs, y, c, wide=1.35, top=2.42):
    for x in xs:
        both(x, y, .36, wide, .05, top - .36, c["post"]); both(x - wide * .25, y + .02, .52, wide * .38, .05, top - .66, GLASS); both(x + wide * .25, y + .02, .52, wide * .38, .05, top - .66, GLASS)
        both(x, y + .012, top - .02, wide + .1, .05, .07, c["door"]); both(x - wide * .03, y + .045, 1, .03, .02, .55, c["door"]); both(x + wide * .03, y + .045, 1, .03, .02, .55, c["door"])
def posts(xs, y, c): [both(x, y, 1.18, .07, .03, 1.25, c["post"]) for x in xs]
def bellows(x): box(x, 0, .45, .5, 2.02, 2.3, DARK); [box(x + d, 0, .42, .07, 2.12, 2.38, "#4a515e") for d in (-.14, .14)]

def tram(name, c, sharp):
    global now
    now = name; models[now] = []; b = bands(c); nose = [c["skirt"], c["nose"], GLASS, GLASS, c["roof"], c["roof"]]; lean = .95 if sharp else .55
    hull([(-4.5, 1, .22, 2.98, 0), (2.5, 1, .22, 2.98, 0), (3.5, .97, .22, 2.96, .1), (4.3, .84, .26, 2.86, lean * .55), (4.72, .6, .34, 2.72, lean)], LEVELS, [b, b, nose, nose])
    posts((-3.9, -2.6, -.1, 1.2), 1.19, c); doors((-1.35, 2.35), 1.2, c); both(-3.2, 1.2, .24, 1.8, .03, .5, c["skirt"]); both(3.55, 1.13, .9, .55, .06, .1, c["stripe"])
    box(4.62 - lean * .78, 0, 2.5, .3, 1.15, .22, AMBER, .03); both(4.62, .56, .74, .14, .3, .15, LAMP, .03); both(4.64, .56, .6, .1, .3, .07, TAIL); box(4.72, 0, .36, .16, .95, .2, DARK, .04); [rod((3.75, s * 1.05, 2.3), (3.95, s * 1.42, 2.15), .03, DARK, 4) for s in (-1, 1)]; both(3.95, 1.42, 1.78, .1, .2, .42, DARK, .03)
    if sharp: both(3.2, 1.19, .62, 1.3, .03, .16, c["stripe"])
    for x, l in ((-2.9, 2.4), (.2, 2.1)): box(x, 0, 2.95, l, 1.35, .26, c["roof"], .06); [box(x + d * l / 4, 0, 3.2, .1, 1, .03, DARK) for d in (-1, 0, 1)]
    for x in (-3.9, -2.7): wheel(x, .84, .3)
    bellows(-4.72)
def middle(name, c):
    global now
    now = name; models[now] = []; b = bands(c); hull([(-4.5, 1, .22, 2.98, 0), (0, 1, .22, 2.98, 0), (4.5, 1, .22, 2.98, 0)], LEVELS, [b, b])
    posts((-4, -1.6, -.55, .55, 1.6, 4), 1.19, c); doors((-2.75, 2.75), 1.2, c); both(0, 1.2, .24, 2.1, .03, .5, c["skirt"]); [wheel(x, .84, .3) for x in (-.65, .65)]
    box(-2.6, 0, 2.95, 2.6, 1.4, .28, c["roof"], .06); box(2.9, 0, 2.95, 2, 1.4, .24, c["roof"], .06); [box(x, 0, 3.22, .1, 1.05, .03, DARK) for x in (-3.4, -2.6, -1.8, 2.5, 3.3)]
    box(.35, 0, 2.97, 1.3, 1, .12, DARK); [rod((.8, y, 3.08), (-.35, y * .7, 3.75), .035, DARK) for y in (-.4, .4)]; [rod((-.35, y * .7, 3.75), (.5, y * 1.2, 4.55), .03, DARK) for y in (-.4, .4)]; rod((.5, -.82, 4.56), (.5, .82, 4.56), .045, "#aeb4bb"); bellows(4.72); bellows(-4.72)
def bus(name, c, hump):
    global now
    now = name; models[now] = []; b = bands(c); front = [c["skirt"], c["nose"], GLASS, GLASS, GLASS, c["roof"]]; L = [(1.18, .28), (1.25, .72 if hump else .86), (1.25, 1.12), (1.22, 2.5), (1.19, 2.68), (1.05, 2.92), (.7, 3.02)]; rear = [c["skirt"], c["side"], c["side"] if hump else GLASS, c["stripe"], c["roof"], c["roof"]]
    hull([(-5.92, .9, .36, 2.94, 0), (-5.7, 1, .28, 3.02, 0), (4.9, 1, .28, 3.02, 0), (5.6, .97, .28, 3, .05), (5.95, .84, .34, 2.92, .2)], L, [rear, b, front, front])
    posts((-5, -3.55, -2.1, 1.35, 2.9), 1.24, c); doors((4.5, -.45), 1.25, c, 1.25, 2.46); both(-3.1, 1.25, .76 if hump else .9, 1.9, .03, .1, c["stripe"])
    for x in (-3.5, 2.75): both(x, 1.2, .2, 1.22, .16, .86, DARK, .1); wheel(x, 1.16)
    box(5.8, 0, 2.62, .22, 1.6, .25, AMBER, .03); both(5.9, .88, .74, .12, .36, .17, LAMP, .03); both(-5.9, .95, .9, .07, .14, .5, TAIL); box(-5.93, 0, 1.75, .04, 1.5, .7, GLASS); box(5.95, 0, .4, .1, 1.7, .14, DARK, .03); box(5.96, 0, .84, .03, .5, .12, "#f5f3ec")
    [rod((5.6, s * 1.15, 2.6), (6.1, s * 1.36, 2.5), .03, DARK, 4) for s in (-1, 1)]; both(6.1, 1.36, 2, .1, .2, .5, DARK, .03)
    if hump: box(-2.4, 0, 3, 5, 1.75, .3, c["roof"], .1); box(2.7, 0, 3, 1.9, 1.5, .18, c["side"], .05); both(-4.9, 1.24, 1.3, 1.1, .03, 1.1, c["stripe"])
    else: box(-1.5, 0, 3, 2.3, 1.7, .24, c["roof"], .07); box(2, 0, 3, .8, .8, .1, DARK); box(-4.6, 0, 3, 1.4, 1.5, .2, c["roof"], .05)
    [box(x, 0, 3.3 if hump and x < 0 else 3.24 if x == -1.5 else 3.18, .1, 1.1, .03, DARK) for x in ((-3.6, -2.4, -1.2) if hump else (-1.9, -1.5, -1.1))]
def car(name, long=4.1, cab=(-1.95, -1.6, .45, 1.15), tall=1.48, body="tint", roof="tint", grey=True):
    """An ordinary car, no make: a body with bumpers, arches, lamps and mirrors, and a cabin of glass. cab = back and front of the glass below and above: [foot behind, roof behind, roof before, foot before]. "tint" is filled in per car on the map."""
    global now
    now = name; models[now] = []; h, T, P = long / 2, body, "#4a515e"
    hull([(-h, .9, .34, .86, 0), (-h + .12, 1, .28, .93, 0), (h - 1, 1, .28, .93, 0), (h - .35, .97, .28, .82, 0), (h, .82, .34, .7, 0)], [(.84, .28), (.9, .5), (.9, .78), (.82, .95)], [[DARK if grey else T, T, T, T]] * 4)
    a, b, c, d = cab; n = [(.8, .93), (.66, tall - .07), (.58, tall)]; bm = bmesh.new(); lo = [bm.verts.new((x, s * .8, .92)) for x, s in ((a, -1), (d, -1), (d, 1), (a, 1))]; hi = [bm.verts.new((x, s * .66, tall - .06)) for x, s in ((b, -1), (c, -1), (c, 1), (b, 1))]
    for i in range(4): bm.faces.new((lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i]))
    bm.faces.new(hi); keep(bm, [GLASS]); box((b + c) / 2, 0, tall - .07, c - b + .1, 1.36, .07, roof, .03)
    for s in (-1, 1):
        for p, q in (((a + .02, .8), (b, .66)), ((d - .02, .8), (c, .66)), (((a + d) / 2 - .05, .8), ((b + c) / 2, .66))): rod((p[0], s * p[1], .92), (q[0], s * q[1], tall - .05), .035, roof, 4)
        rod((d - .35, s * .84, 1), (d - .35, s * 1.02, 1.05), .075, T, 5)
    for x in (-h + .78, h - .82): both(x, .8, .22, .78, .22, .46, DARK, .08); wheel(x, .86, .33)
    both(h - .1, .6, .55, .16, .34, .15, LAMP, .03); both(-h + .05, .68, .62, .1, .28, .16, TAIL, .02); box(h, 0, .36, .05, .5, .12, "#f5f3ec"); box(-h, 0, .5, .05, .5, .12, "#f5f3ec"); box(h - .04, 0, .5, .08, .7, .09, P); both(-.1, .905, .74, .2, .02, .04, P); both(-.95, .905, .74, .2, .02, .04, P)
def van(name):
    global now
    now = name; models[now] = []; T = "tint"
    hull([(-2.6, .95, .38, 2.3, 0), (-2.5, 1, .32, 2.36, 0), (1.15, 1, .32, 2.36, 0), (1.95, .96, .32, 2.2, .75), (2.05, .96, .32, 1.28, .05), (2.6, .86, .36, 1.05, .06)], [(.9, .32), (1, .6), (1, 1.2), (.97, 1.9), (.9, 2.25), (.72, 2.36)], [[DARK, T, T, T, T], [DARK, T, T, T, T], [DARK, T, T, T, T], [DARK, T, GLASS, GLASS, T], [DARK, T, T, T, T]])
    both(1.3, .985, 1.22, .75, .03, .55, GLASS); both(-.7, 1, .7, .03, .02, 1.3, "#4a515e"); both(.75, 1, .7, .03, .02, 1.3, "#4a515e"); both(-.9, 1.005, 1.5, 1.9, .02, .05, "#4a515e"); box(-2.6, 0, .7, .03, .03, 1.4, "#4a515e"); both(-2.6, .4, 1.5, .03, .55, .5, GLASS)
    for x in (-1.65, 1.6): both(x, .88, .24, .86, .24, .5, DARK, .08); wheel(x, .95, .36)
    both(2.5, .66, .72, .16, .32, .2, LAMP, .03); both(-2.58, .85, .8, .07, .16, .4, TAIL); box(2.6, 0, .4, .05, .5, .12, "#f5f3ec"); [rod((1.75, s * .95, 1.3), (1.75, s * 1.2, 1.4), .09, DARK, 5) for s in (-1, 1)]
def taxi(name):
    car(name, 4.5, (-2.1, -1.35, .4, 1.25), 1.47, "tint", "tint"); box(-.45, 0, 1.47, .22, .8, .2, AMBER, .04); [both(-1.25 + i * .36, .915, .6, .18, .02, .1, AMBER) for i in range(8)]
def boat(name):
    """A river ferry with two hulls, like the ones on the Scheldt: low, glass all round, a wheelhouse in front. The water is at 0."""
    global now
    now = name; models[now] = []; W, B, R = "#f5f3ec", "#2c7f93", "#d9482b"
    for s in (-1, 1): hull([(-11, .8, 0, 1.5, 0), (-10.4, 1, 0, 1.5, 0), (7, 1, 0, 1.5, 0), (10, .6, .1, 1.7, 0), (11.6, .12, .5, 1.9, 0)], [(.75, 0), (.95, .5), (1, 1.1), (1, 1.5)], [[B, W, W, W]] * 4); [setattr(o.location, "y", s * 2.1) for o in models[now][-1:]]
    box(-.6, 0, 1.45, 20.5, 6.2, .3, W, .08); box(-1.4, 0, 1.75, 16, 5.4, .75, W, .1); box(-1.4, 0, 2.5, 15.8, 5.3, 1.1, GLASS, .05); [both(x, 2.68, 2.5, .14, .06, 1.1, W) for x in (-8.6, -6.2, -3.8, -1.4, 1, 3.4, 5.8)]; box(-1.4, 0, 3.6, 16.6, 5.8, .22, W, .08); both(-1.4, 2.73, 2.15, 15.8, .05, .2, R)
    box(4.2, 0, 3.8, 3.4, 3.4, .35, W, .08); box(4.3, 0, 4.15, 3.2, 3.2, .95, GLASS, .05); box(4.2, 0, 5.1, 3.7, 3.6, .18, R, .06); rod((3.4, 0, 5.2), (3.1, 0, 7), .06, DARK); box(3.15, 0, 6.3, .15, 1.2, .12, DARK); [box(x, 0, 3.8, 1.8, 2.2, .18, GLASS) for x in (-7, -4.2, -1.4)]
    both(8.2, 2.9, 2.6, 3, .06, .07, DARK); [both(x, 2.9, 1.7, .07, .06, .95, DARK) for x in (6.8, 8.2, 9.6)]; both(-10.2, 2.9, 2.6, 1, .06, .07, DARK); both(0, 3.15, 1.1, 1, .2, .6, "#2b313c", .05); both(-5, 3.15, 1.1, 1, .2, .6, "#2b313c", .05)
def quay(name):
    """What stands on the pontoon: a glass waiting room with a bench and a sign, two bollards, lamps and a lifebuoy. The deck is at 0."""
    global now
    now = name; models[now] = []; P, Y, R = "#f5f3ec", "#ffcb1f", "#d9482b"; box(0, 0, 2.6, 7.4, 2.8, .18, P, .06); box(0, -1.15, .25, 7, .06, 2.2, GLASS); both(0, 0, 0, .01, .01, .01, DARK); [box(x, 0, .25, .06, 2.3, 2.2, GLASS) for x in (-3.5, 3.5)]; [box(x, y, 0, .12, .12, 2.6, DARK) for x in (-3.5, 0, 3.5) for y in (-1.2, 1.2)]; box(0, -.7, .5, 5.6, .5, .1, "#9c6238"); [box(x, -.7, 0, .1, .4, .5, DARK) for x in (-2.4, 0, 2.4)]
    box(5, .6, 0, .14, .14, 3.6, DARK); box(5, .6, 2.6, .12, 1.3, 1, "#2c7f93", .04); box(5.07, .6, 2.95, .02, .9, .14, P); box(5.07, .6, 3.2, .02, .5, .14, P)
    for x in (-6.5, 6.8): rod((x, 1.6, 0), (x, 1.6, .55), .2, Y, 8); rod((x, 1.6, .55), (x, 1.6, .7), .32, Y, 8)
    for x in (-7.4, 7.6): box(x, -1.3, 0, .12, .12, 4.2, DARK); box(x + .3, -1.3, 4.1, .8, .22, .12, P)
    rod((-4.6, -1.1, 1.2), (-4.6, -1.24, 1.2), .42, R, 10); rod((-4.6, -1.08, 1.2), (-4.6, -1.26, 1.2), .2, P, 8); box(-4.6, -1.3, 0, .1, .1, 1.7, DARK)
tram("tramlijn", LINE, True); middle("tramlijnmid", LINE); tram("trammivb", STIB, False); middle("trammivbmid", STIB); bus("buslijn", LINE, True); bus("busmivb", STIBBUS, False); boat("waterbus"); quay("ponton")
car("car"); car("break", 4.55, (-2.2, -2.0, .4, 1.15), 1.47); car("suv", 4.4, (-2.1, -1.75, .45, 1.2), 1.66); car("sedan", 4.5, (-1.75, -1.05, .35, 1.2), 1.43); car("cabrio", 3.9, (-.15, .1, .2, 1), 1.38, "tint", DARK); van("van"); taxi("taxi")
for o in models["suv"]: o.location.z += .08
box_ = None

out, g = {}, bpy.context.evaluated_depsgraph_get()
for i, (name, parts) in enumerate(models.items()):
    out[name] = []
    for o in parts:
        e = o.evaluated_get(g); me = e.to_mesh(); me.calc_loop_triangles()
        for t in me.loop_triangles: out[name].append([me.materials[t.material_index].name] + [round(c + (o.location.y if i == 1 else o.location.z if i == 2 else 0), 3) for v in t.vertices for i, c in enumerate(me.vertices[v].co)])
        e.to_mesh_clear()
    for o in parts: o.location.y += i * 4.5
    print(name, len(out[name]), "triangles")
json.dump(out, open(os.path.join(HERE, "vehicles.json"), "w"), separators=(",", ":"))
# a picture to look at: node and eyes both want to see it before it goes on the map
sc = bpy.context.scene; cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam")); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = "ORTHO"; cam.data.ortho_scale = 40; cam.location = (28, -14, 20); cam.rotation_euler = (Vector((0, 11, 1.5)) - cam.location).to_track_quat("-Z", "Y").to_euler()
sc.render.engine = "BLENDER_WORKBENCH"; sc.display.shading.color_type = "MATERIAL"; sc.display.shading.light = "STUDIO"; sc.display.shading.show_cavity = True; sc.render.resolution_x, sc.render.resolution_y = 1500, 1100; sc.view_settings.view_transform = "Standard"
if os.environ.get("SHOT"): sc.render.filepath = os.environ["SHOT"]; bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "vehicles.blend"))
