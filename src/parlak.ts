// The shine of the car. Its colours are baked like the rest of the house, but paint, glass and
// chrome also mirror the garage, and a mirror moves with the eye. The room is photographed once
// into a cube. Every ray then ends on the wall it really meets, not somewhere far away.
import {
  CubeCamera,
  CustomBlending,
  DoubleSide,
  LinearMipmapLinearFilter,
  Material,
  Mesh,
  Object3D,
  OneFactor,
  OneMinusSrcAlphaFactor,
  SRGBColorSpace,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLCubeRenderTarget,
  WebGLRenderer,
} from 'three'

export const CAR = 'BMW 218i Gran Coupe'
// Metres in the scene. Inner faces of the garage, the three light lines in its ceiling, and the
// ends and the height of these.
export const ROOM = [
    [-11.67, -0.44, -2.5],
    [-5.78, 2.84, 5.13],
  ] as const,
  LINES = [-10.82, -8.22, -6.82] as const,
  RUN = [-2.09, 4.59] as const,
  BEAM = 2.61

const vertexShader = `attribute vec4 color;
varying vec3 vPlace,vNormal;varying vec4 vColour;varying vec2 vCoat;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 vPlace=p.xyz;vNormal=mat3(modelMatrix)*normal;vColour=color;vCoat=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
// The coat holds how much a surface mirrors head-on and how blurred it does. Above 1 the second
// number marks metallic paint. The alpha of a solid colour is the open space around the point.
const fragmentShader = `uniform samplerCube uRoom;uniform vec3 uLow,uHigh,uProbe,uLines;uniform vec2 uRun;uniform float uBeam;
varying vec3 vPlace,vNormal;varying vec4 vColour;varying vec2 vCoat;
// Light lines met by a ray, spread over a wider strip when the surface is rough.
float tubes(vec3 r,float soft){
 if(r.y<.03)return 0.;
 float t=(uBeam-vPlace.y)/r.y;
 vec2 q=vPlace.xz+r.xz*t;
 float b=.012+soft*t;
 vec3 d=abs(q.x-uLines);
 vec3 c=(1.-smoothstep(vec3(.03-b*.5),vec3(.03+b),d))*(.04/(.03+b));
 return (c.x+c.y+c.z)*smoothstep(uRun.x-b,uRun.x+b,q.y)*(1.-smoothstep(uRun.y-b,uRun.y+b,q.y));
}
void main(){
 vec3 look=normalize(vPlace-cameraPosition),n=normalize(vNormal);
 if(dot(n,look)>0.)n=-n;
 float facing=clamp(-dot(n,look),0.,1.),rough=fract(vCoat.y),paint=step(1.,vCoat.y),f0=vCoat.x;
 vec3 r=reflect(look,n);
 vec3 far=max((uLow-vPlace)/r,(uHigh-vPlace)/r);
 vec3 hit=vPlace+r*max(0.,min(far.x,min(far.y,far.z)));
 // Where a curved panel squeezes much of the room into one pixel, a smaller picture stands in.
 vec3 way=normalize(hit-uProbe);
 float squeeze=log2(max(1.,280.*max(length(dFdx(way)),length(dFdy(way)))));
 vec3 room=textureLod(uRoom,way,max(rough*6.5,squeeze)).rgb;
 // The picture has no brighter white than a wall. Against the lamps the eye sees the rest darker
 // and paler, so clear coats and glass get that contrast back.
 float light=dot(room,vec3(.3,.6,.1));
 room=mix(mix(vec3(light),room,.6)*mix(.3,1.15,smoothstep(.05,.75,light)),room,smoothstep(.1,.5,f0));
 float edge=pow(1.-facing,5.),mirror=f0>0.?f0+(max(1.-rough,f0)-f0)*edge:0.;
 vec3 lamp=vec3(1.,.985,.95)*tubes(r,rough*.5+fwidth(r.x)*.7)*9.;
#ifdef PANE
 float a=vColour.a+(1.-vColour.a)*mirror;
 gl_FragColor=vec4(vColour.rgb*vColour.a*(1.-mirror)+(room+lamp)*mirror,a);
#else
 float open=vColour.a;
 vec3 base=vColour.rgb;
 float metal=smoothstep(.1,.5,f0);
 vec3 tint=mix(vec3(1.),base/max(.02,max(base.r,max(base.g,base.b))),metal*(1.-edge));
 // Flakes in the paint: brighter toward the eye, with a wide soft glow under each lamp.
 vec3 glow=base*tubes(r,.34)*5.;
 base=mix(base*(1.-metal*.8),base*mix(.26,.9,facing)+glow*open,paint);
 gl_FragColor=vec4(base+(room+lamp)*tint*mirror*mix(.25,1.,open),1.);
#endif
 #include <colorspace_fragment>
}`

// Gives the car its shine and returns how to take the picture of the room again.
export function polish(renderer: WebGLRenderer, scene: Scene, root: Object3D) {
  // The loader writes names without spaces.
  const car = root.getObjectByName(CAR.replaceAll(' ', '_'))
  if (!car) throw new Error('Beklenen ev modeli doğrulanamadı.')
  const target = new WebGLCubeRenderTarget(512, {
    generateMipmaps: true,
    minFilter: LinearMipmapLinearFilter,
    colorSpace: SRGBColorSpace,
  })
  const [low, high] = ROOM.map((v) => new Vector3(...v)),
    probe = new Vector3((low.x + high.x) / 2, 0.95, (low.z + high.z) / 2),
    eye = new CubeCamera(0.05, 40, target)
  eye.position.copy(probe)
  const uniforms = {
    uRoom: { value: target.texture },
    uLow: { value: low },
    uHigh: { value: high },
    uProbe: { value: probe },
    uLines: { value: new Vector3(...LINES) },
    uRun: { value: new Vector2(...RUN) },
    uBeam: { value: BEAM },
  }
  car.traverse((o) => {
    if (!(o instanceof Mesh)) return
    const pane = (o.material as Material).transparent
    o.material = new ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      side: DoubleSide,
      ...(pane && {
        defines: { PANE: '' },
        transparent: true,
        depthWrite: false,
        blending: CustomBlending,
        blendSrc: OneFactor,
        blendDst: OneMinusSrcAlphaFactor,
      }),
    })
  })
  return () => {
    car.visible = false
    eye.update(renderer, scene)
    car.visible = true
  }
}
