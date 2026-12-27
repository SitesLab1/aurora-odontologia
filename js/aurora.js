// Aurora boreal: cortinas de luz desenhadas uma vez na placa de vídeo e copiadas para cada parte escura.
const Aurora = (() => {
  const g = document.createElement('canvas'), gl = g.getContext('webgl', { premultipliedAlpha: true, antialias: false });
  if (!gl) return null;
  const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;uniform vec2 r;uniform float t,forca,base,vento;
  float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float m(vec2 p){return n(p)*.6+n(p*2.1+7.)*.28+n(p*4.3+3.)*.12;}
  void main(){
    vec2 u=gl_FragCoord.xy/r;float x=u.x*r.x/r.y;vec3 c=vec3(0.);
    for(int i=0;i<3;i++){float k=float(i),s=t*(.05+.018*k);
      float dobra=m(vec2(x*.9+k*5.3+s,s*.8+k))-.5,pe=base+k*.09+dobra*.5+.05*sin(x*2.3+s*4.+k*2.);
      float a=u.y-pe,q=x+dobra*.9;
      float raio=.35+.65*pow(m(vec2(q*13.+k*9.,s*3.+vento)),1.6)*1.9;
      float fio=.72+.28*n(vec2(q*52.,s*5.));
      float alto=.2+.34*m(vec2(q*2.2+k*3.,s*1.6));
      float v=smoothstep(-.035,.03,a)*exp(-max(a,0.)/alto*1.7);
      float trecho=smoothstep(.22,.68,m(vec2(x*.75-s*1.4+k*11.,k*4.+s)));
      vec3 cor=mix(vec3(.42,.95,.83),vec3(.16,.62,.78),clamp(a/alto*.9,0.,1.));
      c+=cor*v*raio*fio*trecho*(.95-.2*k);
    }
    c*=forca*smoothstep(1.02,.7,u.y);c+=(h(gl_FragCoord.xy)-.5)/255.;c=1.-exp(-max(c,0.)*1.25);
    gl_FragColor=vec4(c,max(c.r,max(c.g,c.b)));}`;
  const pr = gl.createProgram();
  for (const [tipo, txt] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(tipo); gl.shaderSource(s, txt); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['r', 't', 'forca', 'base', 'vento']) U[k] = gl.getUniformLocation(pr, k);
  return (tela, t, forca, base, vento = 0) => {
    const w = Math.min(960, Math.round(tela.clientWidth * .6)), a = Math.round(w * tela.clientHeight / tela.clientWidth); if (!w || !a || gl.isContextLost()) return;
    if (tela.width !== w || tela.height !== a) { tela.width = w; tela.height = a; }
    if (g.width !== w || g.height !== a) { g.width = w; g.height = a; }
    gl.viewport(0, 0, w, a); gl.uniform2f(U.r, w, a); gl.uniform1f(U.t, t); gl.uniform1f(U.forca, forca); gl.uniform1f(U.base, base); gl.uniform1f(U.vento, vento);
    gl.drawArrays(gl.TRIANGLES, 0, 3); const c = tela.getContext('2d'); c.clearRect(0, 0, w, a); c.drawImage(g, 0, 0);
  };
})();
