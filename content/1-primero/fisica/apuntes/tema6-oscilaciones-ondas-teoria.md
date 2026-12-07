---
title: "Tema 6: Oscilaciones y Ondas — Teoría"
type: "temario"
tema: "Tema 6: Oscilaciones y Ondas (m.a.s., amortiguamiento y ondas)"
year: "2025-2026"
author: "Física EPSC UCO"
original: "/materiales/1-primero/fisica/temario/T6_Oscilaciones_y_ondas.pdf"
---

# Tema 6 · Oscilaciones y ondas

## 1. Movimiento armónico simple (m.a.s.)

- **Movimiento oscilatorio:** el cuerpo se mueve a un lado y a otro respecto a una posición de equilibrio (vaivén).
- **m.a.s.:** movimiento oscilatorio que se repite en intervalos iguales de tiempo y con trayectoria rectilínea.
- Se origina con una fuerza restauradora proporcional al desplazamiento:

$$F = -kx \qquad\Rightarrow\qquad m\frac{d^2x}{dt^2} = -kx$$

La solución es:

$$x(t) = A\operatorname{sen}(\omega t + \varphi)$$

con:

$$\omega = \sqrt{\frac{k}{m}} \qquad T = \frac{2\pi}{\omega} \qquad f = \frac{1}{T}$$

- $A$ es la **amplitud**, $x(t)$ la **elongación** y $\varphi$ la **fase inicial**.
- Velocidad y aceleración:

$$v = \frac{dx}{dt} \qquad a = \frac{dv}{dt} = -\omega^2 x$$

- La velocidad es máxima en $x = 0$ y nula en los extremos; la aceleración es máxima en los extremos.

### Energía

$$E_p = \frac{1}{2}kx^2 \qquad E_c = \frac{1}{2}k(A^2 - x^2) \qquad E = E_p + E_c = \frac{1}{2}kA^2$$

En la posición de equilibrio toda la energía es cinética; en los extremos, toda es potencial.

## 2. Oscilaciones amortiguadas

Aparece una fuerza de rozamiento proporcional a la velocidad: $-b\dot{x}$.

$$m\ddot{x} + b\dot{x} + kx = 0$$

Reordenando:

$$\ddot{x} + 2\gamma\dot{x} + \omega_0^2 x = 0$$

con **coeficiente de amortiguación** $\gamma = \dfrac{b}{2m}$ y **frecuencia natural** $\omega_0 = \sqrt{\dfrac{k}{m}}$.

Solución:

$$x(t) = A e^{-\gamma t}\cos(\omega t + \varphi)$$

| Caso | Condición | Comportamiento |
|---|---|---|
| Subamortiguado | $\gamma < \omega_0$ | Oscila con amplitud decreciente |
| Críticamente amortiguado | $\gamma = \omega_0$ | Vuelve al equilibrio lo antes posible sin oscilar |
| Sobreamortiguado | $\gamma > \omega_0$ | Vuelve al equilibrio despacio, sin oscilar |

## 3. Oscilaciones forzadas y resonancia

Con una fuerza externa periódica $F_0\cos(\omega t)$:

$$m\ddot{x} + b\dot{x} + kx = F_0\cos(\omega t)$$

La solución general suma una parte **transitoria** (amortiguada) y otra **estacionaria**:

$$x(t) = Ae^{-\gamma t}\cos(\omega_d t + \phi) + A(\omega)\cos(\omega t - \psi)$$

$$A(\omega) = \frac{F_0/m}{\sqrt{(\omega_0^2 - \omega^2)^2 + (2\gamma\omega)^2}}$$

Hay **resonancia** (amplitud máxima) cuando:

$$\omega = \sqrt{\omega_0^2 - 2\gamma^2}$$

## 4. Ondas

**Onda:** perturbación periódica de una magnitud física que se propaga por el espacio a lo largo del tiempo.

- **Según el medio:** mecánicas (necesitan medio material) o electromagnéticas (no lo necesitan).
- **Según la dirección de vibración:** transversales (vibración perpendicular a la propagación) o longitudinales (vibración en la misma dirección).

Ecuación de onda:

$$\psi(x,t) = A\cos(kx - \omega t + \psi)$$

| Magnitud | Expresión |
|---|---|
| Número de onda | $k = 2\pi/\lambda$ (rad/m) |
| Frecuencia angular | $\omega$ (rad/s) |
| Frecuencia | $f = \omega/2\pi$ (Hz) |
| Periodo | $T = 1/f$ (s) |
| Velocidad de propagación | $v_{prop} = \lambda/T = \lambda f$ |

## 5. Fenómenos ondulatorios y aplicaciones

- **Reflexión:** la onda cambia de dirección al chocar con una superficie.
- **Refracción:** cambia de dirección y velocidad al pasar de un medio a otro. Puede haber **reflexión total** al pasar de un medio más denso a otro menos denso superando el ángulo límite.
- **Efecto Doppler:** cambio aparente de frecuencia cuando hay movimiento relativo entre fuente y observador.
- **Superposición e interferencia:** las ondas se suman (constructiva o destructivamente). Las **ondas estacionarias** surgen de la interferencia de dos ondas iguales en sentido opuesto.
- **Difracción:** desviación de la onda al encontrar un obstáculo o rendija del tamaño de su longitud de onda. Experimento de la doble rendija.
- **Sonido:** onda mecánica longitudinal. **Infrasonidos** (< 20 Hz) y **ultrasonidos** (> 20 kHz): ecografía, sonar, limpieza, etc.
