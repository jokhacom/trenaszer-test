// Living stickers. One hidden WebGL canvas paints them all and hands each picture to its own 2D canvas.
// A sticker is three layers with depth: a shaped plate, the hero with his white cut line, and light on top.
(() => {
  const FRAMES = 36,
    GRID = 6,
    LOOP = 2;
  // c: enamel of the plate, k: its shape (0 eight-pointed star, 1 scallops, 2 soft square, 3 circle)
  const LOOK = {
    sam: ["#12b5a6", 0],
    jim: ["#ff6f91", 0],
    foto: ["#18afc4", 1],
    jongler: ["#6a35d6", 2],
    nesday: ["#ff7a59", 1],
    onlik: ["#7b4be0", 3],
    kitob: ["#ff5d7e", 1],
    globus: ["#8a4be8", 3],
    hello: ["#1fb7a8", 1],
    yulduz: ["#3a2a9c", 0],
    zor: ["#7a3ff2", 2],
    raketa: ["#3b4fd0", 1],
    gilam: ["#2c2d9e", 0],
  };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const cv = document.createElement("canvas"),
    gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
  const VS = `#version 300 es
in vec2 a;out vec2 p;void main(){p=vec2(a.x,-a.y);gl_Position=vec4(a,0,1);}`;
  const FS = `#version 300 es
precision highp float;in vec2 p;out vec4 o;
uniform sampler2D tex;uniform vec2 cell,tilt;uniform vec3 col;uniform float grid,tier,shape,time,px,wake,cellPx,flat1;
const float PI=3.14159265;
float hash(vec2 v){return fract(sin(dot(v,vec2(127.1,311.7)))*43758.5453);}
// the hero: a frame of the sheet, nothing outside of it
vec4 hero(vec2 q,float lod){vec2 u=q*.5+.5;if(u.x<=.004||u.y<=.004||u.x>=.996||u.y>=.996)return vec4(0);return textureLod(tex,(u+cell)/grid,lod);}
// the cut line: the shape of the hero grown by r, softened a little so that it has no corners
float cut(vec2 q,float r,float lod){float m=hero(q,lod).a;for(int i=0;i<32;i++){float a=float(i)*PI/16.;vec2 d=vec2(cos(a),sin(a));m=max(m,hero(q+d*r,lod).a);if(i%4==0)m=max(m,hero(q+d*r*.5,lod).a);}return m;}
// the shape of the hero, blurred evenly: a ring of soft samples has no steps
float soft(vec2 q,float r,float lod){float m=0.;for(int i=0;i<8;i++){float a=float(i)*PI/4.+.39;m+=hero(q+vec2(cos(a),sin(a))*r,lod).a;}return m/8.;}
float plate(vec2 q){float r=length(q),a=atan(q.y,q.x);
 if(shape<.5)return (r-.665-.115*pow(.5+.5*cos(a*8.),1.35))*.8;
 if(shape<1.5)return r-.715-.032*cos(a*12.);
 if(shape<2.5){vec2 b=pow(abs(q),vec2(4.));return pow(b.x+b.y,.25)-.68;}
 return r-.73;}
vec3 rainbow(float t){return .5+.5*cos(6.28318*(t+vec3(0.,.33,.67)));}
vec3 gold(float t){t=clamp(t,0.,1.);vec3 a=mix(vec3(.66,.33,.03),vec3(.93,.58,.09),smoothstep(0.,.35,t));a=mix(a,vec3(1.,.76,.22),smoothstep(.3,.6,t));a=mix(a,vec3(1.,.93,.60),smoothstep(.58,.82,t));return mix(a,vec3(1.,.995,.93),smoothstep(.82,1.,t));}
// a studio with one large lamp above and a dark floor: what polished metal shows
float room(vec3 n){float y=-n.y*.85-n.x*.42+dot(tilt,vec2(.55,.45));float e=.60+.30*y;e+=.42*smoothstep(.22,.50,y)*smoothstep(1.05,.62,y);e-=.22*smoothstep(-.05,-.28,y)*smoothstep(-.75,-.35,y);e+=.16*smoothstep(-.70,-.95,y);return e;}
// fine lines turned on a lathe: a fan of light that runs round when the sticker is tilted
float fan(float a,float t){return pow(abs(cos(a-t)),7.);}
float spark(vec2 q,float s){q/=s;float g=max(0.,1.-length(q));return clamp(.028/(abs(q.x*q.y)*9.+.012)*g*g*g+ .7*smoothstep(.22,.0,length(q)),0.,1.);}
void over(inout vec4 c,vec3 k,float a){c=vec4(k*a,a)+c*(1.-a);}
void main(){
 float aa=2.2/px;vec4 c=vec4(0);float persp=1.+dot(p,tilt)*.13;vec2 b=p*persp;
 float pearl=smoothstep(1.,2.,tier),au=smoothstep(2.,3.,tier),on=smoothstep(.02,.6,pearl);
 vec2 P=b-vec2(0.,.05)+tilt*.02;P/=max(.001,mix(.3,1.,on));
 float hs=mix(1.05,mix(.84,.93,au),pearl);vec2 q=(b-vec2(0.,mix(0.,-.06,pearl))-tilt*mix(.0,.055,pearl))/hs; q*=vec2(1.);
 float R=mix(.056,.044,pearl)/hs*1.,lb=log2(max(1.,cellPx*2.2/px));lb=max(0.,lb-1.);
 vec4 h=hero(q,lb);float lc=max(lb,log2(max(1.,cellPx*R*.10)));float line=h.a>.995?1.:smoothstep(.5-.09*aa/R*8.*.12-.10,.5+.10,cut(q,R,lc));
 float d=plate(P);
 // shadow on the page
 float lo=log2(cellPx*.045);float sh=mix(hero(q-vec2(0.,.07),lo).a*.55,0.,on);sh=max(sh,on*smoothstep(.13,-.10,plate(P-vec2(0.,.07)))*.55);over(c,vec3(.23,.10,.45),sh*mix(.75,.55,on)*mix(.35,1.,wake)*smoothstep(1.,.84,max(abs(p.x),abs(p.y))));
 if(on>.01&&line<.999){
  float e=.006;vec2 n=vec2(plate(P+vec2(e,0.))-plate(P-vec2(e,0.)),plate(P+vec2(0.,e))-plate(P-vec2(0.,e)));n/=max(length(n),1e-4);
  float ang=atan(P.y,P.x),r=length(P);
  // the side of the plate: it is thick
  for(int i=4;i>0;i--){float sd=plate(P-(vec2(0.,.011)-tilt*.012)*float(i));vec3 sk=mix(mix(vec3(.62,.60,.86),col*.7,.35),vec3(.74,.42,.06),au)*(1.05-.10*float(i));over(c,sk,smoothstep(aa,-aa,sd)*on);}
  float m=smoothstep(aa,-aa,d)*on;
  const float W=.098;float t=clamp(-d/W,0.,1.),rim=smoothstep(W+aa,W-aa,-d);vec3 n3=vec3(n*cos(PI*t)*.94,sin(PI*t));
  float env=room(n3);
  // enamel over a pressed sun
  float wave=ang+.035*sin(r*34.),ln=.5+.5*cos(wave*96.);ln=mix(.5,ln,smoothstep(.10,.32,r)*smoothstep(150.,420.,px));
  float f1=fan(ang,-.95+tilt.x*2.2+tilt.y),f2=fan(ang,.55+tilt.x*2.2+tilt.y);float sheen=f1+.55*f2;
  vec3 film=rainbow(.30*r+.16*ang+dot(tilt,vec2(.9,.7))+.45*f1+.04*time);
  vec3 dk=col*col*.80+col*.16,lt=min(vec3(1.),col*1.12+.10);
  vec3 en=mix(dk,lt,clamp(.42+.62*sheen+.16*(ln-.5)+.18*(.6-r),0.,1.));en+=vec3(1.,.97,.9)*pow(f1,3.)*.20;
  vec3 pe=mix(lt,vec3(1.),.52);pe=mix(pe,film,.40)*(.96+.09*ln);pe=1.-(1.-min(pe,vec3(1.)))*(1.-.30*clamp(sheen+.25,0.,1.));
  // a dark fold where the enamel meets the rim
  float fold=smoothstep(-W-.075,-W,d);en*=1.-.42*fold;pe*=1.-.20*fold;
  vec3 pr=mix(vec3(.70,.68,.90),vec3(1.),smoothstep(.15,.85,env));pr=mix(pr,rainbow(n3.z*.55+ang*.16+dot(tilt,vec2(1.2,.8))),.30)+.18*smoothstep(.75,1.,env);
  vec3 go=mix(en,gold(env),rim);vec3 k=mix(mix(pe,pr,rim),go,au);
  // a thin inner thread
  float th=smoothstep(.006+aa,.006,abs(d+W+.034));k=mix(k,mix(vec3(1.),gold(env*.5+.45),au),th*mix(.55,.85,au));
  // the shadow of the hero
  float s2=soft(q-vec2(.018,.085)-tilt*.05,.055,max(0.,lo-1.));k=mix(k,k*mix(mix(col,vec3(.4,.32,.62),.6)*.9,col*.30,au),s2*.60*(1.-.35*rim));
  over(c,k,m);
 }
 // the white cut line, with its own thin edge of light
 {float under=soft(q-vec2(0.,-.022),.03,max(0.,lo-1.6));vec3 k=mix(vec3(.90,.875,.97),vec3(1.),smoothstep(.0,.30,under));vec3 f=rainbow(dot(q,vec2(.5,.4))+dot(tilt,vec2(1.3,.9)));k*=mix(vec3(1.),mix(vec3(1.),f,.13),pearl*(1.-au));over(c,k,line);}
 // the hero himself: clay with a gloss
 {vec3 k=h.a>.001?h.rgb/h.a:vec3(0);vec2 L=normalize(vec2(-.45,-.9)+tilt*1.6);float l2=max(0.,lo-1.2);float bA=soft(q,.045,l2),bL=soft(q+L*.075,.045,l2),bD=soft(q-L*.10,.06,l2);
  // light from the lamp along the upper edge, a deeper tone below; the clay keeps its own drawing
  float rl=clamp(bA-bL,0.,1.),dk2=clamp(bA-bD,0.,1.);k=mix(k,k*k*1.02,.34*dk2);k=1.-(1.-k)*(1.-vec3(1.,.96,1.)*.30*smoothstep(.05,.8,rl));
  float y=dot(k,vec3(.3,.55,.15));vec3 sleep=mix(vec3(.60,.55,.78),vec3(.965,.95,1.),smoothstep(.0,.85,y+.10+rl*.3-.25*dk2));
  // colour runs out from the middle, with a bright front
  float rw=length(q-vec2(0.,.12)),wk=wake>=1.?1.:wake<=0.?0.:smoothstep(rw-.16,rw+.02,wake*1.7);k=mix(sleep,k,wk);k+=wake>0.&&wake<1.?vec3(1.,.9,.55)*exp(-pow((rw-wake*1.7)/.10,2.)):vec3(0);
  over(c,min(k,vec3(1.)),h.a);}
 // sparks
 for(int i=0;i<6;i++){float fi=float(i);float ph=fract(time/2.+fi*.37);float live=smoothstep(0.,.25,ph)*smoothstep(.75,.3,ph);float a=fi*2.4+floor(mod(time/2.+fi*.37,4.))*1.9;vec2 at=vec2(cos(a),sin(a))*(.66+.10*hash(vec2(fi,floor(time/2.+fi*.37))));float s=spark(b-at-tilt*.09,.20+.08*hash(vec2(fi,3.)))*live*(fi<3.?pearl:au);c=c*(1.-s*.0)+vec4(mix(vec3(1.),vec3(1.,.95,.72),au)*s,s)*(1.-c.a*.0);c.a=min(1.,c.a);c.rgb=min(c.rgb,vec3(c.a));}
 if(flat1>0.)c=mix(c,vec4(1.)*c.a,flat1);
 o=c;}`;
  if (!gl) return;
  let lost = false;
  cv.addEventListener("webglcontextlost", () => (lost = true));
  const sh = (t, s) => {
      const x = gl.createShader(t);
      gl.shaderSource(x, s);
      gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x));
      return x;
    },
    pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr);
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  {
    const a = gl.getAttribLocation(pr, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  }
  const U = Object.fromEntries(
    ["cell", "tilt", "col", "tier", "shape", "time", "px", "wake", "cellPx", "flat1", "grid"].map((n) => [
      n,
      gl.getUniformLocation(pr, n),
    ]),
  );
  const sheets = {},
    max0 = (v) => Math.max(0, v);
  const upload = (src) => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return { t, cell: src.width / GRID };
  };
  const SMALL = 230,
    blank = document.createElement("canvas");
  blank.width = blank.height = 6;
  const films = new Map(),
    filmOf = (px) => {
      let f = films.get(px);
      if (!f) {
        if (films.size > 5) {
          const [k, o] = films.entries().next().value;
          gl.deleteTexture(o.t);
          films.delete(k);
        }
        films.set(px, (f = upload(blank)));
      }
      return f;
    };
  const S = (window.Stiker = {
    base: "/stickers/fr/",
    // Small stickers are played from a sheet of frames, when it is there. Anything larger is drawn live by the studio (loops.js).
    load: (id, big) =>
      big
        ? Studio.need(id)
        : (sheets[id] ??= {
            p: (async () => {
              const i = new Image();
              i.src = S.base + id + ".webp";
              await i.decode();
              return Object.assign(sheets[id], upload(i));
            })(),
          }).p,
    lost: () => lost,
    ready: (id, big) => !lost && (big ? Studio.ok(id) : !!sheets[id]?.t),
    // tier: 0 still porcelain, 1 soft, 2 pearl, 3 gold; anything between is a change from one to the next
    paint(id, size, { tier = 1, tilt = [0, 0], time = 0, wake = tier > 0 ? 1 : 0, flat = 0 } = {}) {
      const ph = wake < 0.5 && tier < 1 ? 0 : (((time / LOOP) % 1) + 1) % 1,
        live = (size > SMALL || !sheets[id]?.t) && Studio.ok(id);
      if (lost || (!live && !sheets[id]?.t)) return null;
      let s = sheets[id];
      if (live) {
        const px = Math.min(1500, Math.ceil((size * 0.96) / 4) * 4),
          key = id + px + ph.toFixed(4);
        const film = filmOf(px);
        s = film;
        if (film.key !== key) {
          gl.bindTexture(gl.TEXTURE_2D, film.t);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, Studio.frame(id, px, ph));
          gl.generateMipmap(gl.TEXTURE_2D);
          film.key = key;
          film.cell = px;
        }
      }
      if (cv.width < size + 2) cv.width = cv.height = size + 2;
      const f = live ? 0 : Math.floor(ph * FRAMES);
      gl.viewport(0, cv.height - size, size, size);
      gl.enable(gl.SCISSOR_TEST);
      gl.scissor(0, max0(cv.height - size - 2), size + 2, size + 2);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindTexture(gl.TEXTURE_2D, s.t);
      gl.uniform2f(U.cell, f % GRID, Math.floor(f / GRID));
      gl.uniform2f(U.tilt, ...tilt);
      gl.uniform3f(U.col, ...rgb(LOOK[id][0]));
      gl.uniform1f(U.tier, Math.max(1, tier));
      gl.uniform1f(U.shape, LOOK[id][1]);
      gl.uniform1f(U.time, time);
      gl.uniform1f(U.px, size);
      gl.uniform1f(U.wake, wake);
      gl.uniform1f(U.cellPx, s.cell);
      gl.uniform1f(U.flat1, flat);
      gl.uniform1f(U.grid, live ? 1 : GRID);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return cv;
    },
    // puts a sticker on a 2D canvas
    put(ctx, id, x, y, size, o) {
      const px = Math.round(size),
        c = S.paint(id, px, o);
      if (c) ctx.drawImage(c, 0, 0, px, px, x, y, size, size);
      return !!c;
    },
  });
})();
