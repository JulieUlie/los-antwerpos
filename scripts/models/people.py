# The people on the map, made in Blender: round little play figures, flat inks, arms, legs and head as separate parts so the map can move them.
# blender --background --factory-startup --python scripts/models/people.py   ->   scripts/models/people.json (read by build-models.mjs) and people.blend (to look at)
# 1.8 metres, nose towards +x. Hips at 0.55, shoulders at 1.1, neck at 1.25: site/js/traffic.js turns the parts around those points.
import bpy, bmesh, json, math, os
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
INK = {"white": "#fffaf0", "cream": "#f6ead2", "gold": "#f2b134", "red": "#d9482b", "brick": "#a8433a", "teal": "#2c8a80", "blue": "#3b8fa0", "ink": "#1b2b45", "green": "#5f9e62", "leaf": "#6bab75", "stone": "#c3ccd4", "grey": "#8b98a8", "wood": "#9c6238", "pink": "#f0a08f", "blush": "#ef9a86", "tint": "#7aa7b8",
    # slots: the map fills these in per passer-by, so one body serves everybody (see site/js/traffic.js)
    "skin": "#d9a178", "hair": "#4a3328", "two": "#f2c14e", "three": "#b8313c"}
BODY, LEG_L, LEG_R, ARM_L, ARM_R, HEAD, WAG, SWAY = 0, 1, 2, 3, 4, 5, 8, 9
bpy.ops.wm.read_factory_settings(use_empty=True)
figures, now = {}, None

def ink(name):
    m = bpy.data.materials.get(name)
    if not m:
        m = bpy.data.materials.new(name); c = INK.get(name, name)
        m.diffuse_color = [(int(c[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)] + [1]
    return m

def keep(bm, limb, colour, bevel=0):
    me = bpy.data.meshes.new(f"{now}.{limb}"); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(f"{now}.{limb}.{len(figures[now])}", me); o["limb"] = limb; me.materials.append(ink(colour)); bpy.context.scene.collection.objects.link(o)
    if bevel: b = o.modifiers.new("soft", "BEVEL"); b.width = bevel; b.segments = 1
    figures[now].append(o); return o

def tube(points, limb, colour, n=6, squash=1.0):
    """Rings along a line: [(place, radius)], closed at both ends. squash: thinner from front to back."""
    bm = bmesh.new(); rings = []; a, b = Vector(points[0][0]), Vector(points[-1][0]); q = Vector((0, 0, 1)).rotation_difference((b - a).normalized())
    for p, r in points: rings.append([bm.verts.new(Vector(p) + q @ Vector((math.cos((i + .5) * math.tau / n) * r * squash, math.sin((i + .5) * math.tau / n) * r, 0))) for i in range(n)])
    for u, v in zip(rings, rings[1:]):
        for i in range(n): bm.faces.new((u[i], u[(i + 1) % n], v[(i + 1) % n], v[i]))
    bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1]); return keep(bm, limb, colour)

def lathe(profile, limb, colour, x=0, y=0, n=11, squash=.86): return tube([((x, y, z), r) for r, z in profile], limb, colour, n, squash)
def limbs(a, b, r, limb, colour): a, b = Vector(a), Vector(b); d = (b - a).normalized(); return tube([(a - d * r * .6, r * .55), (a, r), (b, r), (b + d * r * .6, r * .55)], limb, colour)
def ball(at, r, limb, colour, size=(1, 1, 1), n=8, m=5, cut=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=n, v_segments=m, radius=r)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])) + Vector(at)
    if cut: g = bm.verts[:] + bm.edges[:] + bm.faces[:]; bmesh.ops.bisect_plane(bm, geom=g, plane_co=cut[0], plane_no=cut[1], clear_inner=True)
    return keep(bm, limb, colour)
def box(at, size, limb, colour, bevel=.03, tilt=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        p = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2])); v.co = Vector((p.x * math.cos(tilt) + p.z * math.sin(tilt), p.y, p.z * math.cos(tilt) - p.x * math.sin(tilt))) + Vector(at)
    return keep(bm, limb, colour, bevel)

