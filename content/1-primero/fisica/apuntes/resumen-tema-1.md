---
title: "Resumen · Tema 1: Campos vectoriales, flujo, rotacional y divergencia"
type: "resumen"
tema: "Tema 1: Campos vectoriales, flujo, rotacional y divergencia"
---

# Tema 1 · Campos vectoriales, flujo, rotacional y divergencia

## Resumen práctico

Un **campo vectorial** $\vec A(x,y,z)$ asigna un vector a cada punto del espacio ($\vec E$, $\vec B$, un campo de velocidades); un **campo escalar** asigna un número ($V$, $\rho$, $T$). Las líneas de campo son tangentes a $\vec A$ y su densidad indica la intensidad.

Operadores fundamentales:

- **Gradiente:** $\nabla f=(\partial_x f,\ \partial_y f,\ \partial_z f)$. Apunta hacia el máximo crecimiento de $f$ y es perpendicular a las superficies $f=\text{cte}$.
- **Divergencia** (escalar, mide fuentes/sumideros):
$$\nabla\cdot\vec A=\frac{\partial A_x}{\partial x}+\frac{\partial A_y}{\partial y}+\frac{\partial A_z}{\partial z}.$$
Si $\nabla\cdot\vec A=0$ el campo es **solenoidal** (flujo neto nulo por toda superficie cerrada).
- **Rotacional** (vector, mide circulación local):
$$\nabla\times\vec A=\begin{vmatrix}\hat i&\hat j&\hat k\\ \partial_x&\partial_y&\partial_z\\ A_x&A_y&A_z\end{vmatrix}.$$
Si $\nabla\times\vec A=\vec 0$ en un dominio simplemente conexo, el campo es **irrotacional** y **conservativo**: existe $V$ con $\vec A=-\nabla V$ y $\oint\vec A\cdot d\vec l=0$.
- **Laplaciano:** $\nabla^2 f=\nabla\cdot(\nabla f)$.

**Flujo y circulación:**
$$\Phi=\iint_S\vec A\cdot d\vec S=\iint_S\vec A\cdot\hat n\,dS,\qquad \Gamma=\int_C\vec A\cdot d\vec l.$$

**Teorema de Gauss-Ostrogradski** (superficie cerrada, normal exterior):
$$\oint_S\vec A\cdot d\vec S=\iiint_V\nabla\cdot\vec A\,dV.$$

**Teorema de Stokes:**
$$\oint_C\vec A\cdot d\vec l=\iint_S(\nabla\times\vec A)\cdot d\vec S.$$

**Procedimiento de resolución**

1. Escribir el campo componente a componente e identificar las variables.
2. Para divergencia o rotacional, derivar parcialmente manteniendo constantes las demás variables y simplificar.
3. Flujo por caras de un cuerpo: parametrizar cada cara, tomar la normal **exterior** y calcular $\iint\vec A\cdot\hat n\,dS$; si la superficie es cerrada, contrastar con Gauss.
4. Trabajo o circulación: parametrizar la curva y usar $d\vec l=(dx,dy,dz)$; si el campo es conservativo, calcular el potencial y aplicar $W=q\,[V(A)-V(B)]$.
5. Interpretar el resultado: divergencia nula ⇒ sin fuentes; rotacional nulo ⇒ conservativo.

**Ejemplo tipo examen.** Para $\vec A=xy\,\hat i+y^2\,\hat j-xz\,\hat k$:
$$\nabla\cdot\vec A=y+2y-x=3y-x,\qquad \nabla\times\vec A=z\,\hat j-x\,\hat k.$$
No es solenoidal ni irrotacional. El flujo por el cubo $[0,L]^3$, por Gauss:
$$\Phi=\int_0^L\!\!\int_0^L\!\!\int_0^L(3y-x)\,dx\,dy\,dz=L^4>0,$$
es decir, sale más flujo del que entra.

**Unidades (SI):** el flujo tiene unidades de $\vec A$ por m² y la circulación de $\vec A$ por m; el rotacional, de $\vec A$ por metro.

**Errores frecuentes**

- Usar la normal interior en una superficie cerrada y equivocar el signo de $\Phi$.
- Confundir la divergencia (escalar) con el rotacional (vector).
- Derivar respecto de $x$ sin tratar $y,z$ como constantes.
- Suponer que $\nabla\times\vec A=0$ basta para asegurar un potencial en cualquier dominio (falla si el dominio no es simplemente conexo).

## Gran resumen del tema

El tema introduce el cálculo vectorial como herramienta para describir campos físicos. La divergencia cuantifica el flujo neto por unidad de volumen y detecta fuentes; el rotacional mide la tendencia del campo a girar y caracteriza los campos conservativos. Los teoremas integrales —Gauss-Ostrogradski y Stokes— conectan las integrales de superficie y de línea con las derivadas locales, y son la vía rápida para resolver flujos y circulaciones sin parametrizar cada cara o tramo. El esquema mental útil es: derivar para diagnosticar el campo, integrar (o aplicar el teorema) para obtener la magnitud global, e interpretar el signo y el significado físico del resultado.

**Ideas clave**

1. La divergencia es un escalar; el rotacional es un vector: no se intercambian.
2. $\nabla\cdot\vec A=0$ ⇒ campo solenoidal; $\nabla\times\vec A=\vec 0$ (dominio simplemente conexo) ⇒ conservativo y $\vec A=-\nabla V$.
3. El flujo se calcula con la normal exterior en superficies cerradas; el signo depende de esa elección.
4. Gauss-Ostrogradski convierte un flujo cerrado en una integral de volumen de la divergencia.
5. Stokes convierte una circulación en el flujo del rotacional a través de una superficie apoyada en la curva.
