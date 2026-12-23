export const NOTTE = /* glsl */ `
// Hash stabile senza texture.
vec3 n_hash(vec3 p){
    p=fract(p*vec3(0.1031,0.1030,0.0973));
    p+=dot(p,p.yxz+33.33);
    return fract((p.xxy+p.yxx)*p.zyx);
}

// Distanza angolare sulla sfera, indipendente dalla faccia del cubo.
vec3 n_astro(vec3 r,float t,vec2 cell,float face,vec3 u,vec3 v,vec3 w){
    if(min(cell.x,cell.y)<0.0||max(cell.x,cell.y)>=36.0)return vec3(0.0);

    vec3 h=n_hash(vec3(cell,face+17.0));
    vec2 p=(cell+0.12+0.76*h.xy)*(2.0/36.0)-1.0;
    float inv=inversesqrt(1.0+dot(p,p));

    // Compensa la variazione di angolo solido della proiezione.
    if(h.z>0.89*inv*inv*inv)return vec3(0.0);

    vec3 s=(w+p.x*u+p.y*v)*inv;
    vec3 delta=r-s;
    float d2=dot(delta,delta);
    if(d2>0.00000784)return vec3(0.0);

    vec3 k=n_hash(vec3(cell.yx+71.0,face+53.0));
    float m=k.x;
    float radius=0.0011+0.00025*k.y;
    float power=0.25+0.15*k.z;

    if(m>0.77){
        radius=0.00155+0.00035*k.y;
        power=0.47+0.16*k.z;
    }
    if(m>0.956){
        radius=0.00205+0.00035*k.y;
        power=0.75+0.17*k.z;
    }
    if(m>0.992){
        radius=0.00255+0.00025*k.y;
        power=1.08+0.22*k.z;
    }

    float d=sqrt(d2)/radius;
    float core=1.0-smoothstep(0.08,1.0,d);
    float profile=core*(0.63+0.37*core);

    vec3 col=mix(vec3(0.68,0.81,1.0),vec3(0.98,0.98,1.0),
                 smoothstep(0.0,0.57,k.y));
    col=mix(col,vec3(1.0,0.79,0.57),smoothstep(0.62,1.0,k.y));

    float low=1.0-smoothstep(0.0,0.48,s.y);
    float phase=6.2831853*h.x;
    float tw=sin(t*(0.52+0.67*h.y)+phase)
            +0.36*sin(t*(1.17+0.41*k.z)+phase*2.7);
    float scint=1.0+(0.027+0.061*low)*tw;

    return col*(power*profile*scint);
}

// Fascia galattica inclinata con nubi e filamenti di polvere.
vec3 n_galassia(vec3 r){
    vec3 axis=normalize(vec3(0.39,0.44,-0.81));
    float b=dot(r,axis);
    float x=dot(r,normalize(vec3(0.81,0.0,0.39)));
    float y=dot(r,cross(axis,normalize(vec3(0.81,0.0,0.39))));

    float warp=0.025*sin(5.0*x+3.0*y)+0.012*sin(13.0*y-7.0*x);
    float lat=b+warp;
    float broad=1.0-smoothstep(0.0,0.38,abs(lat));
    float inner=1.0-smoothstep(0.0,0.145,abs(lat));
    float cloud=0.50+0.22*sin(8.0*x+5.0*y+3.0*b)
                    +0.16*sin(17.0*y-11.0*x+19.0*b)
                    +0.12*sin(31.0*x+23.0*y-37.0*b);
    float lane=lat+0.018*sin(19.0*x+11.0*y)+0.009*sin(39.0*y);
    float dust=1.0-smoothstep(0.006,0.053,abs(lane));
    float light=(0.017*broad+0.033*inner)
               *(0.48+0.52*cloud)*(1.0-0.58*dust);
    return vec3(0.76,0.84,1.0)*light;
}

vec3 stelle(vec3 r,float t){
    if(r.y<=0.0)return vec3(0.0);

    vec3 a=abs(r);
    vec3 u,v,w;
    float face;
    float major;

    // Coordinate locali della faccia dominante.
    if(a.x>=a.y&&a.x>=a.z){
        major=a.x;
        w=vec3(sign(r.x),0.0,0.0);
        u=vec3(0.0,0.0,1.0);
        v=vec3(0.0,1.0,0.0);
        face=r.x>0.0?0.0:1.0;
    }else if(a.y>=a.z){
        major=a.y;
        w=vec3(0.0,sign(r.y),0.0);
        u=vec3(1.0,0.0,0.0);
        v=vec3(0.0,0.0,1.0);
        face=r.y>0.0?2.0:3.0;
    }else{
        major=a.z;
        w=vec3(0.0,0.0,sign(r.z));
        u=vec3(1.0,0.0,0.0);
        v=vec3(0.0,1.0,0.0);
        face=r.z>0.0?4.0:5.0;
    }

    vec2 grid=(vec2(dot(r,u),dot(r,v))/major+1.0)*18.0;
    vec2 base=floor(grid-0.5);

    vec3 stars=n_astro(r,t,base,face,u,v,w)
              +n_astro(r,t,base+vec2(1.0,0.0),face,u,v,w)
              +n_astro(r,t,base+vec2(0.0,1.0),face,u,v,w)
              +n_astro(r,t,base+vec2(1.0,1.0),face,u,v,w);

    float fade=smoothstep(0.0,0.065,r.y);
    return fade*(stars+n_galassia(r));
}

vec3 bagliore(vec3 r){
    float h=max(r.y,0.0);
    vec3 zenit=vec3(0.010,0.016,0.040);
    vec3 orizzonte=vec3(0.026,0.037,0.072);
    vec3 sky=mix(orizzonte,zenit,smoothstep(0.0,0.85,h));

    // Cupola luminosa occidentale, sodio e LED.
    float west=max(-r.x,0.0);
    float wide=west*west;
    float center=wide*wide*wide;
    float elevation=1.0-smoothstep(0.0,0.35,h);
    float dome=(0.37*wide+0.63*center)*elevation*elevation;
    vec3 city=mix(vec3(1.0,0.73,0.48),vec3(1.0,0.60,0.31),center);

    return sky+city*(0.10*dome);
}
`;
