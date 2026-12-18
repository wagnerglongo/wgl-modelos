/* Mechas em 3D (WebGL2, sem biblioteca). Cada mecha muda de textura: liso, ondulado, cacheado, crespo ou trança. */
function Cabelo(cv,op){
  op=op||{};
  var gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:!!op.foto});
  if(!gl)return null;
  var E={ // R, ell, voltas, trança, espessura, separação, defasagem
    liso:[.005,.6,.5,0,.021,.03,.4], ondulado:[.034,.5,2.1,0,.021,.03,.12], cacheado:[.064,1,4.1,0,.022,0,.85],
    crespo:[.027,1,15,0,.0098,.052,9], tranca:[.046,1,3.1,1,.032,0,2.094]};
  var ORD=['liso','ondulado','cacheado','crespo','tranca'];
  var VS=`#version 300 es
  precision highp float;
  in vec2 aV; in vec4 aRaiz; in float aK; in vec4 aA; in vec4 aB;
  uniform float uT,uAsp,uZoom,uG; uniform vec2 uCam;
  out vec3 vN,vT,vP; out vec2 vU; out float vSom,vSeed;
  const float PI=6.2831853;
  float comp(){float g=clamp(uG*1.7-fract(aRaiz.w*7.3)*.7,0.,1.);g=1.-pow(1.-g,3.);return max(.03,aRaiz.z*g*(1.+max(0.,uG-1.)*1.7));}
  vec3 eixo(float s){float L=comp();float v=s*s;
    return vec3(aRaiz.x+aB.w*v+sin(uT*.5+aRaiz.w*9.+s*2.2)*.012*v*L, 1.08-min(aRaiz.y,0.)*.5-s*L, aRaiz.y+cos(uT*.4+aRaiz.w*5.+s*2.)*.02*v);}
  vec3 pos(float s){
    float L=comp(),k=aK;vec3 c=eixo(s);
    float sobe=smoothstep(0.,.14,s*L);
    float th=aA.z*PI*s*L+aRaiz.w*40.+k*aB.z*(1.+aRaiz.w*step(5.,aB.z))+step(5.,aB.z)*sin(s*L*5.+k*2.+aRaiz.w*50.)*1.6;
    float irr=1.+.16*sin(s*L*7.+aRaiz.w*30.)+step(5.,aB.z)*.34*sin(s*L*13.+k*4.+aRaiz.w*70.);
    vec3 h=vec3(cos(th)*aA.x*irr+(k-1.)*aB.y*(1.+.25*sin(s*5.+aRaiz.w*12.+k))+step(5.,aB.z)*.026*sin(s*L*6.+k*2.3+aRaiz.w*33.),0.,sin(th)*aA.x*aA.y*irr)*sobe;
    float f=aA.z*PI*s*L+k*PI/3.+aRaiz.w*40.;
    vec3 t=vec3(sin(f)*aA.x,0.,sin(2.*f)*aA.x*.52);
    return c+mix(h,t,aA.w);}
  void main(){
    float s=aV.x,a=aV.y*PI,L=comp(),e=.0016/L;
    vec3 p=pos(s),T=normalize(pos(s+e)-pos(s-e));
    float th=aA.z*PI*s*L+aRaiz.w*40.+aK*aB.z*(1.+aRaiz.w*step(5.,aB.z))+step(5.,aB.z)*sin(s*L*5.+aK*2.+aRaiz.w*50.)*1.6;
    vec3 ref=normalize(mix(vec3(cos(th),0.,sin(th)),vec3(0.,0.,1.),aA.w)+vec3(.0001));
    vec3 N=normalize(ref-T*dot(ref,T)),B=cross(T,N);
    float ponta=1.-smoothstep(1.-.16/L,1.,s);ponta=mix(.10,1.,pow(ponta,.6));
    float r=aB.x*ponta*(1.+.12*sin(s*L*11.+aRaiz.w*20.));
    float ca=cos(a),sa=sin(a);
    p+=N*ca*r*.62+B*sa*r;
    vN=normalize(N*ca/.62+B*sa);vT=T;vU=vec2(s*L,aV.y);vSeed=aRaiz.w+aK*.37;
    vSom=clamp(.5+(p.z-aRaiz.y)/(aA.x*2.+.03),0.,1.)*smoothstep(-.55,.1,aRaiz.y)*.75+.25;
    p.xy=(p.xy-uCam)*uZoom;p.z*=uZoom;
    float d=5.-p.z;vP=p;
    gl_Position=vec4(p.x/uAsp*5.,p.y*5.,(p.z*-.5)*d*.5,d);
  }`;
  var FS=`#version 300 es
  precision highp float;
  in vec3 vN,vT,vP;in vec2 vU;in float vSom,vSeed;out vec4 cor;
  uniform vec3 uBase,uLuz;uniform float uFade;
  float h1(float n){return fract(sin(n*127.1)*43758.5453);}
  float fio(float x,float y){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    float a=h1(i+floor(vSeed*97.)),b=h1(mod(i+1.,46.)+floor(vSeed*97.));return mix(a,b,f)+.18*sin(y*9.+a*30.);}
  void main(){
    float f=fio(vU.y*46.,vU.x),g=fio(vU.y*23.,vU.x*.6+3.);
    vec3 N=normalize(vN),T=normalize(vT),V=vec3(0.,0.,1.);
    vec3 Ts=normalize(T+N*(f-.5)*.34);
    vec3 L1=normalize(vec3(.55,.75,.65)),L2=normalize(vec3(-.9,.15,-.12));
    vec3 H1=normalize(L1+V),H2=normalize(L2+V);
    float d1=sqrt(max(0.,1.-pow(dot(Ts,L1),2.)))*max(0.,dot(N,L1)*.6+.4);
    float s1=pow(sqrt(max(0.,1.-pow(dot(Ts,H1),2.))),70.)*max(0.,dot(N,H1));
    float s2=pow(sqrt(max(0.,1.-pow(dot(normalize(T+N*(g-.35)*.5),H1),2.))),16.)*max(0.,dot(N,H1));
    float rim=pow(1.-max(0.,dot(N,V)),2.4)*max(0.,dot(N,L2)*.7+.35);
    vec3 b=uBase*(.35+1.05*g);
    vec3 c=b*(.16+1.15*d1)+uLuz*(s1*.62*(.4+f)+s2*.17*g)+uLuz*rim*.5*(.35+f);
    c*=vSom*vSom*1.15;
    c*=mix(.55,1.,smoothstep(.0,.35,f));
    c=c*1.15/(1.+c*.35);c=pow(c,vec3(1./2.2));
    cor=vec4(c*uFade,uFade);
  }`;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
  var pr=gl.createProgram();
  try{gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr))}catch(e){if(op.foto)throw e;return null}
  gl.useProgram(pr);
  var U={};['uG','uT','uAsp','uZoom','uCam','uBase','uLuz','uFade'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n)});
  var SEG=op.seg||340,LAD=op.lados||7,v=[],ix=[],i,j;
  for(i=0;i<=SEG;i++)for(j=0;j<=LAD;j++)v.push(i/SEG,j/LAD);
  for(i=0;i<SEG;i++)for(j=0;j<LAD;j++){var q=i*(LAD+1)+j;ix.push(q,q+LAD+1,q+1,q+1,q+LAD+1,q+LAD+2)}
  function attr(nome,n,div){var b=gl.createBuffer(),l=gl.getAttribLocation(pr,nome);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,0,0);gl.vertexAttribDivisor(l,div);return b}
  var bV=attr('aV',2,0);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
  var bR=attr('aRaiz',4,1),bK=attr('aK',1,1),bA=attr('aA',4,1),bB=attr('aB',4,1);
  var bI=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bI);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
  gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.CULL_FACE);
  var M=[],n=0,dA,dB,asp=1,alvo=op.estilo||'todos',cam=(op.cam||[0,0]).slice(),zoom=op.zoom||1,sx=1e9,vx=0;
  function rnd(i){var x=Math.sin(i*91.7+3.1)*43758.5;return x-Math.floor(x)}
  function estiloDe(m){if(alvo!=='todos')return E[alvo];return E[ORD[Math.min(4,Math.max(0,Math.floor(m.u*5)))]]}
  function montar(){
    M=[];var passo=op.passo||.158,meia=asp*1.04/(zoom)+.1,cx=cam[0];
    [[-.34,.5],[0,0]].forEach(function(cam2,c){
      var N=Math.ceil(2*meia/passo);
      for(var i=0;i<=N;i++){var u=(i+cam2[1])/N,x=cx-meia+2*meia*u,r=rnd(i+c*70);
        var m={x:x+(r-.5)*.03,z:cam2[0]+(rnd(i+9+c*31)-.5)*.12,u:Math.min(.999,u),seed:rnd(i*3+c*17+1),s:0,vs:0,at:0};
        m.L=(op.comprimento?op.comprimento(u,r,asp):2.4)*(c?1:.93);
        m.p=estiloDe(m).slice();m.de=m.p.slice();m.t=1;M.push(m)}
    });
    n=M.length*3;var R=new Float32Array(n*4),K=new Float32Array(n);
    M.forEach(function(m,i){for(var k=0;k<3;k++){R.set([m.x,m.z,m.L,m.seed],(i*3+k)*4);K[i*3+k]=k}});
    gl.bindBuffer(gl.ARRAY_BUFFER,bR);gl.bufferData(gl.ARRAY_BUFFER,R,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,bK);gl.bufferData(gl.ARRAY_BUFFER,K,gl.STATIC_DRAW);
    dA=new Float32Array(n*4);dB=new Float32Array(n*4);
  }
  function tamanho(){
    var d=Math.min(op.dpr||window.devicePixelRatio||1,op.maxdpr||1.75),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);
    if(!w||!h)return;var mudou=Math.abs(w/h-asp)>.01||!M.length;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);asp=w/h;if(op.zoomDe){zoom=op.zoomDe(asp);cam[1]=1.05-1/zoom}if(mudou)montar();
  }
  function quadro(t,dt){
    M.forEach(function(m,i){
      if(m.t<1){m.at-=dt;if(m.at<=0){m.t=Math.min(1,m.t+dt/1.5);var a=estiloDe(m),q=m.t<.5?4*m.t*m.t*m.t:1-Math.pow(-2*m.t+2,3)/2;for(var j=0;j<7;j++)m.p[j]=m.de[j]+(a[j]-m.de[j])*q}}
      var dx=m.x-sx,f=Math.exp(-dx*dx*9)*vx*2.2;m.vs+=(f-m.s*26-m.vs*3.2)*dt;m.s+=m.vs*dt;m.s=Math.max(-.45,Math.min(.45,m.s));
      for(var k=0;k<3;k++){var o=(i*3+k)*4;dA[o]=m.p[0];dA[o+1]=m.p[1];dA[o+2]=m.p[2];dA[o+3]=m.p[3];dB[o]=m.p[4];dB[o+1]=m.p[5];dB[o+2]=m.p[6];dB[o+3]=m.s}
    });
    vx*=Math.pow(.02,dt);
    gl.bindBuffer(gl.ARRAY_BUFFER,bA);gl.bufferData(gl.ARRAY_BUFFER,dA,gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,bB);gl.bufferData(gl.ARRAY_BUFFER,dB,gl.DYNAMIC_DRAW);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(U.uT,t);gl.uniform1f(U.uG,api.cresce);gl.uniform1f(U.uAsp,asp);gl.uniform1f(U.uZoom,zoom);gl.uniform2f(U.uCam,cam[0],cam[1]);
    gl.uniform3fv(U.uBase,op.base||[.05,.019,.011]);gl.uniform3fv(U.uLuz,op.luz||[1.0,.57,.22]);gl.uniform1f(U.uFade,1);
    gl.drawElementsInstanced(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0,n);
  }
  var api={cresce:op.cresce==null?1:op.cresce,
    quadro:quadro,tamanho:tamanho,
    estilo:function(e,x,ja){alvo=e;M.forEach(function(m){m.de=m.p.slice();m.t=0;m.at=x==null?0:Math.abs(m.x-x)*.28;if(ja){m.p=estiloDe(m).slice();m.t=1}})},
    balanco:function(v){M.forEach(function(m){m.vs+=v*(m.seed-.5)*2})},
    vento:function(px,v){sx=(px*2-1)*asp/zoom+cam[0];vx=Math.max(-3,Math.min(3,v))},
    parar:function(){var x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}
  };
  tamanho();
  return api;
}
