// Light on the houses and cars of Aktaş köyü. Their colours are baked into the model. What moves with
// the eye is added here: the evening sky in panes and car paint. Rain, moss and rust on walls and
// roofs come from one picture, the alpha of each point says how much of it a surface got.
import { Material, Mesh, MeshBasicMaterial, Object3D, Texture } from 'three'

// The photo on the horizon stands for the snowy Kaçkar range, which one really sees from this hill
// above the back garden. Toward the sea its mountains sink below the horizon. The hills in between
// are part of the model and fade into the same photo.
export const SKY = `uniform sampler2D uSky;
vec3 sky(vec3 d){
 float a=atan(d.x,-d.z),u=1.-abs(fract((a*.63661977+.5)*.5)*2.-1.);
 float sea=smoothstep(.42,.86,-a)*(1.-smoothstep(2.3,2.7,-a));
 float y=.661-d.y*1.47-.135*sea;
 // A leaf hangs into the left edge of the photo. Start right beside it up there.
 float leaf=.027*(1.-smoothstep(.2,.32,y));
 u=leaf+u*(1.-leaf);
 // Below the photo, mirror it instead of smearing its last row of pixels.
 vec3 c=texture2D(uSky,vec2(u,1.-clamp(y>1.?2.-y:y,0.,1.))).rgb;
 c=mix(c,vec3(.49,.68,.93),clamp(-y,0.,1.));
 return mix(c,vec3(.22,.34,.19),clamp((y-1.)*2.,0.,1.));
}`
// Where the low sun stands, in the axes of the scene, as in scripts/koy-sekil.mjs.
const SUN = 'normalize(vec3(-.8,.24,.56))'
const WALLS = ['Köy sıvası', 'Köy tuğlası', 'Köy sacı'],
  MOSSY = ['Köy kiremidi', 'Köy taşı', 'Kuru taş', 'Köy tahtası'],
  // The paint of the cars and all their other parts.
  COATED = ['Köy boyası', 'Köy parçası'],
  GROUND = ['Çayır', 'Beton yol', 'Çakıl', 'Orman tabanı', 'Çay']

type Shader = Parameters<Material['onBeforeCompile']>[0]
// Every point also knows the way from the eye, in metres.
const seen = (shader: Shader, normal = false) => {
  shader.vertexShader = shader.vertexShader
    .replace(
      '#include <common>',
      '#include <common>\nvarying vec3 vRay;' + (normal ? 'varying vec3 vFacing;' : ''),
    )
    .replace(
      '#include <project_vertex>',
      `#include <project_vertex>
vRay=(modelMatrix*vec4(transformed,1.)).xyz-cameraPosition;${
        normal ? '\nvFacing=mat3(modelMatrix)*normal;' : ''
      }`,
    )
}
const weather = (dirt: Texture, moss: boolean) => (shader: Shader) => {
  shader.uniforms.uDirt = { value: dirt }
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\nuniform sampler2D uDirt;')
    .replace(
      '#include <color_fragment>',
      `diffuseColor.rgb*=vColor.rgb;
float wear=1.-vColor.a;
// The picture has the mean 1 and is far larger than the stones and tiles it lies on.
vec3 rain=texture2D(uDirt,vMapUv*vec2(.31,.47)+.21).rgb*vec3(2.19,2.18,2.46);
diffuseColor.rgb*=mix(vec3(1.),min(rain,vec3(1.2)),wear);
${
  moss
    ? `float green=smoothstep(.62,1.1,wear+.75*(1.-rain.g));
diffuseColor.rgb=mix(diffuseColor.rgb,(.35+diffuseColor.g*3.)*vec3(.07,.105,.026),green*.8);`
    : ''
}`,
    )
}
const pane = (sky: Texture) => (shader: Shader) => {
  shader.uniforms.uSky = { value: sky }
  seen(shader)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vRay;\n${SKY}`)
    .replace(
      '#include <color_fragment>',
      `float lamp=vColor.a;
vec3 inside=diffuseColor.rgb*vColor.rgb*mix(vec3(.3,.31,.34),vec3(1.75,1.2,.62),lamp);
vec3 look=normalize(vRay),n=normalize(cross(dFdx(vRay),dFdy(vRay)));
if(dot(n,look)>0.)n=-n;
// No pane is quite flat.
n=normalize(n+.014*vec3(sin(vRay.y*2.3+vRay.z),sin(vRay.x*1.9+vRay.z*2.1),sin(vRay.y*2.9-vRay.x)));
float edge=1.+dot(n,look),mirror=mix(.2,1.,edge*edge*edge)*mix(1.,.4,lamp);
diffuseColor.rgb=mix(inside,pow(sky(reflect(look,n)),vec3(2.2)),mirror);`,
    )
}
const varnish = (sky: Texture) => (shader: Shader) => {
  shader.uniforms.uSky = { value: sky }
  seen(shader, true)
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\nvarying vec3 vRay,vFacing;\n${SKY}`)
    .replace(
      '#include <color_fragment>',
      `diffuseColor.rgb*=vColor.rgb;
vec3 look=normalize(vRay),n=normalize(vFacing);
if(dot(n,look)>0.)n=-n;
// The sky from above, the sun from the west, light from the road from below.
float up=.5+.5*n.y,sun=max(0.,dot(n,${SUN}));
vec3 light=mix(vec3(.3,.32,.27),vec3(.8,.86,.98),up)+vec3(.62,.42,.18)*sun;
vec3 r=reflect(look,n);
// Alpha: 0 is rubber, .5 lacquer, 1 chrome.
float coat=min(1.,vColor.a*2.),metal=max(0.,vColor.a*2.-1.),bare=mix(.05,.72,metal),
 edge=1.+dot(n,look),mirror=(bare+(1.-bare)*pow(edge,5.))*coat;
// The land around the car stands dark below the sky.
vec3 air=pow(sky(r),vec3(2.2))*smoothstep(-.12,.1,r.y)+vec3(.03,.04,.025)*smoothstep(.1,-.12,r.y);
float spark=pow(max(0.,dot(r,${SUN})),180.)*1.6+pow(max(0.,dot(r,${SUN})),14.)*.1;
diffuseColor.rgb=mix(diffuseColor.rgb*light,air*mix(vec3(1.),diffuseColor.rgb,metal),min(1.,mirror))+vec3(1.,.72,.42)*spark*coat;`,
    )
}

