---
title: "Boletín resuelto: Congruencias, Euler y Grafos"
type: "ejercicios"
tema: "Tema 3: Divisibilidad y aritmética modular"
year: "2025-2026"
author: "Boletín Discreta UCO"
---

# Ecuaciones lineales en congruencias: $ax \equiv b \pmod{m}$

## Criterio de existencia de solución
La congruencia $ax \equiv b \pmod{m}$ tiene solución si y solo si:
$$d = \gcd(a, m) \mid b$$
En ese caso, existen exactamente **$d$ soluciones incongruentes módulo $m$**.

## Ejemplo resuelto paso a paso
**Resuelve:** $15x \equiv 9 \pmod{12}$

1. $\gcd(15, 12) = 3$. Como $3 \mid 9$, **sí tiene 3 soluciones** módulo 12.
2. Dividimos toda la congruencia por $d = 3$:
   $$5x \equiv 3 \pmod{4}$$
3. Como $5 \equiv 1 \pmod{4}$, queda directamente:
   $$x \equiv 3 \pmod{4}$$
4. Las 3 soluciones módulo 12 son:
   $$x \in \{3,\; 3+4,\; 3+8\} = \{3, 7, 11\} \pmod{12}$$

## Propiedad clave en Grafos (Lema del Apretón de Manos)
En todo grafo simple no dirigido $G = (V, E)$:
$$\sum_{v \in V} \deg(v) = 2|E|$$
Por tanto, el número de vértices de grado impar siempre es **par**.
