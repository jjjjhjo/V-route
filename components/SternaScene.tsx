import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main(){ vUv = position * .5 + .5; gl_Position = vec4(position, 0.0, 1.0); }
`;

// Ray-marched 3D cloud volume. The density field is procedural, so no stock
// background image or remote asset is required and the camera responds live.
const FRAGMENT_SHADER = `
precision highp float;
varying vec2 vUv;
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uScroll;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 p){ float v=0.0; float a=.55; for(int i=0;i<4;i++){v+=a*noise3(p);p*=2.03;a*=.5;} return v; }
float sdBox(vec3 p, vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.0))+min(max(q.x,max(q.y,q.z)),0.0); }
float sdCapsule(vec3 p, vec3 a, vec3 b, float r){ vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0); return length(pa-ba*h)-r; }
float aircraft(vec3 p){
 float body=sdCapsule(p,vec3(-1.12,0.0,0.0),vec3(1.24,0.0,0.0),.075);
 float nose=sdCapsule(p,vec3(1.12,0.0,0.0),vec3(1.43,0.0,0.0),.025);
 float wings=sdBox(p-vec3(-.05,-.005,0.0),vec3(.39,.035,.92));
 float tail=sdBox(p-vec3(-.86,0.0,0.0),vec3(.22,.026,.40));
 float fin=sdBox(p-vec3(-.87,.115,0.0),vec3(.18,.15,.045));
 float engineL=sdCapsule(p,vec3(.05,-.10,-.52),vec3(.43,-.10,-.52),.065);
 float engineR=sdCapsule(p,vec3(.05,-.10,.52),vec3(.43,-.10,.52),.065);
 return min(min(min(body,nose),min(wings,tail)),min(fin,min(engineL,engineR)));
}
void main(){
 vec2 uv=(vUv-.5)*vec2(uResolution.x/uResolution.y,1.0);
 vec3 skyTop=vec3(.018,.055,.088), skyMid=vec3(.105,.22,.28), skyLow=vec3(.43,.52,.53);
 float horizon=smoothstep(-.36,.52,uv.y);
 vec3 col=mix(skyLow,skyMid,horizon); col=mix(col,skyTop,smoothstep(.05,.72,uv.y));
 float sun=exp(-length((uv-vec2(.34,.06))*vec2(1.0,1.6))*3.1);
 col+=vec3(.36,.31,.23)*sun*.42;
 vec3 ro=vec3(uv.x*1.35+uPointer.x*.16, uv.y*.72+.08+uPointer.y*.08, -1.25);
 vec3 rd=normalize(vec3(uv.x*.34+uPointer.x*.035, uv.y*.23-.08, 1.0));
 float trans=1.0; vec3 cloudColor=vec3(0.0); float t=0.0;
 for(int i=0;i<30;i++){
   vec3 p=ro+rd*t;
   p.x+=uTime*.018+uScroll*.12;
   p.z+=uTime*.009;
   float heightMask=smoothstep(-.22,.12,p.y)* (1.0-smoothstep(.55,.95,p.y));
   float shape=fbm(p*vec3(1.25,2.0,.82));
   float detail=fbm(p*vec3(3.7,5.4,2.8)+vec3(2.1,0.0,1.7));
   float density=smoothstep(.48,.73,shape+detail*.19)*heightMask;
   density*=smoothstep(0.0,.48,t)*.9;
   float light=clamp(.55+shape*.5+sun*.28,0.0,1.0);
   vec3 c=mix(vec3(.28,.39,.43),vec3(.91,.92,.85),light);
   float absorb= density*.105;
   cloudColor += trans * absorb * c;
   trans *= 1.0-absorb;
   t += .075;
 }
 col=col*trans+cloudColor;
 // Ray-marched aircraft mesh: fuselage, swept wings, tail and twin engines.
 float planeT=1.35; float planeD=10.0; vec3 planePos=vec3(0.0);
 for(int j=0;j<72;j++){
   vec3 world=ro+rd*planeT;
   vec3 local=world-vec3(.62,.27,2.35);
   float a=-.34+uPointer.x*.10+sin(uTime*.38)*.018;
   mat2 turn=mat2(cos(a),-sin(a),sin(a),cos(a));
   local.xz=turn*local.xz;
   local.yz=mat2(cos(.055),-sin(.055),sin(.055),cos(.055))*local.yz;
   planeD=aircraft(local);
   planePos=local;
   if(planeD<.008 || planeT>4.4) break;
   planeT+=max(.012,planeD*.72);
 }
 if(planeD<.012 && planeT<4.4){
   vec3 n=normalize(vec3(aircraft(planePos+vec3(.002,0,0))-aircraft(planePos-vec3(.002,0,0)),aircraft(planePos+vec3(0,.002,0))-aircraft(planePos-vec3(0,.002,0)),aircraft(planePos+vec3(0,0,.002))-aircraft(planePos-vec3(0,0,.002))));
   vec3 lightDir=normalize(vec3(-.45,.78,-.52));
   float diffuse=.42+.58*max(dot(n,lightDir),0.0);
   float spec=pow(max(dot(reflect(-lightDir,n),normalize(-rd)),0.0),22.0)*.34;
   vec3 metal=mix(vec3(.27,.38,.42),vec3(.91,.94,.88),diffuse)+spec;
   col=mix(col,metal,1.0);
 }
 // Soft low cloud deck beneath the main volumetric bank.
 float deck=fbm(vec3(uv.x*2.8+uTime*.012,uv.y*2.1+1.7,uTime*.006));
 float deckMask=smoothstep(-.48,-.18,uv.y)*(1.0-smoothstep(-.2,.1,uv.y));
 col=mix(col,vec3(.66,.72,.69),smoothstep(.52,.76,deck)*deckMask*.36);
 float vignette=1.0-smoothstep(.48,1.2,length(uv*vec2(.78,1.0)))*.48;
 col*=vignette;
 col += (hash(vec3(vUv*1000.0,uTime))-.5)*.012;
 gl_FragColor=vec4(pow(max(col,0.0),vec3(.94)),1.0);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) || 'Shader compilation failed';
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