// Concrete poured long ago: stains, leaves and earth along its edges, water from the slope on it. The
// alpha of each point is 1 in the middle of the road and 0 at its dirty edge, blue points lie below
// water.
const concrete = (dirt: Texture, litter: Texture, sky: Texture) => (shader: Shader) => {
  Object.assign(shader.uniforms, {
    uDirt: { value: dirt },
    uLitter: { value: litter },
    uSky: { value: sky },
  })
  seen(shader)
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>\nvarying vec3 vRay;uniform sampler2D uDirt,uLitter;\n${SKY}`,
    )
    .replace(
      '#include <map_fragment>',
      `vec2 p=vMapUv;
float way=length(vRay);
// The same picture twice, turned and in another size, so it shows no pattern along the road.
vec3 c=mix(texture2D(map,p).rgb,texture2D(map,mat2(.31,.17,-.17,.31)*p+.37).rgb,.28+.37*smoothstep(8.,60.,way));
// Two spots of the picture of rain and moss, both with the mean 1.
float stain=texture2D(uDirt,p*.13+.29).g*2.18,spot=texture2D(uDirt,p*.57+.53).g*2.18;
// A little blue and as much red as green is the grey of a road in the shade, more blue is water.
float cool=smoothstep(1.03,1.09,vColor.b/vColor.g)*(1.-smoothstep(1.1,1.2,vColor.g/vColor.r));
float worn=1.-vColor.a,wet=clamp((vColor.b/vColor.r-1.)*1.02,0.,1.)*(1.-cool);
c*=mix(1.,clamp(stain,.6,1.2),.38)*mix(1.,clamp(spot,.75,1.1),.2);
float soil=smoothstep(.5,.95,worn+.55*(1.-stain)+.4*(1.-spot))*smoothstep(0.,.12,worn);
c=mix(c,texture2D(uLitter,p*1.7).rgb*vec3(1.25,.98,.8),soil*.82);
// Blue only marks the water, the ground below it keeps the colour of dry concrete.
c*=mix(vColor.rgb,vColor.ggg*vec3(1.12,1.,.82),smoothstep(.72,.92,vColor.b/vColor.r)*(1.-cool));
float damp=smoothstep(.3,.75,wet+.9*(1.-stain)+.5*(1.-spot))*smoothstep(.05,.4,wet);
vec3 look=normalize(vRay),r=reflect(look,normalize(vec3(.07*(spot-1.),1.,.07*(stain-1.))));
float edge=1.-clamp(-look.y,0.,1.);
vec3 air=pow(sky(vec3(r.x,abs(r.y),r.z)),vec3(2.2));
c=mix(c,c*.38+mix(air,vec3(dot(air,vec3(.3333))),.6)*(.05+.7*pow(edge,4.)),damp);
diffuseColor.rgb*=c;`,
    )
    .replace('#include <color_fragment>', '')
}

// Gravel on the way to our house. The alpha of its points says how far the edge is: 0 right there,
// .4 in the wheel tracks, .9 between them, 1 on all other tracks of the village.
const gravel = (dirt: Texture, litter: Texture, sky: Texture) => (shader: Shader) => {
  Object.assign(shader.uniforms, {
    uDirt: { value: dirt },
    uLitter: { value: litter },
    uSky: { value: sky },
  })
  seen(shader)
  shader.fragmentShader = shader.fragmentShader
    .replace(
      '#include <common>',
      `#include <common>\nvarying vec3 vRay;uniform sampler2D uDirt,uLitter;\n${SKY}`,
    )
    .replace(
      '#include <map_fragment>',
      `vec2 p=vMapUv;
vec3 c=texture2D(map,p).rgb;
if(vColor.a>.985)c*=vColor.rgb;
else{
 float way=length(vRay),lat=vColor.a;
 // Small grey stones, the same picture twice and turned, so it does not repeat.
 c=mix(texture2D(map,p*2.3).rgb,texture2D(map,mat2(1.07,.6,-.6,1.07)*p+.37).rgb,.34+.3*smoothstep(8.,60.,way));
 c=mix(c,vec3(dot(c,vec3(.36,.42,.22))),.7)*vec3(.84,.89,.96);
 float stain=texture2D(uDirt,p*.09+.29).g*2.18,spot=texture2D(uDirt,p*.37+.53).g*2.18,
  fine=texture2D(uDirt,p*1.3+.11).g*2.18;
 c*=mix(1.,clamp(stain,.55,1.2),.5);
 // Wheels press the stones into brown earth, grass and leaves stay between them and at the rim.
 float mid=smoothstep(.56,.78,lat+.16*(1.-fine)+.14*(1.-stain))*(1.-smoothstep(.93,.965,lat)),
  rut=exp(-pow((lat-.4+.1*(spot-1.))/.13,2.)),
  rim=1.-smoothstep(.0,.17,lat+.16*(fine-1.)+.12*(spot-1.));
 c=mix(c,c*vec3(.84,.74,.64),.8*rut);
 vec3 leaves=texture2D(uLitter,p*1.9).rgb;
 c=mix(c,leaves*mix(vec3(1.42,1.22,1.25),vec3(1.1,1.4,.9),smoothstep(.85,1.15,stain)),
  .72*mid*smoothstep(.72,1.05,spot*.6+fine*.42));
 c=mix(c,leaves*vec3(1.6,1.24,1.22),.88*rim);
 float mark=smoothstep(1.2,1.7,vColor.b/vColor.r);
 c*=mix(vColor.rgb,vColor.ggg,mark);
 // Water in the tracks: brown from the earth, and the sky in it.
 float damp=smoothstep(.56,.74,mark+.3*(1.-stain)+.3*(1.-spot))*smoothstep(.3,.5,mark);
 vec3 look=normalize(vRay),r=reflect(look,normalize(vec3(.05*(spot-1.),1.,.05*(stain-1.))));
 float edge=1.-clamp(-look.y,0.,1.);
 vec3 air=pow(sky(vec3(r.x,abs(r.y),r.z)),vec3(2.2));
 c=mix(c,c*vec3(.62,.5,.36)+mix(air,vec3(dot(air,vec3(.3333))),.6)*(.12+.78*pow(edge,3.)),damp);
}
diffuseColor.rgb*=c;`,
    )
    .replace('#include <color_fragment>', '')
}

