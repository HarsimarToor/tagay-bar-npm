/* The living drink. One WebGL picture draws the photo and lets the splash around the glass move a little.
   The glass itself stays still. The options show on it too: extra ice frosts the glass, less sweet makes the drink paler. */
class Stage {
  constructor(canvas) {
    this.c = canvas; this.pics = {}; this.pale = 0; this.frost = 0; this.hot = 0; this.glass = [.2, .8]; this.px = 0; this.py = 0; this.has = false;
    const g = this.gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); this.ok = !!g; if (!g) return;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 q;varying vec2 u;void main(){u=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0.,1.);}'));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D G;uniform float t,pale,frost,hot;uniform vec2 m,glass;
      float n(vec2 p){return sin(p.x*1.7+sin(p.y*1.3+t*.7))*.5+sin(p.y*2.3-p.x*.8+t*1.1)*.5;}
      void main(){
        vec2 g=(u-.5)*1.5+.5;                                                     /* the canvas is 1.5 times the photo */
        float splash=max(smoothstep(glass.x*.92,glass.x*1.15,abs(g.x-.5)),smoothstep(glass.y-.06,glass.y+.02,g.y)),live=1.+hot*.9;
        vec2 q=g*vec2(13.,10.)+vec2(0.,t*1.5);vec2 d=vec2(n(q),n(q.yx+3.))*.0028*splash*live;             /* the splash keeps wobbling */
        vec2 k=g-m;d+=k*exp(-dot(k,k)*26.)*-.045*hot;
        vec2 s=g+d;vec4 o=vec4(0.);if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.)o=texture2D(G,s);
        o.rgb=mix(o.rgb,o.rgb*.86+.14*o.a,pale);                                                       /* less syrup, paler drink */
        float ice=frost*(1.-splash)*smoothstep(.12,.0,abs(abs(g.x-.5)-glass.x*.80))*(.75+.25*n(g*vec2(60.,48.)));o.rgb=mix(o.rgb,vec3(.93,.97,1.)*o.a,clamp(ice,0.,1.)*.34);   /* extra ice frosts the glass */
        gl_FragColor=o;}`));
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) { this.ok = false; return; }
    g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const q = g.getAttribLocation(p, 'q'); g.enableVertexAttribArray(q); g.vertexAttribPointer(q, 2, g.FLOAT, false, 0, 0);
    const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t);
    for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
    this.u = {}; for (const n of ['t', 'pale', 'frost', 'hot', 'm', 'glass']) this.u[n] = g.getUniformLocation(p, n);
  }
  pic(id) { return this.pics[id] ||= (() => { const i = new Image(); i.src = `media/hero-${id}.webp`; return { i, ok: i.decode().then(() => true, () => false) }; })(); }
  async show(d) {
    const p = this.pic(d.id); if (!await p.ok) return; const g = this.gl; this.glass = d.glass; g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    /* a page opened by double-click (file://) may not read its own pictures: then the plain photo stays */
    try { g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p.i); this.has = true; } catch { this.ok = this.has = false; }
  }
  draw(time) {
    if (!this.has) return false; const g = this.gl, u = this.u, d = Math.min(devicePixelRatio || 1, 1.6), W = Math.round(this.c.clientWidth * d), H = Math.round(this.c.clientHeight * d); if (this.c.width !== W || this.c.height !== H) { this.c.width = W; this.c.height = H; }
    g.viewport(0, 0, W, H); for (const n of ['pale', 'frost', 'hot']) g.uniform1f(u[n], this[n]); g.uniform1f(u.t, time); g.uniform2f(u.m, this.px, this.py); g.uniform2f(u.glass, ...this.glass); g.drawArrays(g.TRIANGLES, 0, 3); return true;
  }
}