export function SternaScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = hostRef.current;
    const gl = canvas?.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!canvas || !host) return;
    if (!gl) { canvas.style.display = 'none'; return; }

    let program: WebGLProgram | null = null;
    let raf = 0;
    let start = performance.now();
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let scroll = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const vertex = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
      const fragment = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      program = gl.createProgram();
      if (!program) throw new Error('Unable to create WebGL program');
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'WebGL link failed');
      gl.useProgram(program);
      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, -1,1, 1,-1, 1,1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, 'position');
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

      const resolution = gl.getUniformLocation(program, 'uResolution');
      const time = gl.getUniformLocation(program, 'uTime');
      const pointer = gl.getUniformLocation(program, 'uPointer');
      const scrollUniform = gl.getUniformLocation(program, 'uScroll');
      const resize = () => {
        const rect = host.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.0);
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w; canvas.height = h;
          gl.viewport(0, 0, w, h);
        }
        gl.uniform2f(resolution, w, h);
      };
      const onPointer = (event: PointerEvent) => {
        const rect = host.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - .5) * 2;
        targetY = ((event.clientY - rect.top) / rect.height - .5) * 2;
      };
      const onScroll = () => {
        const rect = host.getBoundingClientRect();
        scroll = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height * .85)));
        host.style.setProperty('--sterna-scroll', String(scroll));
        host.parentElement?.style.setProperty('--sterna-scroll', String(scroll));
      };
      const observer = new ResizeObserver(resize);
      observer.observe(host);
      resize();
      host.addEventListener('pointermove', onPointer, { passive: true });
      // The landing experience may scroll inside a nested pane; capture scroll
      // events at document level instead of assuming the portal itself scrolls.
      document.addEventListener('scroll', onScroll, { capture: true, passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
      onScroll();

      const render = (now: number) => {
        pointerX += (targetX - pointerX) * .035;
        pointerY += (targetY - pointerY) * .035;
        gl.uniform1f(time, reduced ? 0 : (now - start) * .001);
        gl.uniform2f(pointer, pointerX, pointerY);
        gl.uniform1f(scrollUniform, scroll);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
        if (!reduced) raf = window.requestAnimationFrame(render);
      };
      raf = window.requestAnimationFrame(render);
      return () => {
        window.cancelAnimationFrame(raf);
        observer.disconnect();
        host.removeEventListener('pointermove', onPointer);
        document.removeEventListener('scroll', onScroll, true);
        window.removeEventListener('resize', onScroll);
        if (program) gl.deleteProgram(program);
      };
    } catch {
      // A failed shader must not leave an opaque, unpainted WebGL canvas over
      // the CSS scene. Hide the canvas and retain the guaranteed fallback.
      canvas.style.display = 'none';
      if (program) gl.deleteProgram(program);
      return undefined;
    }
  }, []);

  return <div ref={hostRef} className="sterna-scene" aria-hidden="true"><canvas ref={canvasRef} /><div className="sterna-scene-vignette" /></div>;
}
