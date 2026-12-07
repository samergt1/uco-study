---
title: "Resumen FEC: Complemento a 2, IEEE 754 y Mapas de Karnaugh"
type: "resumen"
tema: "Tema 1: Representación de datos y aritmética binaria"
year: "2025-2026"
author: "Apuntes FEC Rabanales"
---

# Representación en Complemento a 2 ($n$ bits)

- **Rango representable:** $[-2^{n-1},\; 2^{n-1} - 1]$. Para $n = 8$ bits: $[-128, +127]$.
- **Para negar un número:** invierte todos los bits (C1) y suma `1` (o copia de derecha a izquierda hasta el primer `1` inclusive, e invierte el resto).
- **Detección de desbordamiento (Overflow):**
  - Al sumar dos números del **mismo signo**, hay overflow si el resultado sale con **signo opuesto**.
  - Equivalentemente en el sumador: $V = C_{in(\text{MSB})} \oplus C_{out(\text{MSB})}$.

## Estándar IEEE 754 (Precisión Simple - 32 bits)
- **1 bit de signo ($S$)**: `0` positivo, `1` negativo.
- **8 bits de exponente sesgado ($E$)**: sesgo $= 127$, luego $E_{almacenado} = e + 127$.
- **23 bits de mantisa ($M$)**: con bit implícito `1.M` para números normalizados.
- Valor: $(-1)^S \cdot (1.M)_2 \cdot 2^{E - 127}$.

## Mapas de Karnaugh
- Las celdas adyacentes (incluyendo bordes opuestos, topología toroidal) solo cambian en **1 bit** (código Gray: `00, 01, 11, 10`).
- Agrupa siempre potencias de 2 ($1, 2, 4, 8\dots$) lo más grandes posibles para minimizar literales.
