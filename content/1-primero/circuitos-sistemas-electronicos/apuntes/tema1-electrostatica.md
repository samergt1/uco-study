---
title: "Tema 1: Electroestática (Electrotecnia)"
type: "temario"
tema: "Tema 1: Electroestática"
author: "Electrotecnia EPSC UCO"
original: "/materiales/1-primero/circuitos-sistemas-electronicos/temario/t1_electroestatica.pdf"
---

# Tema 1 · Electroestática

## 0. Notación científica y múltiplos

- Notación científica: $3{,}78\cdot 10^{9}$ (mantisa · 10^exponente).
- Prefijos: T (10¹²), G (10⁹), M (10⁶), k (10³), h (10²), da (10¹), d (10⁻¹), c (10⁻²), m (10⁻³), µ (10⁻⁶), n (10⁻⁹), p (10⁻¹²).

## 1. La carga eléctrica

La materia está formada por átomos, compuestos de protones (carga positiva), electrones (carga negativa) y neutrones (sin carga).

- Carga elemental: $e \approx 1{,}602\cdot 10^{-19}\ \text{C}$.
- Un cuerpo se carga por **frotamiento**, **contacto** o **inducción**.
- Cargas del mismo signo se repelen; de signo contrario se atraen.
- Principio de conservación: la carga no se crea ni se destruye, solo se transfiere.

## 2. Fuerza electrostática: Ley de Coulomb

$$F = k\frac{|q_1 q_2|}{r^2} \qquad k = \frac{1}{4\pi\varepsilon_0} \approx 9\cdot 10^{9}\ \text{N·m}^2/\text{C}^2$$

en el vacío/aire, $\varepsilon_0 = 8{,}854\cdot 10^{-12}\ \text{C}^2/(\text{N·m}^2)$. En un medio dieléctrico se divide por la constante dieléctrica relativa $\varepsilon_r$.

La fuerza es un vector: dirección de la línea que une las cargas y sentido repelente si son del mismo signo, atrayente si son de signo opuesto.

## 3. Campo eléctrico

$$E = \frac{F}{q_0} \qquad E = k\frac{q}{r^2}\ \hat{u}_r$$

El campo es radial: hacia fuera para cargas positivas y hacia dentro para negativas. Se mide en N/C o V/m.

## 4. Potencial eléctrico

$$V = \frac{W}{q_0} = k\frac{q}{r}$$

- Es una magnitud escalar, medida en voltios (V = J/C).
- La diferencia de potencial entre dos puntos: $V_A - V_B = \dfrac{W_{A\to B}}{q}$.
- Las superficies equipotenciales son perpendiculares al campo.
- Relación campo-potencial en una dimensión: $E = -\dfrac{dV}{dx}$.

## 5. Energía electroestática

$$E_p = qV = k\frac{q_1 q_2}{r}$$

El trabajo realizado por el campo al mover una carga de A a B es $W = q(V_A - V_B)$.

## 6. Conductores y aislantes

- **Conductores:** permiten el movimiento libre de cargas (metales, grafito, disoluciones iónicas).
- **Aislantes o dieléctricos:** no permiten el movimiento libre de cargas (vidrio, plástico, aire seco...).
- En un conductor en equilibrio electrostático el campo interior es nulo y la carga se distribuye en la superficie.

## 7. Corriente eléctrica

$$I = \frac{Q}{t} \qquad 1\ \text{A} = 1\ \text{C/s}$$

- **Corriente continua (CC):** los electrones circulan siempre en el mismo sentido (baterías, pilas).
- **Corriente alterna (CA):** el sentido cambia periódicamente (red doméstica e industrial).

Sentido convencional: del polo positivo al negativo (opuesto al movimiento real de los electrones).

### Ejercicios con solución

1. Por un conductor circula una carga de $20\ \text{mC}$ en un minuto. Calcula la intensidad.
   $$I = \frac{0{,}020\ \text{C}}{60\ \text{s}} \approx 3{,}33\cdot 10^{-4}\ \text{A} = 0{,}333\ \text{mA}$$
2. ¿Qué corriente circula cuando un conductor es atravesado por 50 millones de electrones en un segundo?
   $$Q = 50\cdot 10^{6}\cdot 1{,}602\cdot 10^{-19} \approx 8\cdot 10^{-12}\ \text{C} \Rightarrow I \approx 8\ \text{pA}$$
3. ¿Qué carga se acumula en una batería si se recarga con $25\ \text{A}$ durante 6 horas?
   $$Q = I t = 25\cdot(6\cdot 3600) = 540\,000\ \text{C} = 540\ \text{kC}$$
