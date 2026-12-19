import * as T from 'three'
// Downsample once for luminous paint, evening light and a restrained halo.
export function finish(renderer){
 const target=new T.WebGLRenderTarget(1,1,{samples:2,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const scene=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const material=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   uniforms:{picture:{value:target.texture},boost:{value:0},t:{value:0}},
   vertexShader:`varying vec2 p;
   void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 p;uniform sampler2D picture;uniform float boost;uniform float t;
   void main(){
     vec2 ray=p-.5;
     vec3 col=texture2D(picture,p).rgb;
     vec3 nearGlow=textureLod(picture,p,2.7).rgb;
     vec3 farGlow=textureLod(picture,p,4.7).rgb;
     col+=max(nearGlow-.26,0.)*.28+max(farGlow-.15,0.)*.31;
     col*=1.08-.51*dot(ray,ray);
     col=pow(max(col,vec3(0.)),vec3(1.038,1.05,1.03));
     col+=vec3(.001,.003,.012);
     if(boost>0.){
       float edge=smoothstep(.15,.43,dot(ray,ray));
       float streak=pow(.5+.5*cos(floor(atan(ray.y,ray.x)*160.)*54.78+floor(t*17.)),10.);
       col+=vec3(.16,.53,.78)*streak*edge*boost;
     }
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (world,view,boost,time)=>{
    target.setSize(renderer.domElement.width,renderer.domElement.height)
    renderer.setRenderTarget(target);renderer.render(world,view);renderer.setRenderTarget(null)
    material.uniforms.boost.value=boost?1:0;material.uniforms.t.value=time
    renderer.render(scene,lens)
 }
}
