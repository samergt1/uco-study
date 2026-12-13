# Rabanales Study Hub · Ingeniería Informática (EPSC - UCO)

Plataforma de estudio estática / sin backend pesado diseñada para estudiantes del **Grado en Ingeniería Informática de la Universidad de Córdoba (Campus de Rabanales)** y lista para desplegar en **Vercel**.

## Qué incluye

- **Inicio (`/`)**: Panel con cursos (1º a 4º), asignaturas reales de la EPSC, créditos ECTS, cuatrimestres y progreso local.
- **Apuntes (`/apuntes`)**: Apuntes en Markdown + fórmulas LaTeX y visor/descarga automática de PDFs organizados por asignatura y tipo (`Temario`, `Exámenes`, `Ejercicios`, `Resúmenes`, `Prácticas`).
- **Tests (`/tests`)**: Creador de tests configurable por temas, origen (`examen`, `teoria`, `boletin`, `practica`), penalización UCO (`-0.25`, `-0.33`, `0`) y motor **anti-repetición** que prioriza preguntas no vistas.
- **Ejercicios (`/ejercicios`)**: Problemas de exámenes, boletines y trazas de código con pistas progresivas, comprobación rápida y solución paso a paso.
- **Editor / Subir (`/editor`)**: Editor visual para crear o modificar preguntas de test, ejercicios y apuntes Markdown con guardado instantáneo en navegador o exportación `.json` / `.md`.

## Cómo añadir más contenido fácilmente

1. **PDFs / Exámenes / Diapositivas**: suelta el archivo en:
   `public/materiales/<curso>/<asignatura>/<tipo>/archivo.pdf`
   (`tipo`: `temario`, `examenes`, `ejercicios`, `resumenes`, `practicas`).
2. **Más preguntas de Test**: crea un archivo `.json` nuevo en:
   `content/<curso>/<asignatura>/tests/nuevo-pack.json`
3. **Más Ejercicios**: crea un archivo `.json` nuevo en:
   `content/<curso>/<asignatura>/ejercicios/nuevo-pack.json`
4. **Apuntes Markdown**: crea un `.md` en:
   `content/<curso>/<asignatura>/apuntes/mi-apunte.md`

## Formato de los packs de test

Cada pack es un JSON guardado en **UTF-8** (con tildes y `¿`) con esta forma:

```json
{
  "tema": "Tema 1: La ciencia económica de la empresa",
  "source": "teoria",
  "questions": [
    {
      "id": "eco-t1-01",
      "tema": "Tema 1: La ciencia económica de la empresa",
      "question": "¿Cuál es el objeto material de la economía de la empresa?",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correctIndex": 0,
      "explanation": "Por qué es correcta la respuesta.",
      "source": "teoria",
      "year": "Curso 2025-2026"
    }
  ]
}
```

- El `tema` debe coincidir con uno de los `temas` del `content/curriculum.json`; si no coincide textualmente, el cargador intenta emparejarlo por número ("Tema 3", "T3", "tema-3").
- `correctIndex` es la posición de la respuesta correcta (empieza en **0**).
- El cargador también acepta packs con nombres de campo alternativos (`q`/`question`, `opts`/`ops`/`options`, `ans`/`correctIndex`), pero el formato de arriba es el recomendado.
- Las preguntas repetidas entre packs se deduplican automáticamente, conservando la copia mejor escrita.

## Exámenes con el original + transcripción

Puedes subir la imagen o el PDF original del examen y, en el mismo apunte, la
transcripción con las soluciones. La web mostrará el documento original arriba
(con botón de descarga) y la transcripción debajo.

1. Guarda el original en:
   `public/materiales/<curso>/<asignatura>/examenes/Enero_2025.pdf` (o `.png`, `.jpg`...).
2. Crea el apunte `.md` con el campo `original` en el frontmatter:

```md
---
title: "Examen de Cálculo · Enero 2025 (resuelto)"
type: "examen"
tema: "Tema 3: Integrales"
year: "2024-2025"
convocatoria: "Enero 2025"
original: "/materiales/1-primero/calculo/examenes/Enero_2025.pdf"
---

## Ejercicio 1
$$\int_0^1 x^2\,dx = \frac{1}{3}$$

**Solución:** ...
```

También puedes indicar solo el nombre del archivo (`original: "Enero_2025.pdf"`)
si está dentro de `public/materiales/<curso>/<asignatura>/`.

## Desarrollo y Despliegue en Vercel

```bash
npm install
npm run dev
```

En **Vercel**: importa el repositorio de GitHub y selecciona `uco-study` como **Root Directory**. No requiere variables de entorno ni base de datos.
