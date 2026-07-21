# Ajedrez Prehispánico

Ajedrez clásico con nomenclatura en **maya yucateco** y **náhuatl**. Las blancas son mayas,
las negras mexicas. Sin dependencias, sin build: se abre con doble clic.

## Jugar

Abre `index.html` en el navegador. Si prefieres servirlo:

```
python -m http.server 8777
```

## Qué incluye

- Motor de ajedrez completo: enroque, captura al paso, promoción, jaque mate,
  ahogado y tablas por 50 jugadas o material insuficiente.
- Máquina con negamax, poda alfa-beta y tablas de posición. Cuatro niveles.
- Cuatro modos: humano contra máquina en cualquier bando, dos personas,
  o máquina contra máquina.
- Modo claro y oscuro, con la preferencia guardada.
- Navegación por teclado en el tablero y etiquetas para lectores de pantalla.

## Las piezas

Cada pieza corresponde a un cargo social documentado, no a deidades ni objetos sagrados.

| Clásico | Maya yucateco | Náhuatl |
|---|---|---|
| Rey | Ajaw | Tlahtoani |
| Dama | Ix Ajaw | Cihuapilli |
| Torre | Múul | Teocalli |
| Alfil | Aj K'iin | Tlamacazqui |
| Caballo | Báalam | Cuāuhtli |
| Peón | Aj Kool | Mācēhualli |

## Nota cultural

Mayas y mexicas son dos civilizaciones distintas, con lenguas, escrituras y territorios
propios; aquí los nombres se mantienen sin mezclarlos. Ambos son pueblos vivos: hoy más de
seis millones de personas hablan lenguas mayas y náhuatl en México y Centroamérica.

El enfrentamiento del tablero es una premisa de juego, no un episodio histórico. **Nunca
hubo una guerra maya-mexica de este tipo.**

## Estructura

```
index.html        Estructura semántica
css/estilos.css   Tokens de diseño, temas claro y oscuro, componentes
js/ajedrez.js     Motor, máquina e interfaz
```

Los colores están centralizados como variables CSS bajo `[data-tema]`. Las piezas SVG leen
esas mismas variables, así que el cambio de tema no requiere duplicar recursos.

## Licencia

Sin licencia declarada todavía: todos los derechos reservados por defecto.

Cualquier error en los términos en maya o náhuatl es mío; corregirlo es bienvenido.