def head(skin, hair, x=0, z=1.47, long=False, cap=True, style=None):
    """Round head with ears, a nose, brows and a little colour on the cheeks. style: short, long, bob, curls, bun, crop, beard."""
    ball((x, 0, z), .27, HEAD, skin, (.95, .98, 1.02), 11, 7); ball((x + .262, 0, z - .03), .04, HEAD, skin, (.9, .9, 1), 5, 4)
    for y in (-1, 1):
        ball((x + .245, y * .1, z + .015), .036, HEAD, "ink", (.55, 1, 1.3), 6, 4); ball((x + .262, y * .1 + .012, z + .034), .011, HEAD, "white", n=4, m=3)
        ball((x + .215, y * .165, z - .065), .043, HEAD, "blush", (.45, 1, .7), 6, 3); ball((x - .01, y * .27, z - .02), .055, HEAD, skin, (.8, .5, 1.1), 6, 4)
        if hair: limbs((x + .238, y * .068, z + .105), (x + .222, y * .135, z + .1), .013, HEAD, hair)
    style = style or ("long" if long else "short")
    if cap: ball((x - .02, 0, z + .02), .295, HEAD, hair, (.97, 1, 1.02), 11, 7, ((x, 0, z + (.1 if style == "crop" else .03)), (-.55, 0, 1)))
    if cap and style in ("short", "beard"): ball((x + .1, .06, z + .25), .1, HEAD, hair, (1.2, 1.3, .6), 7, 4)
    if style == "long": ball((x - .15, 0, z - .15), .24, HEAD, hair, (.6, .98, 1.2), 9, 6); [limbs((x + .03, y, z + .1), (x + .02, y * 1.02, z - .25), .05, HEAD, hair) for y in (-.255, .255)]
    if style == "bob": ball((x - .1, 0, z - .07), .285, HEAD, hair, (.72, 1.02, .8), 9, 5)
    if style == "curls": [ball((x - .05 + math.cos(a) * .2, math.sin(a) * .22, z + h), .125, HEAD, hair, n=6, m=4) for h, k in ((.2, 6), (.06, 5)) for a in [(i + .5) * (math.tau if k == 6 else 3.9) / k + (0 if k == 6 else 1.2) for i in range(k)]]; ball((x - .03, 0, z + .3), .14, HEAD, hair, n=7, m=4)
    if style == "bun": ball((x - .2, 0, z + .24), .12, HEAD, hair, n=8, m=5)
    if style == "beard": ball((x + .07, 0, z - .14), .2, HEAD, hair, (.95, 1.08, .8), 9, 5, ((x, 0, z - .1), (.25, 0, -1)))

def person(name, skin="skin", hair="hair", top="tint", legs="ink", shoes="ink", skirt=None, low=.3, long=False, cap=True, sleeves=None, hang=(.04, .32, .72), style=None, collar="cream", slim=1.0):
    global now; now = name; figures[name] = []
    for limb, y in ((LEG_L, .11), (LEG_R, -.11)):
        bare = skin if skirt and low > .25 else legs; tube([((0, y, .58), .095), ((.012, y, .36), .088), ((0, y, .12), .075)], limb, bare, 7)
        ball((.045, y, .075), .1, limb, shoes, (1.4, .92, .72), 8, 5); box((.05, y, .018), (.27, .17, .036), limb, "white" if shoes != "white" else "stone", .012)
    lathe([(.14, .46), (.232, .55), (.245, .7), (.222 * slim, .86), (.215, 1.0), (.17, 1.13), (.1, 1.2)], BODY, top); tube([((0, 0, 1.14), .088), ((0, 0, 1.27), .082)], BODY, skin, 7)
    if collar: lathe([(.15, 1.125), (.155, 1.165), (.1, 1.205)], BODY, collar, n=9)
    if skirt: lathe([(.3, low), (.31, low + .05), (.255, .62), (.235, .78)], BODY, skirt)
    for limb, y in ((ARM_L, 1), (ARM_R, -1)):
        hand = Vector((hang[0], y * hang[1], hang[2])); a = Vector((0, y * .185, 1.08)); mid = (a + hand) / 2 + Vector((-.025, y * .02, 0)); d = (hand - mid).normalized()
        tube([(a + Vector((0, -y * .03, .05)), .045), (a, .082), (mid, .074), (hand, .062)], limb, sleeves or top, 7)
        ball(hand + d * .055, .066, limb, skin, n=7, m=5); ball(hand + d * .05 + Vector((.05, -y * .02, .01)), .027, limb, skin, n=4, m=3)
    head(skin, hair, long=long, cap=cap, style=style)

