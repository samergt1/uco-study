---
title: "Chuleta esencial: Límites, L'Hôpital y Polinomio de Taylor"
type: "resumen"
tema: "Tema 3: Derivación, extremos y Taylor"
year: "2025-2026"
author: "EPSC Rabanales"
---

# Límites notables y desarrollos de Taylor en $x = 0$

Para los parciales y el examen final de **Cálculo (1º UCO)** conviene dominar estos equivalentes cuando $x \to 0$:

- $\sin(x) \sim x - \frac{x^3}{3!} + \frac{x^5}{5!} + o(x^5)$
- $\cos(x) \sim 1 - \frac{x^2}{2!} + \frac{x^4}{4!} + o(x^4)$
- $e^x \sim 1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + o(x^3)$
- $\ln(1 + x) \sim x - \frac{x^2}{2} + \frac{x^3}{3} + o(x^3)$
- $(1 + x)^\alpha \sim 1 + \alpha x + \frac{\alpha(\alpha - 1)}{2}x^2 + o(x^2)$

> **Consejo de examen:** Si hay restas en el numerador o denominador (como $\sin x - x$), **no sustituyas por infinitésimos de orden 1** porque se cancelan; usa Taylor hasta el primer término que no se anule.

## Regla de L'Hôpital vs Taylor

1. Comprueba siempre primero que la indeterminación es del tipo $\frac{0}{0}$ o $\frac{\infty}{\infty}$.
2. Si aparece $1^\infty$: aplica $\lim f(x)^{g(x)} = e^{\lim (f(x)-1)g(x)}$.
3. Para estudiar extremos relativos con derivada segunda nula ($f'(a)=0$ y $f''(a)=0$), busca la primera derivada no nula $f^{(n)}(a) \neq 0$:
   - Si $n$ es **par** y $f^{(n)}(a) > 0$: mínimo relativo.
   - Si $n$ es **par** y $f^{(n)}(a) < 0$: máximo relativo.
   - Si $n$ es **impar**: punto de inflexión.
