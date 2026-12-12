---
title: "Resumen · Tema 1: Derivación de funciones de una variable"
type: "resumen"
tema: "Tema 1: Derivación de funciones de una variable"
---

# Tema 1 · Derivación de funciones de una variable

## Resumen práctico

**Definición.** $f$ es derivable en $x_0$ si existe y es finito

$$f'(x_0)=\lim_{x\to x_0}\frac{f(x)-f(x_0)}{x-x_0}=\lim_{h\to 0}\frac{f(x_0+h)-f(x_0)}{h}.$$

La derivada es la pendiente de la recta tangente: $y=f(x_0)+f'(x_0)(x-x_0)$. Ser derivable implica ser continua, pero el recíproco es falso ($|x|$ en $0$).

**Derivadas inmediatas.**

| $f(x)$ | $f'(x)$ |
|---|---|
| $x^n$ | $n\,x^{n-1}$ |
| $e^x$ | $e^x$ |
| $a^x$ | $a^x\ln a$ |
| $\ln x$ | $1/x$ |
| $\log_a x$ | $1/(x\ln a)$ |
| $\operatorname{sen} x$ | $\cos x$ |
| $\cos x$ | $-\operatorname{sen} x$ |
| $\operatorname{tg} x$ | $1/\cos^2 x$ |
| $\arcsen x$ | $1/\sqrt{1-x^2}$ |
| $\arccos x$ | $-1/\sqrt{1-x^2}$ |
| $\arctg x$ | $1/(1+x^2)$ |
| $\senh x,\ \cosh x$ | $\cosh x,\ \senh x$ |

**Reglas de derivación.** $(f\pm g)'=f'\pm g'$; $(f\,g)'=f'g+fg'$; $\left(\dfrac{f}{g}\right)'=\dfrac{f'g-fg'}{g^2}$; $(g\circ f)'(x)=g'(f(x))\,f'(x)$.

**Derivación implícita.** Para $F(x,y)=0$: (1) derivar ambos miembros respecto de $x$ recordando que $y=y(x)$, de modo que cada $y$ genera un factor $y'$; (2) despejar $y'$; (3) evaluar en el punto. Ejemplo: $2x^2+y^2=4\Rightarrow 4x+2yy'=0\Rightarrow y'=-2x/y$.

**Potencia con base y exponente variables.** Se usa $f(x)^{g(x)}=e^{g(x)\ln f(x)}$:

$$\left(f^g\right)'=f^g\left(g'\ln f+g\,\frac{f'}{f}\right).$$

**Función inversa.** Si $f'(x_0)\neq 0$, entonces $\left(f^{-1}\right)'(y_0)=\dfrac{1}{f'(x_0)}$ con $y_0=f(x_0)$.

**Monotonía y extremos.** $f'>0\Rightarrow$ estrictamente creciente; $f'<0\Rightarrow$ estrictamente decreciente. En un punto crítico $f'(x_0)=0$: si $f'$ pasa de $+$ a $-$ hay máximo local; de $-$ a $+$, mínimo local; si no cambia de signo, no hay extremo. Criterio de la segunda derivada: $f''(x_0)<0$ máximo local, $f''(x_0)>0$ mínimo local, $f''(x_0)=0$ no decide.

**Curvatura.** $f''\ge 0$ convexa, $f''\le 0$ cóncava; hay punto de inflexión donde cambia la convexidad y, si $f''$ existe, $f''(x_0)=0$.

**Extremos globales en $[a,b]$.** Candidatos: puntos críticos interiores, puntos donde no existe $f'$ y los extremos $a$, $b$. Se evalúa $f$ en todos y se compara. Si el dominio no es cerrado y acotado, se añade el estudio de los límites en la frontera.

**Rolle y valor medio.** Con $f$ continua en $[a,b]$ y derivable en $(a,b)$: Rolle ($f(a)=f(b)$) asegura $f'(c)=0$; el TVM asegura $f(b)-f(a)=f'(c)(b-a)$.

**Errores frecuentes.**

1. Olvidar la derivada interna de la cadena: $(\operatorname{sen} x^2)'=2x\cos x^2$, no $\cos x^2$.
2. Confundir $f'(x_0)=0$ con extremo: $f(x)=x^3$ cumple $f'(0)=0$ y no tiene extremo en $0$.
3. Creer que $f''(x_0)=0$ implica inflexión: $f(x)=x^4$ tiene $f''(0)=0$ y es convexa en todo $\mathbb{R}$.
4. En optimización, olvidar los extremos del intervalo o los puntos de no derivabilidad.

## Gran resumen del tema

El tema formaliza la derivada como límite del cociente incremental y la interpreta como pendiente de la recta tangente.
Derivar implica suavidad: toda función derivable es continua, pero existen funciones continuas sin derivada en puntos angulosos, cúspides o con tangente vertical.
El cálculo práctico se apoya en la tabla de derivadas inmediatas y en las reglas de suma, producto, cociente y cadena.
La derivación implícita permite obtener $y'$ de una curva $F(x,y)=0$ sin despejar $y$, y el teorema de la función inversa relaciona las pendientes de $f$ y $f^{-1}$.
La monotonía se decide por el signo de $f'$ y la curvatura por el signo de $f''$.
Los extremos locales se buscan entre los puntos críticos y los puntos de no derivabilidad, y se clasifican con la primera o la segunda derivada.
En intervalos compactos, el teorema de Weierstrass garantiza extremos globales, que se localizan comparando candidatos interiores, frontera y extremos.
Rolle y el teorema del valor medio conectan el valor de la función con el de su derivada en un punto intermedio.
Todo ello sustenta los problemas de optimización: traducir el enunciado a una función de una variable, buscar candidatos y justificar cuál es el máximo o el mínimo.

**Ideas clave**

- Derivar es linealizar: la tangente es la mejor aproximación lineal local.
- La regla de la cadena es la herramienta central y la fuente más habitual de errores.
- $f'$ describe crecimiento y extremos; $f''$ describe curvatura e inflexiones.
- Un punto crítico no es necesariamente un extremo, y un extremo puede no ser punto crítico.
- En un compacto, el máximo y el mínimo globales existen y se buscan también en la frontera.
