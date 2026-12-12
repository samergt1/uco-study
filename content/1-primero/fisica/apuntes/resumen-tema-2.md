---
title: "Resumen · Tema 2: Electrostática, Ley de Gauss, potencial y dipolos"
type: "resumen"
tema: "Tema 2: Electrostática, Ley de Gauss, potencial y dipolos"
---

# Tema 2 · Electrostática, Ley de Gauss, potencial y dipolos

## Resumen práctico

**Ley de Coulomb.** Entre dos cargas puntuales:
$$\vec F_{12}=k\frac{q_1q_2}{r^2}\,\hat r_{12},\qquad k=\frac{1}{4\pi\varepsilon_0}\approx9\times10^9\ \text{N·m}^2/\text{C}^2,$$
con $\varepsilon_0\approx8{,}85\times10^{-12}\ \text{C}^2/(\text{N·m}^2)$. La fuerza es atractiva si $q_1q_2<0$ y repulsiva si es positivo.

**Campo eléctrico.** $\vec E=\vec F/q_0$. Para una carga puntual, $E=kQ/r^2$ con dirección radial. Para distribuciones continuas se superpone:
$$\vec E=k\int\frac{dq}{r^2}\,\hat r,\qquad dq=\lambda\,dl,\ \sigma\,dS\ \text{o}\ \rho\,dV.$$

**Ley de Gauss.** Con una superficie cerrada y $\hat n$ exterior:
$$\oint_S\vec E\cdot d\vec S=\frac{Q_{\text{enc}}}{\varepsilon_0}.$$
Solo es útil con simetría esférica, cilíndrica o plana. Resultados de referencia:

| Distribución | Región | Campo |
|---|---|---|
| Esfera maciza uniforme $\rho$, radio $R$ | $r<R$ | $E=\dfrac{\rho r}{3\varepsilon_0}=\dfrac{kQr}{R^3}$ |
| Esfera maciza uniforme | $r>R$ | $E=\dfrac{kQ}{r^2}$ |
| Conductor en equilibrio | interior | $E=0$ |
| Hilo infinito $\lambda$ | todo $r$ | $E=\dfrac{\lambda}{2\pi\varepsilon_0 r}$ |
| Cilindro macizo $\rho$ | $r<R$ | $E=\dfrac{\rho r}{2\varepsilon_0}$ |
| Plano infinito $\sigma$ | — | $E=\dfrac{\sigma}{2\varepsilon_0}$ |
| Superficie de conductor $\sigma$ | junto a ella | $E=\dfrac{\sigma}{\varepsilon_0}$ |

**Potencial.** $V=-\!\int_{\text{ref}}^{P}\vec E\cdot d\vec l$ y $\vec E=-\nabla V$. Para una carga puntual, tomando $V(\infty)=0$:
$$V=\frac{kQ}{r},\qquad U=qV=\frac{kqQ}{r}.$$
La diferencia de potencial es $\Delta V=V_B-V_A=-\int_A^B\vec E\cdot d\vec l$; el trabajo del campo es $W_{\text{campo}}=-q\,\Delta V$ y el de un agente externo, $W_{\text{ext}}=q\,\Delta V$.

**Dipolo eléctrico.** $\vec p=q\vec d$, con $\vec d$ de la carga negativa a la positiva. En un campo uniforme:
$$\vec\tau=\vec p\times\vec E,\qquad U=-\vec p\cdot\vec E=-pE\cos\theta.$$
El par es máximo a $90^\circ$ ($\tau=pE$) y nulo a $0^\circ$ y $180^\circ$; la energía mínima se alcanza con $\vec p\parallel\vec E$. Campo del dipolo: $E\approx2kp/r^3$ en el eje y $E\approx kp/r^3$ en la mediatriz.

**Procedimiento típico**

1. Dibujar cargas, simetría y superficie gaussiana adecuada.
2. Calcular $Q_{\text{enc}}$ e igualar $E\cdot A$ al flujo.
3. Obtener $V$ integrando $E$ desde un punto de referencia (∞ o la superficie de un conductor).
4. Para asociaciones o distribuciones, aplicar superposición.
5. Comprobar límites: dentro de un conductor $E=0$ y $V$ constante.

**Errores frecuentes**

- Incluir en Gauss cargas exteriores a la superficie (solo cuenta $Q_{\text{enc}}$).
- Olvidar que dentro de un conductor $E=0$ pero $V\neq0$ (es constante).
- Usar $kQ/r$ dentro de una esfera maciza en lugar de $kQr/R^3$.
- Confundir el signo del trabajo: el campo realiza trabajo positivo al mover una carga positiva hacia potencial decreciente.
- Mezclar $\sigma/(2\varepsilon_0)$ (lámina) con $\sigma/\varepsilon_0$ (superficie conductora).

**Unidades:** $E$ en N/C o V/m; $V$ en voltios (J/C); $q$ en culombios; $\varepsilon_0$ en C²/(N·m²).

## Gran resumen del tema

La electrostática estudia cargas en reposo mediante dos ideas complementarias: el campo eléctrico, que describe la acción local, y el potencial, que describe la energía por unidad de carga. Coulomb permite calcular campos de distribuciones sencillas por superposición, mientras que Gauss los obtiene de forma casi inmediata cuando hay simetría, relacionando el flujo con la carga encerrada. El potencial es un escalar y simplifica los cálculos de energía y trabajo; su gradiente recupera el campo. El dipolo ilustra el comportamiento de un sistema neutro en un campo externo, con par y energía que dependen de la orientación.

**Ideas clave**

1. $\vec E$ es un campo vectorial; $V$ es escalar y $\vec E=-\nabla V$.
2. Gauss solo resulta práctico con simetría; el flujo depende únicamente de $Q_{\text{enc}}$.
3. En un conductor en equilibrio: $E=0$ en el interior, carga en la superficie y $V$ constante.
4. El potencial de una carga puntual es $V=kQ/r$; la energía de un par es $U=kq_1q_2/r$.
5. Un dipolo en campo uniforme sufre par $\vec\tau=\vec p\times\vec E$ y tiene $U=-\vec p\cdot\vec E$.
