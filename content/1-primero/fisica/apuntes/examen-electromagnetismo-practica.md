---
title: "Examen de práctica: Electromagnetismo y circuitos (con soluciones)"
type: "examen"
tema: "Electromagnetismo y circuitos"
year: "2025-2026"
convocatoria: "Práctica"
author: "Física EPSC UCO"
original: "/materiales/1-primero/fisica/examenes/Examen_electromagnetismo_practica.pdf"
---

# Examen de práctica · Electromagnetismo y circuitos

> La imagen/PDF original está arriba. Algunos exponentes del documento original no son legibles (se transcriben como datos pendientes), pero el procedimiento de cada ejercicio se resuelve completo.

## Ejercicio 1 · Ley de Gauss con cilindros coaxiales

Cilindro macizo infinito de radio $R_1 = 4\ \text{cm}$ con densidad volumétrica uniforme $\rho$. Superficie cilíndrica concéntrica de radio $R_2 = 12\ \text{cm}$ con densidad superficial $\sigma$.

**a) Campo en las tres regiones** (superficie gaussiana cilíndrica de radio $r$ y longitud $L$):

- $r < R_1$:
$$E\cdot 2\pi rL = \frac{\rho\pi r^2 L}{\varepsilon_0} \Rightarrow E = \frac{\rho r}{2\varepsilon_0}$$
- $R_1 < r < R_2$:
$$E = \frac{\rho R_1^2}{2\varepsilon_0 r}$$
- $r > R_2$:
$$E = \frac{\rho R_1^2 + 2\sigma R_2}{2\varepsilon_0 r}$$

**b) Diferencia de potencial:**
$$V(R_1) - V(R_2) = \int_{R_1}^{R_2} E\,dr = \frac{\rho R_1^2}{2\varepsilon_0}\ln\frac{R_2}{R_1}$$

**c) Representación:** $E$ crece linealmente hasta $R_1$, decrece como $1/r$ hasta $R_2$ y da un salto en $R_2$ (por la lámina de carga), decreciendo después como $1/r$.

**d) Condensador cilíndrico:** usar dos conductores cilíndricos concéntricos con cargas iguales y opuestas (en lugar de una densidad volumétrica), de forma que el campo solo exista entre ellos.

## Ejercicio 2 · Dipolo eléctrico

Momento dipolar $\vec p$ y campo uniforme $\vec E$.

- **Momento de fuerza:** $\vec\tau = \vec p\times\vec E$, con $|\tau| = pE\operatorname{sen}\theta$. Para $\theta = 30^\circ$: $\tau = pE/2$.
- **Energía potencial:** $U = -\vec p\cdot\vec E = -pE\cos\theta$. Para $\theta = 30^\circ$: $U = -pE\frac{\sqrt3}{2}$.
- **Perpendicular al campo:** $\theta = 90^\circ \Rightarrow \tau = pE$ (máximo) y $U = 0$.
- **Mínimo de energía:** cuando $\vec p$ es paralelo a $\vec E$ ($\theta = 0$), $U = -pE$.

## Ejercicio 3 · Campo eléctrico y trabajo

$$\vec E = 2xy\,\hat i - 5y^2\,\hat j\ (\text{V/m}),\quad A(0,0),\ B(2,1)$$

**a) Rotacional:**
$$\nabla\times\vec E = \left(\frac{\partial E_y}{\partial x} - \frac{\partial E_x}{\partial y}\right)\hat k = (0 - 2x)\hat k = -2x\,\hat k \neq 0$$
No es conservativo.

**b) Camino 1** (A → (2,0) horizontal, luego vertical):
$$W_1 = q\left[\int_0^2 E_x(x,0)\,dx + \int_0^1 E_y(2,y)\,dy\right] = q\left[0 - \frac53\right] = -\frac{5q}{3}$$

**c) Camino 2** (A → (0,1) vertical, luego horizontal):
$$W_2 = q\left[\int_0^1 E_y(0,y)\,dy + \int_0^2 E_x(x,1)\,dx\right] = q\left[0 + 4\right] = 4q$$

**d)** $W_1 \neq W_2$ porque el rotacional no es nulo: el campo no deriva de un potencial y el trabajo depende del camino.

## Ejercicio 4 · Método de las mallas

$R_1 = 2\ \Omega$ con $12\ \text{V}$; $R_2 = 3\ \Omega$ con $6\ \text{V}$; $R_3 = 4\ \Omega$ compartida. Corrientes de malla $I_1$, $I_2$ en sentido horario.

$$12 - 2I_1 - 4(I_1 - I_2) = 0 \Rightarrow 3I_1 - 2I_2 = 6$$
$$6 - 4(I_2 - I_1) - 3I_2 = 0 \Rightarrow 4I_1 - 7I_2 = -6$$

Resolviendo:
$$I_1 = \frac{54}{13} \approx 4{,}15\ \text{A},\qquad I_2 = \frac{42}{13} \approx 3{,}23\ \text{A}$$

Corriente por $R_3$: $I_1 - I_2 = \dfrac{12}{13} \approx 0{,}92\ \text{A}$.

Potencias: $P_{R1} = 2I_1^2 \approx 34{,}5\ \text{W}$; $P_{R2} = 3I_2^2 \approx 31{,}3\ \text{W}$; $P_{R3} = 4(I_1-I_2)^2 \approx 3{,}4\ \text{W}$.

## Ejercicio 5 · Rendimiento eléctrico

$\varepsilon = 24\ \text{V}$, $r = 1\ \Omega$; receptor $\varepsilon' = 6\ \text{V}$, $r' = 2\ \Omega$; $R = 3\ \Omega$.

$$I = \frac{\varepsilon - \varepsilon'}{R + r + r'} = \frac{24-6}{3+1+2} = 3\ \text{A}$$

- Tensión en bornes del generador: $V = \varepsilon - Ir = 21\ \text{V}$.
- Rendimiento del generador: $\eta = V/\varepsilon = 21/24 = 87{,}5\,\%$.
- Tensión del receptor: $V' = \varepsilon' + Ir' = 12\ \text{V}$; rendimiento $= \varepsilon'/V' = 50\,\%$.
- Potencias disipadas: $R$: $27\ \text{W}$; $r$: $9\ \text{W}$; $r'$: $18\ \text{W}$.

## Ejercicio 6 · Circuito RC

$R = 200\ \text{k}\Omega$, $C = 4\ \mu\text{F}$, $V = 12\ \text{V}$.

- Constante de tiempo: $\tau = RC = 0{,}8\ \text{s}$.
- Carga máxima: $Q_{max} = CV = 48\ \mu\text{C}$.
$$Q(t) = 48\left(1 - e^{-t/0{,}8}\right)\mu\text{C}, \qquad I(t) = 60\,e^{-t/0{,}8}\ \mu\text{A}$$
- A $t = \tau$: $Q \approx 30{,}3\ \mu\text{C}$, $I \approx 22{,}1\ \mu\text{A}$.
- Para el $90\,\%$: $t = \tau\ln 10 \approx 1{,}84\ \text{s}$.
- Si $R$ se duplica: $\tau$ pasa a $1{,}6\ \text{s}$; tarda el doble, la carga máxima no cambia y la intensidad inicial se reduce a la mitad.
