/*
  Prepara el mundo 3D: el lienzo, la cámara, las luces y el piso.
*/

/** El recuadro de la página donde va el 3D. */
export const escenario = document.getElementById('stage');

// Sin three.js no hay nada que mostrar.
if (!window.THREE) {
  document.getElementById('loading').textContent = 'No se pudo cargar la librería 3D. Revisa la conexión y recarga.';
  throw new Error('No se encontró three.js');
}

/** El que dibuja: convierte la escena en imagen. */
export const renderizador = new THREE.WebGLRenderer({ antialias: true, alpha: true });

// Calidad del dibujo: pixeles, colores y sombras.
renderizador.setPixelRatio(Math.min(devicePixelRatio, 2));

renderizador.outputEncoding = THREE.sRGBEncoding;
renderizador.toneMapping = THREE.ACESFilmicToneMapping;
renderizador.toneMappingExposure = 1.05;

renderizador.shadowMap.enabled = true;
renderizador.shadowMap.type = THREE.PCFSoftShadowMap;

escenario.prepend(renderizador.domElement);

/** La escena: todo lo que se ve cuelga de aquí. */
export const escena = new THREE.Scene();

/** La cámara. */
export const camara = new THREE.PerspectiveCamera(38, 1, 0.1, 300);

camara.position.set(-10, 7.6, 12.4);

/** Girar, acercar y mover con el mouse o el dedo. */
export const controles = new THREE.OrbitControls(camara, renderizador.domElement);

// Límites y suavidad del movimiento.
controles.target.set(0, 1.9, 0);
controles.enableDamping = true;
controles.dampingFactor = 0.08;
controles.maxDistance = 70;
controles.minDistance = 1.5;

/** Un cuarto imaginario con tres lámparas: es lo que se refleja en los metales. */
function crearCuarto() {
  const cuarto = new THREE.Scene();
  cuarto.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(50, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: `
          varying vec3 p;
          void main() {
            p = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
          }`,
        // Oscuro abajo y claro arriba
        fragmentShader: `
          varying vec3 p;
          void main() {
            float t = p.y * .5 + .5;
            vec3 c = mix(vec3(.06, .07, .08), vec3(.8, .82, .86), smoothstep(.25, .95, t));
            gl_FragColor = vec4(c, 1.);
          }`
      })
    )
  );
  const luz = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lamparas = [
    // x, y, z, ancho, alto, largo
    [12, 22, 6, 14, 1, 6],
    [-16, 12, -4, 1, 8, 10],
    [6, 8, -18, 10, 6, 1]
  ];
  for (const [x, y, z, ancho, alto, largo] of lamparas) {
    const lampara = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, largo), luz);
    lampara.position.set(x, y, z);
    cuarto.add(lampara);
  }
  return cuarto;
}

/** ¿El reflejo sirve? Dibuja una placa blanca de 4 × 4 pixeles y revisa que no salga negra. */
function reflejoSirve(reflejo) {
  const prueba = new THREE.Scene();
  prueba.environment = reflejo;
  prueba.add(
    new THREE.Mesh(
      new THREE.PlaneGeometry(4, 4),
      new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 1 })
    )
  );
  const camaraPrueba = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
  camaraPrueba.position.z = 5;

  const foto = new THREE.WebGLRenderTarget(4, 4);
  const pixeles = new Uint8Array(64);
  renderizador.setRenderTarget(foto);
  renderizador.render(prueba, camaraPrueba);
  renderizador.readRenderTargetPixels(foto, 0, 0, 4, 4, pixeles);
  renderizador.setRenderTarget(null);
  foto.dispose();
  return pixeles[0] + pixeles[1] + pixeles[2] > 30;
}

// Algunas tarjetas de video regresan un reflejo dañado y todo sale negro. En ese caso se queda sin reflejos.
try {
  const reflejo = new THREE.PMREMGenerator(renderizador).fromScene(crearCuarto(), 0.03).texture;
  if (reflejoSirve(reflejo)) {
    escena.environment = reflejo;
  }
} catch {
  escena.environment = null;
}

// Luz general.
escena.add(new THREE.HemisphereLight(0xffffff, 0x40444a, escena.environment ? 0.12 : 0.45));

/** Luz principal: la que hace sombras. */
const luzPrincipal = new THREE.DirectionalLight(0xffffff, escena.environment ? 1.3 : 1.6);

luzPrincipal.position.set(9, 18, 12);
luzPrincipal.castShadow = true;
luzPrincipal.shadow.mapSize.set(2048, 2048);

Object.assign(luzPrincipal.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 60 });
luzPrincipal.shadow.bias = -0.0005;
escena.add(luzPrincipal);

/** Luz suave del lado contrario, para que no quede todo negro. */
const luzRelleno = new THREE.DirectionalLight(0xdfe8ff, 0.5);

luzRelleno.position.set(-12, 8, -10);
escena.add(luzRelleno);

/** Piso invisible que solo recibe la sombra. */
const piso = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.22 }));

piso.rotation.x = -Math.PI / 2;
piso.receiveShadow = true;
escena.add(piso);
