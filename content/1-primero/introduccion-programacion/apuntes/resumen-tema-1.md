---
title: "Resumen · Tema 1: Variables, expresiones y estructuras de control"
type: "resumen"
tema: "Tema 1: Variables, expresiones y estructuras de control"
---

# Tema 1 · Variables, expresiones y estructuras de control

## Resumen práctico

Todo programa en C arranca en `main`, que devuelve un `int` al sistema operativo (`return 0` indica ejecución correcta). Las variables se declaran antes de usarse y las funciones necesitan un prototipo o definición previa.

| Tipo | Tamaño típico | `printf` | `scanf` | Uso |
|---|---|---|---|---|
| `int` | 4 bytes | `%d` | `%d` | Enteros |
| `unsigned int` | 4 bytes | `%u` | `%u` | Solo no negativos |
| `float` | 4 bytes | `%f` | `%f` | Reales (precisión simple) |
| `double` | 8 bytes | `%f` / `%lf` | `%lf` | Reales (precisión doble) |
| `char` | 1 byte | `%c` | `%c` | Un carácter |
| `bool` (`<stdbool.h>`) | 1 byte | `%d` | — | `true` / `false` |

```c
#include <stdio.h>
#include <stdbool.h>

int main(void) {
    int edad = 20;
    double nota = 7.45;
    char inicial = 'A';
    bool aprobado = nota >= 5.0;
    const double PI = 3.14159;   // constante: no se puede reasignar
    printf("%c tiene %d años y %.2f de nota\n", inicial, edad, nota);
    return 0;
}
```

Una variable local **sin inicializar contiene basura**, no cero. `scanf` exige la dirección con `&` y devuelve cuántos datos leyó; comprobarlo evita trabajar con valores inválidos:

```c
int n;
printf("Número: ");
if (scanf("%d", &n) != 1) {
    printf("Entrada no válida\n");
    return 1;
}
```

Con `%c` conviene escribir `scanf(" %c", &c)`: el espacio inicial salta el `'\n'` que queda pendiente de la lectura anterior.

### Operadores (de mayor a menor precedencia)

| Nivel | Operadores | Ejemplo |
|---|---|---|
| 1 | `()` | `(a + b) * c` |
| 2 | `! ++ --` (unarios), cast | `(double)a` |
| 3 | `* / %` | `a * b / 2` |
| 4 | `+ -` | `a - b` |
| 5 | `< <= > >=` | `a < b` |
| 6 | `== !=` | `a == 0` |
| 7 | `&&` | `a > 0 && a < 10` |
| 8 | `\|\|` | `a == 0 \|\| b == 0` |
| 9 | `?:` | `a > b ? a : b` |
| 10 | `= += -= *= /= %=` | `suma += v` |

`&&` y `||` son de **cortocircuito**: si el primer operando decide el resultado, el segundo no se evalúa. Aun así, no mezcles asignaciones e incrementos dentro de una expresión: `i++` y `++i` valen lo mismo como sentencia aislada, pero su efecto lateral dentro de una expresión es una fuente clásica de errores.

```c
int a = 7, b = 2;
printf("%d\n", a / b);            // 3  división entera, trunca hacia cero
printf("%d\n", a % b);            // 1  resto; % solo admite enteros
printf("%.2f\n", (double)a / b);  // 3.50
```

### Estructuras de control

```c
if (nota >= 9)        printf("Sobresaliente\n");
else if (nota >= 7)   printf("Notable\n");
else                  printf("Aprobado o suspenso\n");

switch (opcion) {
    case 1: printf("Sumar\n");    break;
    case 2: printf("Restar\n");   break;
    default: printf("Opción no válida\n");
}
```

Sin `break` se ejecutan los casos siguientes (*fall-through*). `switch` solo compara enteros o `char` con casos constantes.

```c
int suma = 0;
for (int i = 1; i <= n; i++) suma += i;   // 1+2+...+n

while (x > 0) { contador++; x /= 10; }     // nº de dígitos de x

do { leerOpcion(); } while (opcion != 0);  // se ejecuta al menos una vez
```

Patrones habituales: acumulador (`suma += v`), contador (`cont++`), máximo (`if (v > max) max = v`) y bandera (`encontrado = true`). Para primalidad basta probar divisores hasta $\sqrt{n}$:

```c
int esPrimo(int n) {
    if (n < 2) return 0;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return 0;
    return 1;
}
```

### Errores típicos

1. Confundir `=` (asignación) con `==` (comparación).
2. División entera inesperada: `7 / 2` es `3`; usa `(double)` o un literal real.
3. Off-by-one: recorrer con `i <= n` cuando hay exactamente `n` elementos.
4. Olvidar `&` en `scanf` o no comprobar su valor de retorno.
5. Poner `;` después de `if`, `for` o `while`, dejando el cuerpo vacío.
6. No actualizar la variable del bucle y provocar un bucle infinito.
7. Usar una variable sin inicializar o comparar `float` con `==`.
8. Desbordamiento de `int` al acumular valores grandes.

## Gran resumen del tema

El Tema 1 cubre la base de cualquier programa: tipos de datos, expresiones y control de flujo. En C cada variable tiene un tipo fijo que determina su tamaño, su rango y el especificador de formato que usa `printf`/`scanf`. Las expresiones respetan una precedencia estricta y, cuando ambos operandos son enteros, la división trunca y el resto se obtiene con `%`. La entrada de datos se hace con `scanf`, comprobando siempre su valor de retorno y recordando el `&`; la salida, con `printf`. Las estructuras de control (`if`/`else`, `switch`, `while`, `do-while`, `for`) permiten expresar decisiones y repeticiones, y los mismos patrones (contador, acumulador, máximo, bandera) reaparecen en todos los temas siguientes.

**5 ideas clave:**

- Cada tipo tiene su formato: `%d`, `%f`/`%lf`, `%c`, `%u`; un formato incorrecto produce resultados basura.
- `int / int` es división entera; convierte a `double` si necesitas decimales.
- `scanf` requiere `&`, y su retorno indica cuántos datos leyó correctamente.
- `switch` necesita `break`; `do-while` garantiza al menos una ejecución.
- El off-by-one (`<` frente a `<=`) y el `=` frente a `==` son los fallos más frecuentes en examen.
