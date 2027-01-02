// Three changes to our copy of MapLibre GL (BSD licence, see site/vendor/maplibre-LICENSE.txt), made again after every update:
// 1. the houses are built once and stay, instead of again at every whole zoom step (that made the walls flicker and the map stutter);
// 2. a wall gets whole windows and whole floors: the print starts at the corner, ends at the corner and never changes size;
// 3. the houses rise out of the ground in the shader, so no data changes while you zoom.
import fs from "node:fs";
const nm = "node_modules/maplibre-gl/dist/", once = (s, a, b, n = 1) => { const k = s.split(a).length - 1; if (k !== n) throw new Error(`${k} times instead of ${n}: ${a.slice(0, 80)}`); return s.split(a).join(b); };
const clean = (s) => s.replace(/\n\/\/# sourceMappingURL.*\s*$/, "\n");
let w = clean(fs.readFileSync(nm + "maplibre-gl-worker.mjs", "utf8"));
w = once(w, "n+u>32768&&(n=0),", "n=((o.x*7+o.y*13)&3)*256,"); w = once(w, "0,1,n),n+=u,", "0,1,n),n+=Math.round(u*.1877/3)*256,"); // 0.1877 m in one unit of a square at zoom 14; a window takes 3 m
fs.writeFileSync("site/vendor/maplibre-gl-worker.mjs", w);
let m = clean(fs.readFileSync(nm + "maplibre-gl.mjs", "utf8"));
m = once(m, "this.sparse=!1,this.reparseOverscaled=!0,", "this.sparse=!1,this.reparseOverscaled=!String(t.tiles).startsWith(`houses:`),");
m = once(m, "this.isTileClipped=!0,this.reparseOverscaled=!0,this._removed=!1", "this.isTileClipped=!0,this.reparseOverscaled=t.maxzoom!==14,this._removed=!1");
m = once(m, "u_vertical_gradient:+n,", "u_vertical_gradient:Math.max(0,Math.min(1,(e.zoom-14.7)/.9)),");
m = once(m, "(1.0-u_vertical_gradient)+(u_vertical_gradient*clamp(", "1.0+(0.0*clamp(", 2);
m = once(m, "base=max(0.0,base)+base_terrain3d_offset;", "float floors=max(1.0,floor((height-base)/3.0+0.5));base*=u_vertical_gradient;height*=u_vertical_gradient;base=max(0.0,base)+base_terrain3d_offset;", 2);
m = once(m, ": vec2(edgedistance,elevation*u_height_factor);v_pos_a=get_pattern_pos(u_pixel_coord_upper,u_pixel_coord_lower,fromScale*display_size_a,tileRatio,pos);v_pos_b=get_pattern_pos(u_pixel_coord_upper,u_pixel_coord_lower,toScale*display_size_b,tileRatio,pos);", ": vec2(0.0);v_pos_a=vec2(edgedistance/1024.0,t > 0.0 ? -floors/4.0 : 0.0);v_pos_b=v_pos_a;");
// far away the windows melt into the colour of the wall: no glitter
m = once(m, "vec4 color1=texture(u_image,pos);vec2 imagecoord_b=mod(v_pos_b,1.0);vec2 pos2=mix(pattern_tl_b/u_texsize,pattern_br_b/u_texsize,imagecoord_b);vec4 color2=texture(u_image,pos2);vec4 mixedColor=mix(color1,color2,u_fade);vec4 lighting", "vec4 mixedColor=texture(u_image,pos);vec2 step_=fwidth(v_pos_a)*(pattern_br_a-pattern_tl_a);float wide=max(step_.x,step_.y);if (wide>1.1) {vec2 dx=dFdx(v_pos_a)*.25,dy=dFdy(v_pos_a)*.25,t0=pattern_tl_a/u_texsize,t1=pattern_br_a/u_texsize;mixedColor=(texture(u_image,mix(t0,t1,mod(v_pos_a+dx+dy,1.0)))+texture(u_image,mix(t0,t1,mod(v_pos_a+dx-dy,1.0)))+texture(u_image,mix(t0,t1,mod(v_pos_a-dx+dy,1.0)))+texture(u_image,mix(t0,t1,mod(v_pos_a-dx-dy,1.0))))*.25;}float far=smoothstep(5.0,13.0,wide);if (far>0.0) {vec2 q=(pattern_br_a-pattern_tl_a)/u_texsize,o=pattern_tl_a/u_texsize;mixedColor=mix(mixedColor,(texture(u_image,o+q*vec2(.02,.03))+texture(u_image,o+q*vec2(.11,.12))+texture(u_image,o+q*vec2(.245,.37))+texture(u_image,o+q*vec2(.36,.4))+texture(u_image,o+q*vec2(.5,.6))+texture(u_image,o+q*vec2(.62,.66))+texture(u_image,o+q*vec2(.77,.9))+texture(u_image,o+q*vec2(.99,.77)))*0.125,far);}vec4 lighting");
fs.writeFileSync("site/vendor/maplibre-gl.mjs", m);
