/*
  PUNTO DE ENTRADA: index.html carga este archivo y este carga los demás.

  El orden de los import es el orden en que se prepara la guía:
  primero los datos, luego el modelo 3D, los conectores, el motor y la interfaz.
  Al final, arrancar() la pone en marcha.
*/

// 1. Datos: piezas, conectores, cables y códigos de error
import './datos/beta.js';
import './datos/textos.js';
import './datos/piezas/cubiertas.js';
import './datos/piezas/filtros.js';
import './datos/piezas/energia.js';
import './datos/piezas/laser.js';
import './datos/piezas/enfriamiento.js';
import './datos/piezas/optica.js';
import './datos/piezas/electronica.js';
import './datos/piezas/index.js';
import './datos/tarjetas/control.js';
import './datos/tarjetas/servidor.js';
import './datos/tarjetas/energia.js';
import './datos/tarjetas/optica.js';
import './datos/tarjetas/enfriamiento.js';
import './datos/tarjetas/icmpx-por-dentro.js';
import './datos/tarjetas/index.js';
import './datos/recorridos.js';
import './datos/rutas-cables.js';
import './datos/codigos/causas.js';
import './datos/codigos/proyector.js';
import './datos/codigos/icmpx.js';
import './datos/codigos/index.js';

// 2. Ayudas que usan todos
import './utiles/numeros.js';
import './utiles/textos.js';
import './utiles/pantalla.js';

// 3. El modelo 3D
import './modelo/medidas.js';
import './modelo/escena.js';
import './modelo/texturas.js';
import './modelo/materiales.js';
import './modelo/geometria.js';
import './modelo/tornillos.js';
import './modelo/accesorios.js';
import './modelo/tarjetas/tipos-conector.js';
import './modelo/tarjetas/marcos.js';
import './modelo/tarjetas/dibujo.js';
import './modelo/tarjetas/puertos.js';
import './modelo/tarjetas/conectores.js';
import './modelo/tarjetas/componentes.js';
import './modelo/tarjetas/tarjeta.js';
import './modelo/piezas/cubiertas.js';
import './modelo/piezas/filtros.js';
import './modelo/piezas/energia.js';
import './modelo/piezas/laser.js';
import './modelo/piezas/enfriamiento.js';
import './modelo/piezas/optica.js';
import './modelo/piezas/electronica.js';
import './modelo/piezas/index.js';
import './modelo/chasis.js';
import './modelo/armado.js';
import './modelo/rayo-luz.js';

// 4. Conectores y cables
import './conectores/indice.js';
import './conectores/armar-cables.js';
import './modelo/contornos.js';
import './modelo/cuadricula.js';
import './conectores/cables.js';
import './conectores/resaltado.js';
import './conectores/busqueda.js';
import './conectores/fichas.js';

// 5. Códigos de error
import './codigos/indice.js';

// 6. El motor del desarme
import './motor/estado.js';
import './motor/reglas.js';
import './motor/movimientos.js';
import './motor/aspecto.js';
import './motor/bucle.js';

// 7. Lo que ve y toca el usuario
import './interfaz/iconos.js';
import './interfaz/camara.js';
import './interfaz/cubo.js';
import './interfaz/tocar-modelo.js';
import './interfaz/buscador.js';
import './interfaz/lista.js';
import './interfaz/ficha-codigo.js';
import './interfaz/ficha-pieza.js';
import './interfaz/guia.js';
import './interfaz/herramientas.js';
import './interfaz/panel-celular.js';
import './interfaz/teclado.js';
import './interfaz/demostracion.js';

// 8. Arranque
import { arrancar, claudeHot } from './arranque.js';

if (claudeHot && claudeHot.ready) {
  claudeHot.ready(arrancar);
} else {
  arrancar();
}
