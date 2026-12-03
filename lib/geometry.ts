import * as THREE from "three";

/**
 * A segmented cloth patch used for the ronin's cloak. The geometry can be
 * deformed in the render loop without rebuilding buffers.
 */
export function createClothGeometry(
  widthTop: number,
  widthBottom: number,
  height: number,
  segmentsX = 8,
  segmentsY = 12,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let y = 0; y <= segmentsY; y += 1) {
    const v = y / segmentsY;
    const width = widthTop + (widthBottom - widthTop) * v;
    for (let x = 0; x <= segmentsX; x += 1) {
      const u = x / segmentsX;
      const px = (u - 0.5) * width;
      const py = -v * height;
      const pz = -Math.sin(u * Math.PI) * 0.12 + v * 0.16;
      positions.push(px, py, pz);
      uvs.push(u, v);
    }
  }

  for (let y = 0; y < segmentsY; y += 1) {
    for (let x = 0; x < segmentsX; x += 1) {
      const a = y * (segmentsX + 1) + x;
      const b = a + 1;
      const c = a + segmentsX + 1;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A sloped stone foundation, wider at the base. */
export function createTrapezoidGeometry(
  bottomWidth: number,
  topWidth: number,
  height: number,
  depth: number,
): THREE.BufferGeometry {
  const bw = bottomWidth / 2;
  const tw = topWidth / 2;
  const bd = depth / 2;
  const td = depth / 2;
  const positions = new Float32Array([
    -bw, 0, bd, bw, 0, bd, tw, height, td, -tw, height, td,
    bw, 0, bd, bw, 0, -bd, tw, height, -td, tw, height, td,
    bw, 0, -bd, -bw, 0, -bd, -tw, height, -td, tw, height, -td,
    -bw, 0, -bd, -bw, 0, bd, -tw, height, td, -tw, height, -td,
    -tw, height, td, tw, height, td, tw, height, -td, -tw, height, -td,
  ]);
  const indices = [
    0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7, 8, 9, 10, 8, 10, 11, 12, 13, 14, 12, 14, 15, 16, 17, 18, 16, 18, 19,
  ];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** Thin volumetric-looking light cone with a soft vertical falloff. */
export function createLightShaftMaterial(color: string, opacity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(color) },
      uOpacity: { value: opacity },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      varying vec3 vPosition;
      void main() {
        vUv = uv;
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying vec2 vUv;
      void main() {
        float edge = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
        float fade = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.55, vUv.y);
        gl_FragColor = vec4(uColor, edge * fade * uOpacity);
      }
    `,
  });
}
