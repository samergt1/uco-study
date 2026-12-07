# Rabanales Study Hub · Ingeniería Informática (EPSC - UCO)

Plataforma de estudio estática / sin backend pesado diseñada para estudiantes del **Grado en Ingeniería Informática de la Universidad de Córdoba (Campus de Rabanales)** y lista para desplegar en **Vercel**.

## Qué incluye

- **Inicio (`/`)**: Panel con cursos (1º a 4º), asignaturas reales de la EPSC, créditos ECTS, cuatrimestres y progreso local.
- **Apuntes (`/apuntes`)**: Apuntes en Markdown + fórmulas LaTeX y visor/descarga automática de PDFs organizados por asignatura y tipo (`Temario`, `Exámenes`, `Ejercicios`, `Resúmenes`, `Prácticas`).
- **Tests (`/tests`)**: Creador de tests configurable por temas, origen (`examen`, `teoria`, `boletin`, `practica`), dificultad, penalización UCO (`-0.25`, `-0.33`, `0`) y motor **anti-repetición** que prioriza preguntas no vistas.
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

## Desarrollo y Despliegue en Vercel

```bash
npm install
npm run dev
```

En **Vercel**: importa el repositorio de GitHub y selecciona `uco-study` como **Root Directory**. No requiere variables de entorno ni base de datos.
