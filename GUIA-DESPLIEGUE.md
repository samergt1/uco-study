# Guía de despliegue · uco-study

Repositorio: <https://github.com/samergt1/uco-study>

## 1. Desarrollo local

```bash
npm install
npm run dev
```

Abre <http://localhost:3000>.

> En local, el editor puede guardar directamente en `content/` mediante
> `/api/local-save`. En producción ese guardado está desactivado porque Vercel
> tiene el sistema de archivos de solo lectura: usa la descarga `.json` / `.md`
> o el guardado en el navegador.

## 2. Compilar antes de desplegar

```bash
npm run build
```

Debe terminar sin errores (rutas estáticas `/`, `/apuntes`, `/tests`,
`/ejercicios`, `/editor` y la API `/api/local-save`).

## 3. Desplegar en Vercel

### Opción A · Desde la web (recomendada)

1. Entra en <https://vercel.com> con tu cuenta (puedes usar "Continue with GitHub").
2. Pulsa **Add New… → Project**.
3. Importa el repositorio **`samergt1/uco-study`**.
4. Configuración del proyecto:
   - **Framework Preset**: `Next.js` (lo detecta solo).
   - **Root Directory**: déjalo en la raíz (`./`), el repo ya es el proyecto.
   - **Build Command**: `npm run build` (valor por defecto).
   - **Output Directory**: por defecto de Next.js.
   - **Environment Variables**: ninguna obligatoria.
5. Pulsa **Deploy** y espera a que termine el build.

Cada `git push` a `master` volverá a desplegar automáticamente.

### Opción B · Con la CLI de Vercel

```bash
npm i -g vercel
vercel login       # abre el navegador para iniciar sesión
vercel             # primer despliegue (preview)
vercel --prod      # despliegue a producción
```

En el primer `vercel` pregunta:
- *Set up and deploy?* → **Y**
- *Which scope?* → tu cuenta
- *Link to existing project?* → **N**
- *Project name?* → `uco-study`
- *Directory?* → `./`

## 4. Actualizar el sitio

```bash
git add -A
git commit -m "descripción del cambio"
git push
```

Vercel redespliega solo si el proyecto está conectado al repo de GitHub.

## 5. Añadir contenido

- **PDFs / exámenes / diapositivas**: `public/materiales/<curso>/<asignatura>/<tipo>/archivo.pdf`
  (`tipo`: `temario`, `examenes`, `ejercicios`, `resumenes`, `practicas`).
- **Tests**: `content/<curso>/<asignatura>/tests/nuevo-pack.json`
- **Ejercicios**: `content/<curso>/<asignatura>/ejercicios/nuevo-pack.json`
- **Apuntes**: `content/<curso>/<asignatura>/apuntes/mi-apunte.md`

### Exámenes: original + transcripción

Sube la imagen/PDF del examen a `public/materiales/<curso>/<asignatura>/examenes/`
y añade `original: "/materiales/<curso>/<asignatura>/examenes/archivo.pdf"` al
frontmatter del `.md`. La web mostrará el original arriba (con descarga) y la
transcripción con soluciones debajo.

Después haz `git add`, `commit` y `push` para que aparezcan en producción.
