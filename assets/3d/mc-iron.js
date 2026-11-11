// Shared "forged iron" finish for the Modern Climate emblem -> anvil model.
// No texture files and no UVs needed: the iron is computed in the shader from the model's own
// coordinates (mottled dark iron, fine grain, a few drawn streaks), and the metal reflects a small
// studio environment. uIron 0 = the plain mark, 1 = full iron; the pages fade it in as the anvil forms.
import * as THREE from 'three';

const GLSL = /* glsl */`
varying vec3 vIronPos;
uniform float uIron;
float mcHash(vec3 p){p=fract(p*0.3183099+.1);p*=17.0;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float mcNoise(vec3 x){vec3 i=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);
  return mix(mix(mix(mcHash(i+vec3(0,0,0)),mcHash(i+vec3(1,0,0)),f.x),mix(mcHash(i+vec3(0,1,0)),mcHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(mcHash(i+vec3(0,0,1)),mcHash(i+vec3(1,0,1)),f.x),mix(mcHash(i+vec3(0,1,1)),mcHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float mcFbm(vec3 p){float a=.5,s=0.0;for(int i=0;i<5;i++){s+=a*mcNoise(p);p*=2.03;a*=.5;}return s;}
`;

// Wraps a MeshStandardMaterial with the iron finish (and, for the connector piece, the diagonal reveal
// the site already uses). Returns the material; drive it with setIron(material, t) / setReveal(material, t).
export function ironify(material, { reveal = false } = {}) {
  const m = material;
  m.userData.uIron = { value: 0 };
  if (reveal) m.userData.uReveal = { value: 0 };
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uIron = m.userData.uIron;
    if (reveal) shader.uniforms.uReveal = m.userData.uReveal;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vIronPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvIronPos=position;');
    let fs = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + GLSL + (reveal ? 'uniform float uReveal;\n' : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec3 p = vIronPos;
    float big = mcFbm(p * 0.035);
    float grain = mcNoise(p * 0.9);
    float streak = mcFbm(vec3(p.x * 0.012, p.y * 0.42, p.z * 0.42));
    vec3 iron = vec3(0.15, 0.152, 0.16) * (0.6 + 0.85 * big) + vec3(0.03) * grain;
    iron = mix(iron, iron * 1.55, smoothstep(0.62, 0.8, streak));
    diffuseColor.rgb = mix(diffuseColor.rgb, iron, uIron);
  }`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 0.32 + 0.36 * mcFbm(vIronPos * 0.12) + 0.1 * mcNoise(vIronPos * 0.9), uIron);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
  metalnessFactor = mix(metalnessFactor, 0.9, uIron);`);
    if (reveal) {
      fs = fs.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  { float diagonal = vIronPos.x - vIronPos.y; float inward = 140.0 * uReveal;
    if (!(diagonal <= (-140.0 + inward) || diagonal >= (140.0 - inward))) discard; }`);
    }
    shader.fragmentShader = fs;
  };
  m.customProgramCacheKey = () => 'mc-iron-v1' + (reveal ? '-reveal' : '');
  return m;
}

export const setIron = (m, t) => { if (m.userData.uIron) m.userData.uIron.value = t; m.envMapIntensity = t; };
export const setReveal = (m, t) => { if (m.userData.uReveal) m.userData.uReveal.value = t; };

// A small soft-box studio for the metal to reflect.
export function studioEnvironment(renderer) {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10), new THREE.MeshBasicMaterial({ color: 0x2a2b2e, side: THREE.BackSide }));
  env.add(room);
  const panel = (w, h, x, y, z, ry, rx, c) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
    p.position.set(x, y, z); p.rotation.set(rx, ry, 0); env.add(p);
  };
  panel(6, 2.2, 0, 4.6, 0, 0, Math.PI / 2, 0xffffff);       // top light
  panel(2.4, 5, -4.6, .5, 1, Math.PI / 2, 0, 0xd8dce4);     // left strip
  panel(1.4, 5, 4.6, 0, -1.5, -Math.PI / 2, 0, 0x9aa3b4);   // cool right strip
  panel(8, 1.2, 0, -1.6, -4.8, 0, 0, 0x5c6170);             // low back fill
  panel(5, 3.2, -1, 1.2, 4.8, Math.PI, 0, 0x8d929c);        // soft box behind the viewer: lights the faces you see
  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(env, .04).texture;
  pmrem.dispose();
  return tex;
}
