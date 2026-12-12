---
title: "Resumen · Tema 4: Corriente continua, mallas, Thévenin/Norton y circuitos RC"
type: "resumen"
tema: "Tema 4: Corriente continua, mallas, Thévenin/Norton y circuitos RC"
---

# Tema 4 · Corriente continua, mallas, Thévenin/Norton y circuitos RC

## Resumen práctico

**Corriente y resistencia.** $I=\dfrac{dQ}{dt}=nqAv_d$ (amperios, A). La resistencia de un conductor homogéneo es
$$R=\rho\frac{L}{A}\quad(\Omega),$$
con $\rho$ la resistividad del material ($\Omega\cdot\text{m}$). La ley de Ohm y la potencia:
$$V=IR,\qquad P=VI=I^2R=\frac{V^2}{R}.$$

**Generadores.** Una fuente de fem $\varepsilon$ y resistencia interna $r$ da
$$I=\frac{\varepsilon}{R+r},\qquad V_{\text{bornes}}=\varepsilon-Ir.$$
Con un receptor de fem $\varepsilon'$ y resistencia $r'$:
$$I=\frac{\varepsilon-\varepsilon'}{R+r+r'}.$$
Rendimiento de la fuente: $\eta=V_{\text{bornes}}/\varepsilon$.

**Kirchhoff y mallas.**

- Nudos: $\sum I_{\text{entran}}=\sum I_{\text{salen}}$.
- Mallas: $\sum \Delta V=0$ a lo largo de un lazo cerrado.

Método de mallas: asignar una corriente a cada malla, recorrer en un sentido fijo, escribir cada caída como $RI$ (positiva si va en el sentido de la corriente) y cada fem como positiva al pasar de $-$ a $+$. Los elementos compartidos llevan $I_1-I_2$. Resolver el sistema y comprobar la potencia: $\sum P_{\text{fuentes}}=\sum I^2R$.

**Thévenin y Norton.** Cualquier red lineal vista desde dos terminales equivale a:

- **Thévenin:** $V_{th}$ (tensión en circuito abierto) en serie con $R_{th}$.
- **Norton:** $I_N$ (corriente en cortocircuito) en paralelo con $R_N=R_{th}$.

Relaciones: $V_{th}=I_NR_{th}$ e $I_N=V_{th}/R_{th}$. Para $R_{th}$ se anulan las fuentes independientes: las de tensión se cortocircuitan y las de corriente se abren. **Máxima transferencia de potencia:** $R_L=R_{th}$, con $P_{\max}=\dfrac{V_{th}^2}{4R_{th}}$.

**Circuito RC.** Con $\tau=RC$ (segundos):

- Carga: $q(t)=Q\left(1-e^{-t/\tau}\right)$, $i(t)=\dfrac{\varepsilon}{R}e^{-t/\tau}$, $Q=C\varepsilon$.
- Descarga: $q(t)=Qe^{-t/\tau}$, $i(t)=-\dfrac{Q}{RC}e^{-t/\tau}$.

En $t=\tau$ se alcanza el $63{,}2\,\%$ del valor final; en $t=5\tau$, el $99{,}3\,\%$. Para el $90\,\%$: $t=\tau\ln 10\approx2{,}30\tau$.

**Procedimiento típico**

1. Simplificar resistencias en serie y paralelo; si no es posible, aplicar mallas o nudos.
2. Resolver corrientes y tensiones con signos coherentes.
3. Para Thévenin: abrir la carga, hallar $V_{oc}$; apagar fuentes y calcular $R_{eq}$ desde los terminales.
4. Para RC: identificar si carga o descarga, calcular $\tau$ y $Q$, y sustituir en la exponencial.
5. Verificar unidades y balance de potencia.

**Errores frecuentes**

- Cambiar el signo de una fem al recorrer la malla en sentido contrario.
- Olvidar la resistencia interna del generador o del receptor.
- Calcular $R_{th}$ con las fuentes activas (hay que anularlas).
- Usar $L/R$ en lugar de $RC$ para la constante de tiempo.
- Confundir la corriente de cortocircuito $I_N$ con la corriente de carga.

## Gran resumen del tema

La corriente continua se describe con tres magnitudes ligadas por la ley de Ohm: tensión, corriente y resistencia. La potencia disipada y el balance energético permiten comprobar cualquier solución. Para redes no reducibles se emplean las leyes de Kirchhoff, y el método de mallas convierte el problema en un sistema lineal de ecuaciones. Los equivalentes de Thévenin y Norton simplifican una red compleja a dos elementos, muy útiles para estudiar la carga y la máxima transferencia de potencia. Los circuitos RC introducen el comportamiento transitorio: la carga y la corriente evolucionan exponencialmente con constante de tiempo $\tau=RC$, aproximándose asintóticamente al régimen estacionario.

**Ideas clave**

1. $V=IR$ y $P=I^2R=V^2/R$ son la base de todo el análisis.
2. En mallas, la convención de signos debe mantenerse en todo el recorrido.
3. Thévenin: $V_{th}$ en abierto y $R_{th}$ con fuentes anuladas; Norton es su dual.
4. La máxima potencia en la carga se logra con $R_L=R_{th}$ y vale $V_{th}^2/(4R_{th})$.
5. En RC, $\tau=RC$; tras $\tau$ se alcanza el $63\,\%$ y tras $5\tau$ prácticamente el régimen permanente.