# ordinary passers-by
person("walker"); person("walker2", style="crop", legs="blue", shoes="white"); person("walker3", skirt="tint", style="long"); person("walker4", skirt="ink", style="bob", slim=.9)
person("elder", hair="stone", legs="grey"); limbs((.14, -.36, .66), (.2, -.38, .03), .028, ARM_R, "wood"); ball((-.16, 0, 1.52), .14, HEAD, "stone")
person("suit", top="ink", legs="ink", collar="white"); box((.19, 0, 1), (.06, .15, .26), BODY, "white", .01, -.18); box((.215, 0, .96), (.05, .05, .22), BODY, "red", .01, -.18); box((.06, -.34, .46), (.36, .1, .25), ARM_R, "wood")
person("student", style="curls", legs="blue", shoes="white"); box((-.27, 0, .9), (.2, .34, .44), BODY, "gold", .06); box((-.38, 0, .82), (.08, .24, .2), BODY, "red", .03)
person("tourist", legs="cream", shoes="wood"); lathe([(.38, 1.62), (.38, 1.65), (.25, 1.67), (.22, 1.85)], HEAD, "cream"); lathe([(.262, 1.67), (.25, 1.72)], HEAD, "red"); box((.25, 0, .96), (.12, .2, .14), BODY, "ink"); lathe([(.05, .9), (.05, 1.02)], BODY, "stone", .31, 0, 6)
person("traveller", style="bun"); box((-.5, .36, .36), (.24, .36, .52), BODY, "red", .05); limbs((-.46, .36, .62), (-.02, .34, .74), .022, BODY, "ink"); [ball((-.5, y, .06), .06, BODY, "ink", n=5, m=3) for y in (.24, .48)]
person("runner", legs="skin", collar=None, shoes="red", hang=(.24, .27, .88)); lathe([(.262, .46), (.265, .7)], BODY, "ink"); lathe([(.292, 1.56), (.285, 1.63)], HEAD, "red")
person("pram", style="bob", hang=(.34, .22, .84)); box((.8, 0, .56), (.66, .4, .26), BODY, "teal", .09); ball((.95, 0, .66), .25, BODY, "ink", (1, .9, 1), 8, 5, ((.9, 0, .68), (.5, 0, .6))); ball((.76, 0, .74), .1, BODY, "#f0c4a4", n=6, m=4); [ball((x, y, .12), .12, BODY, "ink", (1, .35, 1), 7, 4) for x in (.58, 1.02) for y in (-.2, .2)]; [limbs((.36, y, .84), (.55, y, .6), .02, BODY, "ink") for y in (-.17, .17)]
# who lives in the quarters: everyday dress, simple and friendly
person("coat", hair="wood", top="#1d2433", legs="#1d2433", skirt="#1d2433", low=.34); figures["coat"]
box((.185, 0, 1.02), (.05, .13, .24), BODY, "white", .01, -.18); ball((.13, 0, 1.33), .17, HEAD, "wood", (.75, .95, 1.15), 7, 5); [limbs((.1, y, 1.5), (.11, y * 1.03, 1.33), .025, HEAD, "wood") for y in (-.262, .262)]
lathe([(.4, 1.63), (.4, 1.665), (.255, 1.68), (.235, 1.9), (.2, 1.92)], HEAD, "#1d2433", n=10, squash=.95); lathe([(.263, 1.68), (.258, 1.73)], HEAD, "grey", n=10, squash=.95); box((.1, .36, .74), (.2, .07, .26), ARM_L, "brick", .02)
person("longskirt", hair="#5b3a29", skirt="ink", low=.2, long=True); lathe([(.302, 1.6), (.298, 1.66)], HEAD, "tint"); box((.03, -.36, .6), (.2, .1, .18), ARM_R, "brick", .04)
person("scarf", "#c68a5e", skirt="tint", low=.13, cap=False); ball((-.035, 0, 1.47), .3, HEAD, "teal", (.95, 1.02, 1.04), 9, 6, ((.11, 0, 1.47), (-1, 0, .12))); lathe([(.27, 1.06), (.24, 1.2), (.15, 1.32)], BODY, "teal"); box((.04, -.38, .58), (.22, .12, .24), ARM_R, "gold", .04)
person("print", "#6b4430", "ink", skirt="red", low=.13); ball((-.03, 0, 1.68), .235, HEAD, "gold", (1, 1, .85), 8, 5); ball((.06, 0, 1.87), .1, HEAD, "gold", n=6, m=4); [lathe([(r + .012, z), (r, z + .07)], BODY, "gold") for r, z in ((.3, .22), (.275, .44))]
# roots: the same five bodies for every country of origin, each in the colours of its flag ("tint", "two", "three"), faces and hair always mixed
person("roots1", legs="blue", shoes="white", sleeves="two", collar="three"); lathe([(.236, .84), (.238, .93)], BODY, "two"); lathe([(.234, .93), (.231, .98)], BODY, "three") # football shirt
person("roots2", style="long", top="tint", skirt="tint", legs="ink", low=.36, collar=None); lathe([(.325, .36), (.322, .43)], BODY, "two"); lathe([(.318, .43), (.31, .49)], BODY, "three"); lathe([(.2, 1.1), (.215, 1.17), (.14, 1.235)], BODY, "two"); box((.2, .09, .98), (.05, .11, .3), BODY, "two", .015, -.1); box((.215, .09, .82), (.045, .115, .07), BODY, "three", .01, -.1) # coat and scarf
person("roots3", style="curls", legs="ink", shoes="two", collar="two"); [box((0, y, .5), (.07, .03, .3), LEG_L if y > 0 else LEG_R, "two", .005) for y in (.2, -.2)]; limbs((.2, 0, .56), (.195, 0, 1.06), .016, BODY, "two"); box((-.25, 0, .88), (.2, .32, .42), BODY, "three", .07); box((-.36, 0, .8), (.07, .22, .18), BODY, "two", .03); [limbs((.17, y, .78), (.06, y * .95, 1.13), .026, BODY, "three") for y in (-.13, .13)] # track jacket and backpack
person("roots4", style="beard", hair="stone", legs="grey", shoes="wood", collar="white"); lathe([(.25, .6), (.256, .68)], BODY, "two"); lathe([(.3, 1.6), (.315, 1.66), (.24, 1.77), (.1, 1.79)], HEAD, "three", -.01); box((.24, 0, 1.63), (.2, .36, .035), HEAD, "three", .012, .15); limbs((.14, -.36, .66), (.2, -.38, .03), .026, ARM_R, "wood"); [ball((.235, 0, z), .018, BODY, "three", n=4, m=3) for z in (.76, .88, 1.0)] # cardigan, flat cap and a cane
person("roots5", style="bun", legs="tint", shoes="white", top="two", collar="tint", sleeves="two", slim=.9); lathe([(.236, .78), (.226, .86)], BODY, "three"); box((.05, .39, .5), (.3, .13, .3), ARM_L, "tint", .025); box((.05, .39, .52), (.31, .135, .09), ARM_L, "three", .01); [limbs((.05 + x, .39, .64), (.05, .35, .74), .012, ARM_L, "ink") for x in (-.09, .09)]; limbs((-.04, .47, .64), (-.06, .5, .84), .035, ARM_L, "leaf"); ball((-.06, .5, .86), .06, ARM_L, "leaf", n=6, m=4) # back from the market
# a few characters of the city
person("police", top="#22376b", legs="#22376b", collar="#8fd0ea"); lathe([(.262, .84), (.243, .92)], BODY, "#8fd0ea"); lathe([(.265, .58), (.262, .64)], BODY, "ink"); ball((.2, .1, 1.02), .045, BODY, "gold", n=5, m=3); lathe([(.29, 1.62), (.285, 1.67), (.35, 1.76), (.3, 1.8)], HEAD, "#22376b"); lathe([(.296, 1.625), (.292, 1.67)], HEAD, "#8fd0ea"); box((.3, 0, 1.63), (.18, .3, .03), HEAD, "ink", .01, .25); ball((.33, 0, 1.73), .045, HEAD, "gold", n=5, m=3); limbs((.02, -.28, .58), (.02, -.28, .36), .03, BODY, "ink")
person("shady", top="#6f5b45", legs="ink", skirt="#6f5b45", low=.28, hang=(.14, .25, .74)); lathe([(.3, 1.14), (.33, 1.34), (.31, 1.35)], BODY, "#5b4a38"); lathe([(.36, 1.6), (.37, 1.63), (.27, 1.66), (.22, 1.82)], HEAD, "#3c3a44"); box((.25, 0, 1.49), (.06, .4, .1), HEAD, "ink", .02); lathe([(.262, .68), (.262, .74)], BODY, "ink"); [box((.285, .1, z), (.03, .07, .07), BODY, "gold", .01) for z in (.42, .55, .88)]
person("kid", style="curls", top="gold", legs="blue", shoes="red"); limbs((.05, .32, .66), (.02, .4, 1.9), .01, SWAY, "ink"); ball((.02, .4, 2.14), .24, SWAY, "red", (1, 1, 1.15), 8, 6)
# without a home: seated on cardboard under a blanket, with a cup and a dog that keeps watch
now = "rough"; figures[now] = []
box((.1, 0, .025), (1.3, .95, .05), BODY, "#c79b62", .01); lathe([(.34, .05), (.33, .3), (.22, .66), (.1, .78)], BODY, "green", -.1); box((.3, 0, .2), (.62, .62, .28), BODY, "brick", .1); [box((x, 0, .345), (.07, .6, .02), BODY, "gold", 0) for x in (.16, .42)]
head("#e8b595", "grey", -.08, 1.02); ball((-.1, 0, 1.1), .3, HEAD, "red", (.98, 1, .9), 8, 5, ((-.1, 0, 1.13), (-.2, 0, 1))); ball((-.1, 0, 1.4), .07, HEAD, "cream", n=5, m=4); ball((.05, 0, .88), .16, HEAD, "grey", (.9, .95, .8), 7, 4); tube([((.72, -.2, .05), .05), ((.72, -.2, .19), .07)], BODY, "white", 6)
ball((.1, .72, .24), .2, BODY, "wood", (1.25, .85, .95), 7, 5); ball((.36, .72, .47), .16, HEAD, "wood", n=7, m=5); ball((.5, .72, .43), .08, HEAD, "cream", (1.2, 1, .8), 6, 4); ball((.59, .72, .46), .03, HEAD, "ink", n=4, m=3); [ball((.3, .72 + y, .6), .07, HEAD, "#5b3a29", (.6, .7, 1.5), 5, 4) for y in (-.11, .11)]; [limbs((.28, .72 + y, .2), (.3, .72 + y, .05), .045, BODY, "cream") for y in (-.08, .08)]; limbs((-.14, .72, .28), (-.3, .72, .46), .035, WAG, "wood")
# on the bicycle
now = "cyclist"; figures[now] = []
for limb, x in ((6, -.55), (7, .55)):
    for i in range(8): a, b = i * math.tau / 8, (i + 1) * math.tau / 8; limbs((x + math.cos(a) * .33, 0, .38 + math.sin(a) * .33), (x + math.cos(b) * .33, 0, .38 + math.sin(b) * .33), .035, limb, "ink")
    for a in (0, math.pi / 3, math.tau / 3): limbs((x - math.cos(a) * .3, 0, .38 - math.sin(a) * .3), (x + math.cos(a) * .3, 0, .38 + math.sin(a) * .3), .012, limb, "stone")
