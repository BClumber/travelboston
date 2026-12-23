'use strict';
/* =====================================================================
   GFX: the photographic layer, shared by every mode (loaded right after core.js, before any material is used).
   1. surfaces: plain colours get fine variation in tone and shine, and printed bricks, boards and paving get relief
   2. film: gentler highlights, so snow and white walls keep their detail
   3. a finishing pass at full quality: soft contact shadows where things meet (ambient occlusion), a little glow round
      bright lights, a slight colour grade. Slow phones drop the pass first (QUAL.L > 0), then the rest steps down as before.
   ===================================================================== */
const GFX={ok:false,calls:0,tris:0,ao:1,bloom:1,sz:''};
{const S=THREE.ShaderChunk,GL2=renderer.capabilities.isWebGL2,put=(k,f)=>{S[k]=f(S[k]);};
  if(GL2&&QUAL.L<3){
    put('common',s=>s+`
#ifdef STANDARD
#ifndef PPL
varying vec3 vGp;
float gfH(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float gfN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gfH(i),gfH(i+vec3(1,0,0)),f.x),mix(gfH(i+vec3(0,1,0)),gfH(i+vec3(1,1,0)),f.x),f.y),mix(mix(gfH(i+vec3(0,0,1)),gfH(i+vec3(1,0,1)),f.x),mix(gfH(i+vec3(0,1,1)),gfH(i+vec3(1,1,1)),f.x),f.y),f.z);}
#endif
#endif
`);
    put('begin_vertex',s=>s+`
#ifdef STANDARD
#ifndef PPL
vGp=transformed*vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));
#ifdef USE_INSTANCING
vGp=vGp*length(instanceMatrix[0].xyz)+instanceMatrix[3].xyz*.37;
#endif
#endif
#endif
`);
    /* gfA: broad patches, gfB: fine grain (fades with distance so it never shimmers) */
    put('color_fragment',s=>s+`
#ifdef STANDARD
#ifndef PPL
float gfD=length(vViewPosition),gfF=1.-smoothstep(4.,22.,gfD),gfRough=smoothstep(.3,.65,roughness)*(1.-metalness);
float gfA=gfN(vGp*.9+7.3),gfB=gfF>.01?gfN(vGp*21.):.5;
#ifdef USE_MAP
diffuseColor.rgb*=1.+gfRough*((gfA-.5)*.09);
#else
diffuseColor.rgb*=1.+gfRough*((gfA-.5)*.13+(gfB-.5)*.1*gfF);
#endif
#endif
#endif
`);
    put('roughnessmap_fragment',s=>s+`
#ifdef STANDARD
#ifndef PPL
roughnessFactor=clamp(roughnessFactor*(1.+(gfA-.5)*.3+(gfB-.5)*.3*gfF),.02,1.);
#endif
#endif
`);
    put('normal_fragment_maps',s=>s+`
#ifdef STANDARD
#ifndef PPL
if(gfRough>.02&&gfF>.01){
#ifdef USE_MAP
float gfHt=dot(texelColor.rgb,vec3(.3,.55,.15))*.012;
#else
float gfHt=gfB*.0022+gfN(vGp*5.)*.004;
#endif
vec3 gx=dFdx(-vViewPosition),gy=dFdy(-vViewPosition),gA=cross(gy,normal),gB=cross(normal,gx);float gd=dot(gx,gA);
vec3 gG=sign(gd)*(dFdx(gfHt)*gA+dFdy(gfHt)*gB);float gl=length(gG)/max(abs(gd),1e-9);gG*=min(1.,.55/max(gl,1e-4));
normal=normalize(max(abs(gd),1e-9)*normal-gG*gfF*gfRough);}
#endif
#endif
`);
  }
  put('tonemapping_pars_fragment',s=>s.replace('color *= toneMappingExposure / 0.6;','color *= toneMappingExposure / 0.66;\n\tfloat gfL = dot( color, vec3( 0.25, 0.6, 0.15 ) );\n\tcolor /= 1.0 + max( 0.0, gfL - 0.85 ) * 0.42;'));

  if(GL2)try{
    const W=1,H=1,T=(o)=>new THREE.WebGLRenderTarget(W,H,Object.assign({minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,depthBuffer:false,stencilBuffer:false},o||{}));
    const A=GFX.A=new THREE.WebGLMultisampleRenderTarget(W,H,{minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,format:THREE.RGBAFormat,stencilBuffer:false});A.samples=PHONE?2:4;A.texture.encoding=THREE.sRGBEncoding;A.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);A.depthTexture.format=THREE.DepthFormat;
    const O=GFX.O=T({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter}),B=GFX.B=T(),B2=GFX.B2=T();
    const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;qs.add(q);
    const VS='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mk=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:'varying vec2 v;\n'+f,depthTest:false,depthWrite:false,toneMapped:false});
    const U={d:{value:A.depthTexture},c:{value:A.texture},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},pj:{value:new THREE.Vector4()},rad:{value:.34}};
    GFX.mAO=mk(U,`uniform highp sampler2D d;uniform vec2 px,nf;uniform vec4 pj;uniform float rad;
float Z(vec2 u){float z=texture2D(d,u).x;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
vec3 P(vec2 u,float z){return vec3((u*2.-1.+pj.zw)*pj.xy*z,-z);}
void main(){vec2 v0=v-px*.5;float z=Z(v0);if(z>50.||z>nf.y*.98){gl_FragColor=vec4(1.,1.,0.,1.);return;}
vec3 p=P(v0,z);vec2 e=px;float zr=Z(v0+vec2(e.x,0.)),zl=Z(v0-vec2(e.x,0.)),zu=Z(v0+vec2(0.,e.y)),zd=Z(v0-vec2(0.,e.y));
vec3 dx=abs(zr-z)<abs(z-zl)?P(v0+vec2(e.x,0.),zr)-p:p-P(v0-vec2(e.x,0.),zl),dy=abs(zu-z)<abs(z-zd)?P(v0+vec2(0.,e.y),zu)-p:p-P(v0-vec2(0.,e.y),zd);
vec3 n=normalize(cross(dx,dy));float r=min(rad*(1.+z*.02),z*.35),a=mod((mod(floor(gl_FragCoord.x),4.)+4.*mod(floor(gl_FragCoord.y),4.))*5.+floor(mod(gl_FragCoord.y,4.)),16.)/16.*6.2832,o=0.;
vec2 sc=clamp(vec2(r)/(pj.xy*z*2.),px*2.,vec2(.16));
for(int i=0;i<10;i++){float f=(float(i)+.5)/10.;float t=a+float(i)*2.39996;vec2 u=v0+vec2(cos(t),sin(t))*sc*sqrt(f);vec3 q=P(u,Z(u))-p;float l=length(q)+1e-4;o+=max(0.,dot(n,q)/l-.13-.005*z)*(1.-smoothstep(r*.4,r*1.6,l));}
float k=clamp(1.-o*.2*1.25,0.,1.);gl_FragColor=vec4(mix(k*sqrt(k),1.,smoothstep(16.,48.,z)),floor(z)/255.,fract(z),1.);}`);
    GFX.mBr=mk({c:U.c,px:U.px},`uniform sampler2D c;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)*px*2.;vec3 k=min(texture2D(c,v+o).rgb,vec3(1.));k*=k;s+=k*smoothstep(.62,1.,max(k.r,max(k.g,k.b)));}gl_FragColor=vec4(s*.25,1.);}`);
    GFX.mBl=mk({c:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D c;uniform vec2 px;void main(){vec3 s=texture2D(c,v).rgb*.196;s+=(texture2D(c,v+px*1.41).rgb+texture2D(c,v-px*1.41).rgb)*.297;s+=(texture2D(c,v+px*3.29).rgb+texture2D(c,v-px*3.29).rgb)*.094;s+=(texture2D(c,v+px*5.2).rgb+texture2D(c,v-px*5.2).rgb)*.011;gl_FragColor=vec4(s,1.);}`);
    GFX.mC=mk({c:U.c,o:{value:O.texture},b:{value:B.texture},px:{value:new THREE.Vector2()},ao:{value:1},bl:{value:1}},`uniform sampler2D c,o,b;uniform vec2 px;uniform float ao,bl;
void main(){vec3 k=texture2D(c,v).rgb;vec3 h=texture2D(o,v).xyz;float z0=h.y*255.+h.z,s=h.x*.01,sw=.01;for(int y=0;y<4;y++)for(int x=0;x<4;x++){vec3 q=texture2D(o,v+(vec2(float(x),float(y))-1.5)*px).xyz;float g=max(0.,1.-abs(q.y*255.+q.z-z0)*(2.2/(.7+z0*.6)));s+=q.x*g;sw+=g;}s/=sw;
float l=dot(k,vec3(.3,.59,.11));/* contact shade: warm dark, and less of it on things that shine by themselves */k*=mix(vec3(1.),mix(vec3(.13,.1,.11),vec3(1.),s),ao*(1.-smoothstep(.86,1.,l)*.6));
k+=texture2D(b,v).rgb*.3*bl;l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,1.05);k=mix(k,k*k*(3.-2.*k),.12);k+=vec3(-.004,.0,.006)*(1.-l)+vec3(.006,.002,-.006)*l;
vec2 w=v-.5;k*=1.-dot(w,w)*.2;k+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(k,1.);}`);
    GFX.sz='';GFX.fit=()=>{const z=renderer.getDrawingBufferSize(new THREE.Vector2()),k=z.x+'_'+z.y;if(k===GFX.sz)return;GFX.sz=k;const w=z.x,h=z.y,f=n=>[Math.max(1,w/n|0),Math.max(1,h/n|0)];A.setSize(w,h);O.setSize(...f(2));B.setSize(...f(6));B2.setSize(...f(6));U.px.value.set(1/w,1/h);GFX.mC.uniforms.px.value.set(2/w,2/h);};
    const raw=renderer.render,vp=new THREE.Vector4();let busy=false;
    const pass=(m,t)=>{q.material=m;renderer.setRenderTarget(t);raw.call(renderer,qs,qc);};
    renderer.render=function(sc,c){
      if(busy||QUAL.L>0||!GFX.on||!c.isPerspectiveCamera||renderer.getRenderTarget()!==null||!renderer.autoClear||renderer.getScissorTest())return raw.call(renderer,sc,c);
      busy=true;try{GFX.fit();const sm=renderer.shadowMap.autoUpdate;renderer.setRenderTarget(A);raw.call(renderer,sc,c);const I=renderer.info.render;GFX.calls=I.calls;GFX.tris=I.triangles;
        const e=c.projectionMatrix.elements;U.nf.value.set(c.near,c.far);U.pj.value.set(1/e[0],1/e[5],e[8],e[9]);renderer.shadowMap.autoUpdate=false;
        pass(GFX.mAO,O);if(GFX.bloom>0){pass(GFX.mBr,B2);const b=GFX.mBl.uniforms;b.c.value=B2.texture;b.px.value.set(6/A.width,0);pass(GFX.mBl,B);b.c.value=B.texture;b.px.value.set(0,6/A.height);pass(GFX.mBl,B2);GFX.mC.uniforms.b.value=B2.texture;}
        GFX.mC.uniforms.ao.value=GFX.ao;GFX.mC.uniforms.bl.value=GFX.bloom;pass(GFX.mC,null);renderer.shadowMap.autoUpdate=sm;}
      catch(x){GFX.on=false;console.warn('gfx',x);renderer.setRenderTarget(null);raw.call(renderer,sc,c);}
      busy=false;};
    GFX.on=GFX.ok=true;}catch(x){console.warn('gfx off',x);}
}
