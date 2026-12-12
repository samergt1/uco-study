---
title: "Resumen · Tema 3: Condensadores, capacidad y energía electrostática"
type: "resumen"
tema: "Tema 3: Condensadores, capacidad y energía electrostática"
---

# Tema 3 · Condensadores, capacidad y energía electrostática

## Resumen práctico

Un **condensador** almacena carga: dos conductores con cargas $+Q$ y $-Q$ y una diferencia de potencial $V$. Su **capacidad** es
$$C=\frac{Q}{V},$$
medida en faradios (F); en la práctica se usan $\mu\text{F}=10^{-6}\,\text{F}$ y $\text{pF}=10^{-12}\,\text{F}$. La capacidad depende solo de la geometría y del dieléctrico, no de $Q$ ni de $V$.

**Capacidades de referencia**

| Geometría | Capacidad |
|---|---|
| Placas planas paralelas, área $A$, separación $d$ | $C=\dfrac{\varepsilon_0\varepsilon_r A}{d}$ |
| Cilíndrico, radios $a<b$, longitud $L$ | $C=\dfrac{2\pi\varepsilon_0\varepsilon_r L}{\ln(b/a)}$ |
| Esférico, radios $a<b$ | $C=\dfrac{4\pi\varepsilon_0\varepsilon_r ab}{b-a}$ |
| Esfera aislada de radio $R$ | $C=4\pi\varepsilon_0\varepsilon_r R$ |

$\varepsilon_r$ es la permitividad relativa del dieléctrico ($\varepsilon_r=1$ en el vacío).

**Asociaciones**

- **Serie:** $\dfrac{1}{C_{\text{eq}}}=\displaystyle\sum_i\frac{1}{C_i}$. Todos los condensadores en serie tienen **la misma carga** $Q$ y tensiones que suman $V$.
- **Paralelo:** $C_{\text{eq}}=\displaystyle\sum_i C_i$. Todos tienen **la misma tensión** $V$ y cargas que suman $Q$.

**Energía almacenada**
$$U=\frac12 QV=\frac12 CV^2=\frac{Q^2}{2C}.$$
Densidad volumétrica de energía: $u=\dfrac12\varepsilon_0\varepsilon_r E^2=\dfrac12\vec E\cdot\vec D$.

**Dieléctrico.** Si se introduce con el condensador **aislado** ($Q$ constante): $C'=\varepsilon_r C$, $V'=V/\varepsilon_r$, $E'=E/\varepsilon_r$ y $U'=U/\varepsilon_r$. Si está **conectado a la batería** ($V$ constante): $Q'=\varepsilon_r Q$, $C'=\varepsilon_r C$ y $U'=\varepsilon_r U$; el campo $E=V/d$ no cambia.

**Procedimiento típico**

1. Dibujar el circuito y etiquetar nodos para distinguir serie y paralelo.
2. Reducir por bloques hasta $C_{\text{eq}}$.
3. Calcular la carga total $Q=C_{\text{eq}}V$ y volver hacia atrás: en serie se reparte la misma $Q$; en paralelo, la misma $V$.
4. Comprobar que las tensiones de cada rama suman la total y que las cargas se conservan en los nodos.
5. Para energía o dieléctricos, decidir primero si $Q$ o $V$ permanecen constantes.

**Ejemplo tipo examen.** Un condensador de $40\ \mu\text{F}$ está en paralelo con una rama formada por tres condensadores de $30\ \mu\text{F}$ en serie, a $1000\ \text{V}$. La rama serie vale $10\ \mu\text{F}$, luego $C_{\text{eq}}=40+10=50\ \mu\text{F}$. El de $40\ \mu\text{F}$ soporta $1000\ \text{V}$ y almacena $40\ \text{mC}$; la rama serie almacena $10\ \text{mC}$ y cada $30\ \mu\text{F}$ queda a $333\ \text{V}$.

**Errores frecuentes**

- Intercambiar las reglas de serie y paralelo con las de resistencias.
- Suponer que en serie cada condensador tiene la tensión total (tienen la misma carga, no la misma tensión).
- Olvidar el factor $\varepsilon_r$ al introducir un dieléctrico.
- Usar $U=\frac12CV^2$ sin comprobar si $V$ cambia tras insertar el dieléctrico.
- Mezclar unidades: pasar $\mu\text{F}$ a F antes de operar.

## Gran resumen del tema

La capacidad mide la carga que un sistema de conductores puede almacenar por unidad de voltaje y depende exclusivamente de la geometría y del medio. Los condensadores se combinan con reglas opuestas a las de las resistencias: en serie comparten carga y en paralelo comparten tensión. La energía electrostática se almacena en el campo entre las placas y puede expresarse mediante $Q$, $C$ o $V$; su densidad es proporcional a $E^2$. La introducción de un dieléctrico siempre aumenta la capacidad, pero sus efectos sobre $V$, $Q$, $E$ y $U$ dependen de si el condensador está aislado o conectado a la fuente. El método práctico consiste en reducir el circuito, calcular la carga total y reconstruir tensiones y cargas rama a rama.

**Ideas clave**

1. $C=Q/V$ es geométrica; no depende de la carga aplicada.
2. En serie: misma $Q$ y $\sum V_i=V$; en paralelo: misma $V$ y $\sum Q_i=Q$.
3. La energía se puede escribir como $\frac12CV^2$, $\frac12QV$ o $Q^2/(2C)$.
4. Un dieléctrico multiplica $C$ por $\varepsilon_r$; con $Q$ fijo reduce $V$, $E$ y $U$.
5. La densidad de energía $u=\frac12\varepsilon_0\varepsilon_rE^2$ liga el circuito con el campo eléctrico.
