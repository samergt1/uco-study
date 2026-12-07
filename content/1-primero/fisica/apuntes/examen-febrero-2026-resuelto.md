---
title: "Examen de Física (Febrero 2026) y Problemas de Electromagnetismo/Circuitos"
type: "examen"
tema: "Tema 1: Campos vectoriales, flujo, rotacional y divergencia"
year: "2025-2026"
convocatoria: "Febrero 2026"
author: "Recopilación EPSC UCO"
---

# Examen de Física · Febrero 2026 (Resolución completa)

## Ejercicio 1 · Campo vectorial $\vec{A} = xy\,\vec{i} + y^2\,\vec{j} - xz\,\vec{k}$
- **Rotacional:**
  $$\nabla \times \vec{A} = 0\,\vec{i} + z\,\vec{j} - x\,\vec{k} \neq \vec{0}$$
  Por tanto, **no es irrotacional** (no es conservativo).
- **Divergencia:**
  $$\nabla \cdot \vec{A} = y + 2y - x = 3y - x \neq 0$$
  Por tanto, **no es solenoidal**.
- **Flujo a través del cubo** ($x,y,z \in [0, L]$): aplicando el Teorema de Gauss-Ostrogradski:
  $$\Phi = \iiint_V (3y - x)\,dx\,dy\,dz = L^3 \left(3\frac{L}{2} - \frac{L}{2}\right) = L^4$$
  *(Con $L = 2\text{ m} \implies \Phi = 16$; si $L = 0.02\text{ m} \implies \Phi = 1.6\times 10^{-7}$).*

---

## Ejercicio 2 · Esfera de radio $R = 7\text{ cm}$ y $\rho = 0.018\text{ C/m}^3$
- Carga total: $Q = \rho \cdot \frac{4}{3}\pi R^3 = 0.018 \cdot \frac{4}{3}\pi (0.07)^3 \approx 2.586 \times 10^{-5}\text{ C}$.
- **Campo a $r = 5\text{ cm}$ (interior):**
  - Si la carga es volumétrica uniforme (dieléctrica): $E = \frac{\rho r}{3\varepsilon_0} = \frac{0.018 \cdot 0.05}{3 \cdot 8.854\times 10^{-12}} \approx 3.39 \times 10^7\text{ N/C}$.
  - *(Nota: si se considera conductora metálica en equilibrio electrostático, el campo interior es $E = 0$).*
- **Campo a $r = 10\text{ cm}$ (exterior):**
  $$E = \frac{kQ}{r^2} = \frac{8.988\times 10^9 \cdot 2.586\times 10^{-5}}{0.10^2} \approx 2.32 \times 10^7\text{ N/C}$$
- **Potencial a $6\text{ cm}$ de la superficie ($r = 7 + 6 = 13\text{ cm}$):**
  $$V = \frac{kQ}{0.13} \approx 1.79 \times 10^6\text{ V}$$

---

## Ejercicio 3 · Asociación de condensadores a $1000\text{ V}$
- Rama derecha en paralelo: $15\,\mu\text{F} \parallel 15\,\mu\text{F} = 30\,\mu\text{F}$.
- Rama serie completa: tres capacidades de $30\,\mu\text{F}$ en serie $\implies C_{\text{serie}} = \frac{30}{3} = 10\,\mu\text{F}$.
- En paralelo con el condensador de $40\,\mu\text{F}$:
  $$C_{\text{eq}} = 40 + 10 = 50\,\mu\text{F}$$
- **Cargas y tensiones:**
  - En el de $40\,\mu\text{F}$: $V = 1000\text{ V}$, $Q = 40\,\text{mC}$.
  - En la rama serie ($10\,\mu\text{F}$): $Q_{\text{rama}} = 10\,\text{mC}$.
  - En cada condensador de $30\,\mu\text{F}$: $Q = 10\,\text{mC}$, $V = \frac{10\,\text{mC}}{30\,\mu\text{F}} = 333.33\text{ V}$.
  - En cada condensador de $15\,\mu\text{F}$: $V = 333.33\text{ V}$, $Q = 5\,\text{mC}$.
