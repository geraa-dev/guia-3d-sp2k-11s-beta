# Guía 3D · Barco SP2K-11S · Beta 0.1

**Verla en línea:** https://geraa-dev.github.io/guia-3d-sp2k-11s-beta/

Proyecto en desarrollo. 20 piezas ya se pueden desarmar y las demás se ven como contorno naranja con la etiqueta "Próximamente".

JavaScript y [three.js](https://threejs.org) r128. Autor: Gerardo Cervantes.

## Cómo abrirla

| Para... | Abre |
|---|---|
| Enseñarla o mandarla | `dist/index.html`, con doble clic |
| Programar | `index.html` con Live Server en VS Code |

## Qué trae abierto

- Cubiertas y tapas (12), filtros (4), lente y módulo controlador láser (3)
- Buscador, vista por dentro, camino de la luz y desarme paso a paso
- Demostración automática, de casi un minuto
- 6 códigos de error de muestra

## Cómo abrir más piezas

Los datos de las piezas que faltan todavía no están en este repositorio: solo vienen su nombre, su modelo y qué la estorba.

1. Escribe los datos de la pieza en `js/datos/piezas/`: pasos, tornillería, herramientas y avisos. `filtros.js` sirve de ejemplo.
2. Agrega su id a `ABIERTAS`, en `js/datos/beta.js`. Si la estorba otra pieza cerrada, la consola (F12) te dice cuál.
3. Los códigos de error van en `js/datos/codigos/`.
4. Sube `VERSION` y actualiza la ventana "Qué sigue" y la etiqueta BETA en `index.html`.
5. Genera otra vez el archivo para mandar:

```
npm install
npm run construir
```

`npm install` solo hace falta la primera vez.

## Archivos de la beta

| Archivo | Qué hace |
|---|---|
| `js/datos/beta.js` | Qué está abierto |
| `js/modelo/contornos.js` | Dibuja en contorno las piezas que faltan |
| `js/interfaz/demostracion.js` | La demostración automática |
| `js/modelo/cuadricula.js` | Cuadrícula del piso, de 100 mm por cuadro |
| `css/beta.css` | Etiqueta, tarjeta de bienvenida y "Próximamente" |
| `css/interfaz-beta.css` | Aspecto provisional: letra del sistema, esquinas rectas y contornos |

## Alcance

Falta validarla en un equipo real antes de usarla para capacitar. Los procedimientos salen del manual de servicio Barco R5913196/11, que tiene derechos reservados. Es una guía de apoyo: no es un documento de Barco ni sustituye al manual.
