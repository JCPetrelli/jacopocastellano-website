// Wet heart tissue for the Cardio style: Three.js physical materials patched with procedural detail.
// No textures: the model has no UVs, so mottling and the fine bumpy surface come from 3D noise in model space.
// Vertex colour (from model/build_heart.py): R = great vessel, G = ventricle, B = atrium.
// The beat is a vertex deformation shared by both meshes (see heart3d.js), so the coronaries ride the muscle.

const NOISE = /* glsl */`
varying vec3 vObj;
float h31(vec3 p3){ p3 = fract(p3*0.1031); p3 += dot(p3, p3.zyx + 31.32); return fract((p3.x + p3.y)*p3.z); }
float vnoise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm2(vec3 p){ return vnoise(p)*0.65 + vnoise(p*2.1 + 3.7)*0.35; }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++){ s += a*vnoise(p); p *= 2.03; a *= 0.5; } return s; }
`;

// The beat: ventricles shorten toward the apex, narrow and wring; atria squeeze; arteries swell.
export const DEFORM = /* glsl */`
uniform float uV, uA, uE;
uniform vec3 uBase, uAxis; uniform float uLen;
vec3 rotAxis(vec3 v, vec3 k, float t){ return v*cos(t) + cross(k, v)*sin(t) + k*dot(k, v)*(1.0 - cos(t)); }
vec3 beat(vec3 p, vec3 tissue){
  vec3 q = p - uBase;
  float s = dot(q, uAxis) / uLen;                 // 0 at the valve plane, 1 at the apex
  float ven = tissue.g * smoothstep(-0.05, 0.12, s);
  vec3 along = uAxis * dot(q, uAxis);
  vec3 radial = q - along;
  // ventricles: radial squeeze, twist (base and apex turn opposite ways), base descends toward the apex
  vec3 vq = rotAxis(radial * (1.0 - 0.11*uV*smoothstep(0.0, 0.5, s)), uAxis, 0.22*uV*(s - 0.35)) + along;
  vq += uAxis * uLen * 0.10 * uV * (1.0 - clamp(s, 0.0, 1.0));
  // atria: squeeze toward the valve plane, and are pulled down with it in systole
  vec3 aq = q * (1.0 - 0.09*uA) + uAxis * uLen * 0.10 * uV * smoothstep(-0.6, 0.0, s);
  vec3 r = mix(aq, vq, ven);
  // above the valve plane everything (vessels and the tops of the atria alike) eases to still with height,
  // so surfaces that touch across a fold always move together
  return uBase + mix(r, q, 1.0 - smoothstep(-0.32, 0.02, s));
}
`;

function patch(material, { coronary, uniforms }) {
  material.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vObj;\nvarying vec3 vTissue;\nvarying float vAO;\n${DEFORM}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 tis = ${coronary ? 'vec3(0.0, color.g, color.b)' : 'color.rgb'};
        vObj = position - uBase; vTissue = tis;
        #ifdef USE_COLOR_ALPHA
        vAO = color.a;
        #else
        vAO = 1.0;
        #endif
        transformed = beat(position, tis);`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}\nvarying vec3 vTissue;\nvarying float vAO;\nuniform float uV;`)
      .replace('#include <color_fragment>', coronary ? `#include <color_fragment>
        float m = fbm2(vObj*300.0);
        diffuseColor.rgb = mix(vec3(0.14,0.01,0.015), vec3(0.24,0.02,0.025), m);` : `
        float big = fbm(vObj*90.0), mid = fbm2(vObj*300.0);
        vec3 myo = mix(vec3(0.22,0.035,0.035), vec3(0.42,0.085,0.075), big*0.8 + mid*0.3);
        myo = mix(myo, vec3(0.55,0.26,0.22), smoothstep(0.6, 0.85, big) * 0.3);       // paler fatty patches
        myo *= 1.0 + 0.10*uV;                                                           // flush in systole
        vec3 ves = mix(vec3(0.62,0.33,0.31), vec3(0.78,0.50,0.47), big);
        diffuseColor.rgb = mix(myo, ves, smoothstep(0.25, 0.75, vTissue.r));`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        {   // baked occlusion: grooves and the skin around each coronary darken
          float ao = clamp(vAO, 0.0, 1.0);
          reflectedLight.indirectDiffuse *= ao;
          reflectedLight.indirectSpecular *= ao * ao;
          reflectedLight.directDiffuse *= mix(0.45, 1.0, ao);
          reflectedLight.directSpecular *= mix(0.25, 1.0, ao);
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          float h = fbm2(vObj*110.0)*0.75 + fbm2(vObj*330.0)*0.25;
          vec2 dH = vec2(dFdx(h), dFdy(h)) * ${coronary ? '0.0' : '0.00035'};   // bump height in metres
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1) * faceDirection;
          normal = normalize(abs(det)*normal - sign(det)*(dH.x*r1 + dH.y*r2));
        }`);
  };
  material.customProgramCacheKey = () => (coronary ? 'heart-cor' : 'heart-myo');
}

export function heartMaterials(THREE, uniforms) {
  const tissue = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.18,
    sheen: 0.5, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff6a5a),
  });
  const coronary = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.32,
  });
  patch(tissue, { coronary: false, uniforms });
  patch(coronary, { coronary: true, uniforms });
  return { tissue, coronary };
}