// Gives the materials of the village their light. `sharp` keeps roads and walls clear at an angle.
export function gleam(root: Object3D, sky: Texture, sharp: number) {
  const all = new Set<MeshBasicMaterial>()
  root.traverse((o) => {
    if (o instanceof Mesh) all.add(o.material as MeshBasicMaterial)
  })
  const picture = (of: string) => [...all].find(({ name }) => name === of)?.map,
    [dirt, litter] = [picture('Kir'), picture('Orman tabanı')]
  if (!dirt || !litter) throw new Error('Beklenen ev modeli doğrulanamadı.')
  for (const material of all) {
    const { name, map } = material
    if (map && [...WALLS, ...MOSSY, ...GROUND].includes(name)) map.anisotropy = sharp
    if (WALLS.includes(name)) material.onBeforeCompile = weather(dirt, false)
    if (MOSSY.includes(name)) material.onBeforeCompile = weather(dirt, true)
    if (name === 'Beton yol') material.onBeforeCompile = concrete(dirt, litter, sky)
    if (name === 'Çakıl') material.onBeforeCompile = gravel(dirt, litter, sky)
    if (name === 'Köy camı') material.onBeforeCompile = pane(sky)
    if (COATED.includes(name)) material.onBeforeCompile = varnish(sky)
    // The programs differ only in what these functions remember, three.js cannot see that.
    if (/^(Köy|Kuru|Beton|Çakıl)/.test(name)) material.customProgramCacheKey = () => 'köy ' + name
  }
}
