---
title: "Resumen Tema 4: Autovalores y Diagonalización de Matrices"
type: "resumen"
tema: "Tema 4: Autovalores, diagonalización y espacio euclídeo"
year: "2025-2026"
author: "Álgebra Lineal EPSC"
---

# Criterio de Diagonalización

Una matriz cuadrada $A \in \mathcal{M}_n(\mathbb{R})$ es diagonalizable ($A = P D P^{-1}$) si y solo si:

1. Todas las raíces del polinomio característico $p(\lambda) = \det(A - \lambda I) = 0$ pertenecen a $\mathbb{R}$ (suma de multiplicidades algebraicas $= n$).
2. Para cada autovalor $\lambda_i$, coinciden su **multiplicidad algebraica** $m_a(\lambda_i)$ y su **multiplicidad geométrica**:
   $$m_g(\lambda_i) = \dim(\ker(A - \lambda_i I)) = n - \operatorname{rango}(A - \lambda_i I) = m_a(\lambda_i)$$

> **Atajo útil:** Si una matriz $n \times n$ tiene **$n$ autovalores reales distintos**, es automáticamente diagonalizable. Además, toda matriz **simétrica real** ($A = A^T$) es diagonalizable ortogonalmente!
