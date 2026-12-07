---
title: "Modelo de Examen - Convocatoria Enero (Cálculo)"
type: "examen"
tema: "Tema 4: Cálculo integral y aplicaciones"
year: "2024-2025"
convocatoria: "Enero"
author: "Modelo basado en EPSC"
---

# Estructura habitual del examen de Cálculo (1º EPSC)

## Ejercicio 1 · Sucesiones y Límites (2.5 pts)
Calcula el siguiente límite usando desarrollos de Taylor:
$$L = \lim_{x \to 0} \frac{e^x - 1 - x - \frac{x^2}{2}}{x - \sin(x)}$$

**Solución resumida:**
- Numerador: $e^x - 1 - x - \frac{x^2}{2} = \frac{x^3}{6} + o(x^3)$.
- Denominador: $x - \left(x - \frac{x^3}{6} + o(x^3)\right) = \frac{x^3}{6} + o(x^3)$.
- Por tanto, $L = \frac{1/6}{1/6} = 1$.

## Ejercicio 2 · Extremos y Recta Tangente (2.5 pts)
Dada $f(x) = x^2 e^{-x}$, halla sus intervalos de crecimiento y extremos relativos en $\mathbb{R}$.

- $f'(x) = 2x e^{-x} - x^2 e^{-x} = x(2 - x)e^{-x}$.
- Puntos críticos: $x = 0$ (mínimo relativo, $f(0) = 0$) y $x = 2$ (máximo relativo, $f(2) = 4e^{-2}$).

## Ejercicio 3 · Integral Definida y Área (2.5 pts)
Calcula $\int_0^1 x \ln(x + 1)\,dx$ integrando por partes.

- Tomando $u = \ln(x+1)$ y $dv = x\,dx \implies du = \frac{1}{x+1}dx$, $v = \frac{x^2 - 1}{2}$ (truco cómodo porque simplifica con $x+1$!).
- Resultado final: $\frac{1}{4}$.
