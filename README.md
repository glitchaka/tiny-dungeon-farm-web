# Tiny Dungeon Farm — Web
Juego de navegador inspirado en el proyecto nativo de 30×17 tiles del mismo autor.

## Ejecutar
No requiere instalar npm, Node ni compilar. Ejecuta desde un servidor HTTP local:
```powershell
git clone https://github.com/glitchaka/tiny-dungeon-farm-web.git
cd tiny-dungeon-farm-web
py -m http.server 8080
```
Abre http://localhost:8080. Para hospedaje estático, publica el contenido del repositorio con cualquier servidor HTTP.

## Controles
WASD o flechas: mover; E: sembrar/cosechar/entrar/salir; espacio: ataque cuerpo a cuerpo; 1–4: habilidades; F: poción; R: descanso largo (granja). Controles táctiles incluidos.

## Mecánicas
- Mundo de granja, parcelas, cosecha, oro y descanso; mazmorras conectadas procedurales.
- Doce clases base del SRD 5.1, con rasgos temáticos simplificados, bonificador de competencia, CA, tiradas d20, críticos, puntos de golpe, experiencia y 20 niveles.
- Monstruos con IA por turnos, recompensa en oro/EXP, recursos, pociones y muerte con penalización.
- Guardado automático y manual en localStorage del navegador.
- Assets PNG de Tiny Dungeon y Tiny Farm de Kenney (CC0), cargados del repositorio nativo del proyecto.

**Importante:** esta versión es una adaptación arcade del SRD 5.1 y **no** implementa la totalidad de D&D 5e (no incluye economía de acciones completa, conjuros íntegros, subclases, dotes, multiclasificación ni todos los monstruos). También depende de los PNG alojados en el repositorio original de GitHub, por lo que los sprites requieren conexión a internet.

## Assets
Los sprites provienen de https://github.com/glitchaka/tiny-dungeon-farm/tree/main/assets/original. Origen: Kenney, CC0. Los archivos PNG se sirven desde raw.githubusercontent.com; no se reemplazan por placeholders en caso de éxito de carga.
