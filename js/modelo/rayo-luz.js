/*
  El camino de la luz: de los láseres a la pantalla. Se prende con la herramienta "Camino de luz".
*/

import { ESCALA, ESPEJO_Z, LENTE_X, LENTE_Y, TUBO_X, TUBO_Y, vector } from './medidas.js';
import { escena } from './escena.js';

/** Grupo con los rayos de luz. Empieza oculto. */
export const rayoLuz = new THREE.Group();

rayoLuz.visible = false;
escena.add(rayoLuz);

// Dibuja los rayos: azules y rojo hasta la fuente de luz, amarillo en el fósforo y blanco hasta el lente.
{
  const bm = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffc928).convertSRGBToLinear(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    depthTest: false
  });
  const bl = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x2f62ff).convertSRGBToLinear(),
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    depthTest: false
  });
  const rd = bl.clone();
  rd.color.set(0xf0321e).convertSRGBToLinear();
  const seg = (pa, m, r = 0.05) => {
    const path = pa.map(p => p.map(v => v * ESCALA));
    for (let i = 0; i < path.length - 1; i++) {
      const a = vector(...path[i]);
      const b = vector(...path[i + 1]);
      const len = a.distanceTo(b);
      const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 10, 1, true), m);
      me.position.copy(a).add(b).multiplyScalar(0.5);
      me.quaternion.setFromUnitVectors(vector(0, 1, 0), b.clone().sub(a).normalize());
      rayoLuz.add(me);
    }
  };

  // Placas azules 1, 2 y 5 y placa roja 7 hacia la fuente de luz. El fósforo hace el amarillo y por la salida va luz blanca.
  seg(
    [
      [-96, 211, -114],
      [-19, 211, -114],
      [60, 212, -122],
      [150, 196, -134],
      [190, 188, -172]
    ],
    bl,
    0.03
  );
  seg(
    [
      [106, 246, -36],
      [106, 157, -36],
      [106, 157, -104],
      [190, 188, -172]
    ],
    bl,
    0.03
  );
  seg(
    [
      [106, 157, 34],
      [106, 157, -36]
    ],
    bl,
    0.03
  );
  seg(
    [
      [-19, 296, -116],
      [-19, 196, -116],
      [96, 196, -126],
      [TUBO_X, TUBO_Y, -122]
    ],
    rd,
    0.03
  );

  // Barra integradora, lentes 2 y 3 y espejo; luego sube en diagonal por el lente 4 y el filtro notch al prisma, y sale por el lente.
  seg(
    [
      [190, 188, -172],
      [TUBO_X, TUBO_Y, -122],
      [TUBO_X, TUBO_Y, ESPEJO_Z],
      [LENTE_X, TUBO_Y + (TUBO_X - LENTE_X), ESPEJO_Z],
      [LENTE_X, LENTE_Y, ESPEJO_Z - 60],
      [LENTE_X, LENTE_Y, 1400]
    ],
    bm
  );
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 14), bm);
  gl.position.set(1.9, 1.88, -1.72);
  rayoLuz.add(gl);
  const cone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 1.6, 6, 32, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfff2c8,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  cone.rotation.x = Math.PI / 2;
  cone.position.set(LENTE_X * ESCALA, LENTE_Y * ESCALA, 8.5);
  rayoLuz.add(cone);
  rayoLuz.traverse(objeto => (objeto.renderOrder = 50));
}