for a, b in (((-.55, 0, .38), (-.18, 0, .86)), ((-.18, 0, .8), (.44, 0, .86)), ((.55, 0, .38), (.42, 0, 1.08)), ((-.14, 0, .76), (.05, 0, .36)), ((.05, 0, .36), (.44, 0, .84))): limbs(a, b, .034, BODY, "red")
limbs((.4, -.27, 1.08), (.4, .27, 1.08), .03, BODY, "ink"); ball((-.2, 0, .92), .12, BODY, "ink", (1.4, 1, .5), 6, 4); ball((.55, 0, .98), .06, BODY, "gold", n=5, m=4)
for limb, y in ((10, .13), (11, -.13)): limbs((-.14, y, .98), (.14, y, .66), .085, limb, "ink"); limbs((.14, y, .66), (.06, y, .36), .075, limb, "ink"); ball((.1, y, .3), .085, limb, "white", (1.4, .9, .7), 5, 4)
tube([((-.2, 0, .9), .2), ((-.13, 0, 1.12), .24), ((.02, 0, 1.42), .19), ((.06, 0, 1.52), .1)], BODY, "tint", 8); [limbs((.03, y * .18, 1.4), (.37, y * .22, 1.12), .07, BODY, "tint") for y in (-1, 1)]
head("#e8b595", "wood", .14, 1.74); ball((.12, 0, 1.79), .31, HEAD, "gold", (1.05, .95, .95), 8, 5, ((.1, 0, 1.87), (-.15, 0, 1)))

deps = bpy.context.evaluated_depsgraph_get(); out = {}
for i, (name, parts) in enumerate(figures.items()):
    tris = []
    for o in parts:
        e = o.evaluated_get(deps); me = e.to_mesh(); me.calc_loop_triangles(); k = o.data.materials[0].name
        for t in me.loop_triangles: tris.append([o["limb"], k] + [round(c, 3) for v in t.vertices for c in me.vertices[v].co])
        e.to_mesh_clear(); o.location = ((i % 8) * 1.8, -(i // 8) * 2.4, 0) # side by side, to look at
    out[name] = tris; print(name, len(tris))
with open(os.path.join(HERE, "people.json"), "w") as f: f.write("{\n" + ",\n".join(f'"{k}": {json.dumps(v, separators=(",", ":"))}' for k, v in out.items()) + "\n}\n")
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, "people.blend"), compress=True)
