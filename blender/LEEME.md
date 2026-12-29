# Fuentes 3D

Todas las imágenes del sitio salen de estos scripts: geometría procedural en Python para Blender 5 (`bpy`), render en Cycles con OIDN y tono AgX. Las texturas de piedra, tierra, madera y muro son escaneos de Poly Haven; no hay fotos de producto ni imágenes de IA.

```bash
pip install bpy==5.3.1 opencv-python-headless pillow numpy
./trae_texturas.sh                     # mapas escaneados de Poly Haven (CC0) a foto/
python3 s6.py v 1 36 out/F6_v.png      # toma 6, vertical, escala 1, 36 muestras
BLEND=botella.blend python3 s6.py h 1 36 x   # guarda la escena editable en lugar de hacer el render
./todo.sh                              # todas las imágenes de renders.txt, y las empaca en public/
```

| Script | Qué hace |
|---|---|
| `s1.py` … `s6.py` | Las seis tomas: maguey, horno, molienda, fermentación, destilación y botella. `v` = 900×1600 y `h` = 1728×1080 a escala 1; se publican a 1.33 |
| `s3loop.py`, `s3via.py`, `giro.py` | Vuelta completa de la tahona, ruta de su etiqueta y video con máscara de movimiento |
| `une_coa.py` | La hoja de la coa se renderiza aparte, a más muestras y sin barrido (`SOLO=1 SAL=out/jima2 python3 s1jima.py .9 8`), y aquí se pega en cada cuadro: así se ve de metal al pausar |
| `une_izq.py` | A la izquierda también caen pencas: esa franja se renderiza aparte (`CAJA=.10,.235,.46,.875 SAL=out/jizq python3 s1jima.py .9 8 20 161`) y aquí se une a cada cuadro, para que no se vea dónde empieza el video |
| `s1jima.py`, `s4.py video`, `s6llena.py`, `cuadros.py` | La jima, la fermentación y el llenado a 24 por segundo, y su video con máscara: solo se pega lo que se mueve, el resto es la toma fija. En el llenado se renderiza uno de cada cuatro cuadros mientras sube el mezcal y `entrecuadros.py` completa los demás; donde el embudo sale y el corcho entra, todos son render. La jima y la fermentación usan un mismo video en vertical y horizontal |
| `prod.py` | Botella por edición, hojuelas de cerca, llavero, caballitos y botana |
| `cajas.py`, `abierta.py` | Caja con moño, caja con placa, caja abierta por edición |
| `juego3d.py` | Personajes, pencas, hojuelas y suelo del minijuego |
| `producto.py`, `logo.py`, `laurel.py`, `rel.py`, `tex.js`, `alas.js` | Botella, logo vectorial, laurel, relieve del vidrio, etiquetas y alas |
| `natura.py` | Agave cupreata, piña, rocas, pasto y materiales con fotogrametría |
| `lib.py`, `estudio.py` | Nodos, vidrio, metal, luces, cámara, encuadre y mapa de profundidad |
| `empaca.py`, `empaca2.py` | Pasan los renders a WebP y escriben `public/js/datos3d.js` |

Con la variable `Z=ruta.png` cada toma escribe su mapa de profundidad y las coordenadas proyectadas de sus anclas; de ahí salen el movimiento de cámara, las etiquetas y los efectos.

Texturas: [Poly Haven](https://polyhaven.com), dominio público (CC0). El diseño del llavero y las etiquetas de Plata y Oro Rosa son una interpretación a partir de la etiqueta de Oro 24K.
