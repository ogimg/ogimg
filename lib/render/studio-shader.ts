/** The shape sets a position along a loop of colors. Each surface modifies
 * that position before the shared shader converts from OKLab to sRGB. */
export const studioShader = `
#define STUDIO
uniform vec2 boardSize;
uniform int shape, surface;
uniform float phase, widthFactor, yShift, textureScale, strength;
float sat(float x){return clamp(x,0.,1.);}

float sq(float x){return x*x;}

float gauss(float x){return exp(-sq(x));}

float studioHash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}

float studioNoise(vec2 p){
  vec2 k=floor(p),f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(studioHash(k),studioHash(k+vec2(1,0)),f.x),
             mix(studioHash(k+vec2(0,1)),studioHash(k+vec2(1)),f.x),f.y)*2.-1.;
}

float fractal(vec2 p){
  float f=0.,amp=.57;
  for(int j=0;j<4;j++){
    f+=amp*studioNoise(p);
    p=turn(.89)*p*2.19+13.35;
    amp*=.455;
  }
  return f;
}

float wave(float x){
  return .693+.149*cos(TAU*(x+.077)+phase)+.051*cos(TAU*(2.06*x-.1)+phase*1.63);
}

float pointWeight(vec2 uv,vec2 center){
  vec2 d=(uv-center)*vec2(1.27,1.);
  return 1./sq(.044+dot(d,d));
}

float field(vec2 uv){
  uv.y-=yShift;
  if(shape==0){
    vec2 axis=vec2(sin(.45+phase),cos(.45+phase));
    return .4+(dot(uv-.5,axis)-.18)/(.91*widthFactor);
  }
  if(shape==1){
    vec2 center=vec2(.95+.15*sin(phase),1.03+.1*cos(phase));
    vec2 d=(uv-center)*boardSize/min(boardSize.x,boardSize.y);
    return .86-length(d)/(1.31*widthFactor);
  }
  if(shape==2){
    vec2 p=uv+vec2(.07*sin(5.*uv.y+phase),.105*sin(5.*uv.x+phase));
    float a=pointWeight(p,vec2(.07,.12));
    float b=pointWeight(p,vec2(.61+.15*sin(phase),.17));
    float c=pointWeight(p,vec2(1.04,.43));
    float d=pointWeight(p,vec2(.68,.83));
    float e=pointWeight(p,vec2(.06,1.08));
    float f=pointWeight(p,vec2(.35,.42+.1*cos(phase)));
    return .4+((.0*a+.02*b+.39*c+.78*d+.95*e+.055*f)/(a+b+c+d+e+f)-.4)/widthFactor;
  }
  return .5+(uv.y-wave(uv.x))/(.57*widthFactor);
}

float bayer8(ivec2 p){
  int n=0;
  for(int i=0;i<3;i++){
    int x=(p.x>>i)&1, y=(p.y>>i)&1;
    n=n*4+2*(x^y)+y;
  }
  return (float(n)+.5)/64.;
}

float puff(vec2 p){
  vec2 bend=vec2(fractal(p+3.1),fractal(p+37.8));
  return fractal(p+.72*bend)+.094*fractal(4.7*p+3.5*bend);
}

float fabric(vec2 uv,vec2 p){
  float base=field(uv);
  float flow=fractal(p*.79+vec2(.93,2.24));
  float v=base+.23*flow+.095*studioNoise(p*.84);
  return .55*sin(11.2*v+1.2*studioNoise(p+4.6))+.32*sin(21.3*v+2.*flow)+.13*sin(31.2*v+studioNoise(p*1.4+9.));
}

// Quantize in artboard coordinates, including across export tiles.
vec3 paint(vec2 uv){
  vec2 pixel=uv*boardSize;
  float unit=min(boardSize.x,boardSize.y);
  vec2 p=pixel/unit;
  vec2 q=p*3./textureScale+vec2(phase*.68,5.1);
  float t=field(uv), light=0., fade=1., silver=0.;
  float aa=max(boardSize.x/u_size.x,boardSize.y/u_size.y);
  if(surface==1){
    vec2 at=floor(pixel/(1.25*textureScale));
    float scatter=studioHash(at)+studioHash(at+47.8)-1.;
    t+=scatter*.23*strength;
  }else if(surface==2||surface==3){
    float cell=textureScale*(surface==2?4.5:unit/16.);
    vec2 at=floor(pixel/cell);
    t=sat(field((at+.5)*cell/boardSize));
    // Pixel samples the entire ramp. Only Bayer dither snaps to the palette.
    if(surface==2){
      float value=float(u_count)*t;
      t=(floor(value)+step(bayer8(ivec2(at)),fract(value)))/float(u_count);
    }
  }else if(surface==4){
    float spacing=15.*textureScale;
    vec2 grid=turn(.5235988)*pixel/spacing;
    vec2 center=floor(grid+.5);
    float value=float(u_count)*sat(field((turn(-.5235988)*center*spacing)/boardSize));
    float k=fract(value);
    float radius=k<.785398?sqrt(k/3.141593):.5+.2071*(1.-sqrt((1.-k)/.214602));
    float edge=min(.19,.48*aa/spacing);
    float fill=1.-smoothstep(radius-edge,radius+edge,length(grid-center));
    fill=mix(fill,k,smoothstep(.077,.185,aa/spacing));
    t=(floor(value)+fill)/float(u_count);
  }else if(surface==5){
    float rib=45.*textureScale;
    float along=fract(pixel.x/rib);
    float u=along-.5;
    vec2 delta=vec2((u*1.5+u*u*u*1.8)*rib,.20*unit*u);
    t=field(uv+strength*delta/boardSize);
    float amount=smoothstep(0.,.17,t)*(1.-smoothstep(.82,1.,t));
    light=strength*amount*(.113*gauss((along-.046)/.023)-.125*gauss((along-.93)/.17)+.032*(.55-along));
  }else if(surface==6){
    t+=.055*strength*fractal(q*1.34);
    float pitch=10.*textureScale;
    float line=t*unit*(shape==3?.57:1.)*widthFactor/pitch;
    float radius=.055+.37*pow(max(0.,sin(TAU*.5*sat(t))),.65);
    float edge=min(.45,.48*fwidth(line));
    float ink=1.-smoothstep(radius-edge,radius+edge,abs(fract(line+.5)-.5));
    fade=mix(ink,2.*radius,smoothstep(.24,.84,fwidth(line)));
  }else if(surface==7){
    float n=puff(q);
    float vertical=clamp(.33*n,-.2,.2);
    t=field(uv+vec2(0.,vertical*strength));
    float d=n-puff(q-vec2(0.,.034));
    float density=exp(-sq((t-.5)*2.9));
    light=clamp((2.6*d+.095*n)*strength,-.18,.16)*density;
    t=.5+(t-.5)*.92;
    if(shape==2) t=min(t,.795);
  }else if(surface==8){
    vec2 bend=vec2(studioNoise(q+7.),studioNoise(q+22.));
    float fold=studioNoise(q+1.09*bend)+.32*studioNoise(q*1.76+bend);
    float cycle=fract(4.*t+1.52*strength*fold);
    fade=smoothstep(-.21,.27,t)*(1.-smoothstep(.68,1.2,t));
    float f=sat((cycle-.16)/.7);
    if(f<.45)t=.35*f/.45;
    else if(f<.52)t=.35+(f-.45)*.1/.07;
    else t=.45+.55*(f-.52)/.48;
    light=fade*.18*gauss((f-.485)/.024);
  }else if(surface==9){
    vec2 cloth=q*.54;
    float h=fabric(uv,cloth);
    float hUp=fabric(uv-vec2(0.,.005),cloth-vec2(0.,.0081*boardSize.y/(unit*textureScale)));
    float slope=clamp((h-hUp)*10.,-1.,1.);
    t+=strength*(.078*h+.092*fractal(cloth*.72));
    float shine=pow(max(0.,slope),3.);
    float region=gauss((t-.5)*2.65);
    light=strength*(.24*shine+.16*slope)*region;
    silver=strength*(.025+.079*shine+.02*h)*(1.-region);
  }
  vec3 lab=mix(u_colors[0],loop(sat(t)),fade);
  lab.x=clamp(lab.x+light+silver,0.,1.);
  return lab;
}
`
