export const GLASS_TINTS = { white: [1, 1, 1], red: [1, .28, .3], orange: [1, .55, .18], yellow: [1, .82, .12], green: [.25, .95, .45], teal: [.18, .9, .82], blue: [.3, .55, 1], purple: [.6, .33, 1], pink: [1, .35, .7] };;
export function mountGlassBackground(c, state) {
let disposed = false;
const IMG = '/glass-design/wallpaper.webp';
let gl = null;
try { gl = c.getContext('webgl', { alpha: false, antialias: false }); } catch (e) { gl = null; }
if (!gl) return;
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const FS = [
'precision highp float;',
'varying vec2 v;uniform sampler2D tx;uniform float t;uniform vec2 res;uniform vec2 ir;uniform vec2 mp;uniform float mi;uniform vec3 tint;uniform float amt;',
'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}',
'float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<3;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
'void main(){',
'float ra=res.x/res.y,ri=ir.x/ir.y;',
'vec2 s=ra>ri?vec2(1.,ri/ra):vec2(ra/ri,1.);',
'vec2 uv=(v-.5)*s*.84+.5;uv.y=1.-uv.y-.02;',
'vec2 p=v*vec2(ra,1.)*2.2;',
'float a=t*.2,b=t*.16;',
'vec2 q=vec2(fbm(p+vec2(cos(a),sin(a))),fbm(p+vec2(5.2,1.3)+vec2(sin(b),cos(b))));',
'vec2 r=vec2(fbm(p+2.*q+vec2(1.7,9.2)+.6*vec2(cos(b*1.3),sin(a*1.1))),fbm(p+2.*q+vec2(8.3,2.8)+.6*vec2(sin(a*.8),cos(b*1.2))));',
'vec2 w=(r-.5)*.075+(q-.5)*.03;',
'w+=.004*vec2(sin(p.y*7.+t*.9+r.x*6.),cos(p.x*7.-t*.8+r.y*6.));',
'vec2 d=(v-mp)*vec2(ra,1.);float dd=length(d);vec2 dr=d/(dd+.001);float env=exp(-dd*4.)*mi;',
'w+=dr*(sin(dd*30.-t*4.)*.01+.018*exp(-dd*9.))*env;',
'vec3 c1=texture2D(tx,uv+w).rgb;',
'vec3 c2=texture2D(tx,uv-w*1.5).rgb;',
'vec3 c=1.-(1.-c1)*(1.-c2*.5);',
'c*=vec3(1.02,.98,1.1);',
'float l=dot(c,vec3(.299,.587,.114));',
'c=mix(c,tint*(l*1.9+.02),amt);',
'c+=tint*exp(-dd*6.)*mi*.1;',
'gl_FragColor=vec4(c,1.);}'
].join('\n');
const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); return o; };
const pr = gl.createProgram();
const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
gl.attachShader(pr, vs);
gl.attachShader(pr, fs);
gl.linkProgram(pr);
gl.deleteShader(vs); gl.deleteShader(fs);
if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {gl.deleteProgram(pr);return;}
gl.useProgram(pr);
const buffer=gl.createBuffer();
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
const loc = gl.getAttribLocation(pr, 'p');
gl.enableVertexAttribArray(loc);
gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
const Ut = gl.getUniformLocation(pr, 't'), Ur = gl.getUniformLocation(pr, 'res');
const Umi = gl.getUniformLocation(pr, 'mi'), Ump = gl.getUniformLocation(pr, 'mp'), Utn = gl.getUniformLocation(pr, 'tint'), Uam = gl.getUniformLocation(pr, 'amt');
let texture=null;
const coarse=matchMedia('(pointer: coarse)').matches;
const go = (im) => {
if (disposed || gl.isContextLost()) return;
const tex = gl.createTexture();texture=tex;
gl.bindTexture(gl.TEXTURE_2D, tex);
try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); } catch (e) { return; }
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.uniform1i(gl.getUniformLocation(pr, 'tx'), 0);
gl.uniform2f(gl.getUniformLocation(pr, 'ir'), im.naturalWidth, im.naturalHeight);
let last = 0, tt = 0, W = 0, H = 0, shown = false;
const cur = [.6, .33, 1];
let amc = 0, mi = 0, px = .5, py = .5;
const frame = (now) => {
if(disposed || gl.isContextLost()) return;
state.raf = requestAnimationFrame(frame);
if(document.hidden || state.paused) { last = now; return; }
if(last && now-last< (coarse ? 32 : 15)) return;
const dt = last ? Math.min(now - last, 50) : 0;
last = now;
const on = state.animOn !== false;
if (on) tt += dt / 1000;
const d = Math.min(window.devicePixelRatio || 1, coarse ? .8 : 1.15);
const w = Math.max(2, Math.round(c.clientWidth * d)), h = Math.max(2, Math.round(c.clientHeight * d));
const resized = w !== W || h !== H;
if (!on && shown && !resized && state.intOn === false) return;
if (resized) { c.width = w; c.height = h; W = w; H = h; gl.viewport(0, 0, w, h); gl.uniform2f(Ur, w, h); }
const T = state.thT || cur, A = state.thA || 0;
for (let i = 0; i < 3; i++) cur[i] += (T[i] - cur[i]) * 0.07;
amc += (A - amc) * 0.07;
mi += (((state.intOn !== false && now - (state.mAt || 0) < 2500) ? 1 : 0) - mi) * 0.05;
px += ((state.mx == null ? .5 : state.mx) - px) * 0.2;
py += ((state.my == null ? .5 : state.my) - py) * 0.2;
gl.uniform3f(Utn, cur[0], cur[1], cur[2]);
gl.uniform1f(Uam, amc);
gl.uniform1f(Umi, mi);
gl.uniform2f(Ump, px, py);
gl.uniform1f(Ut, tt);
gl.drawArrays(gl.TRIANGLES, 0, 3);
if (!shown) { shown = true; c.classList.add('rdy'); }
};
state.raf = requestAnimationFrame(frame);
};
const load = (cors) => {
const im = new Image();
if (cors) im.crossOrigin = 'anonymous';
im.onload = () => go(im);
im.onerror = () => { if (cors) load(false); };
im.src = IMG;
};
load(true);
const lost = () => { c.classList.remove('rdy'); };
c.addEventListener('webglcontextlost', lost);
return () => { disposed = true; if(state.raf) cancelAnimationFrame(state.raf); c.removeEventListener('webglcontextlost', lost); c.classList.remove('rdy'); try { if(texture)gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(pr); } catch {} };
}
