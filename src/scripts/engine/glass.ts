import { Color, MeshPhysicalMaterial } from 'three';

// Frosted glass that bends the light behind it. On phones it falls back to a cheaper
// see-through finish, since real refraction costs an extra render pass.

export function glass(rich: boolean, tint = '#dfe6ff'): MeshPhysicalMaterial {
  if (!rich) {
    return new MeshPhysicalMaterial({ color: tint, roughness: 0.25, metalness: 0.1, transparent: true, opacity: 0.32, clearcoat: 1, envMapIntensity: 1.2 });
  }
  return new MeshPhysicalMaterial({
    color: new Color(tint),
    transmission: 1,
    thickness: 0.9,
    roughness: 0.16,
    ior: 1.45,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    attenuationColor: new Color(tint),
    attenuationDistance: 2.4,
    iridescence: 0.25,
    iridescenceIOR: 1.3,
    envMapIntensity: 1.1,
  });
}
