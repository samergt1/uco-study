---
title: "Resumen · Tema 2: Funciones, paso por valor/referencia y recursividad"
type: "resumen"
tema: "Tema 2: Funciones, paso por valor/referencia y recursividad"
---

# Tema 2 · Funciones, paso por valor/referencia y recursividad

## Resumen práctico

Una función encapsula un cálculo reutilizable. Su forma general es:

```c
tipo_devuelto nombre(tipo1 p1, tipo2 p2) {
    // cuerpo
    return valor;   // obligatorio si el tipo no es void
}
```

Si se define después de `main`, hay que declarar su **prototipo** antes:

```c
#include <stdio.h>

int suma(int a, int b);   // prototipo

int main(void) {
    printf("%d\n", suma(2, 3));
    return 0;
}

int suma(int a, int b) {
    return a + b;
}
```

Una función `void` no devuelve nada y se invoca como sentencia: `saluda("Ana");`.

### Paso por valor

En C **todo argumento se pasa por valor**: la función recibe una copia. Modificar el parámetro no altera la variable original.

```c
void intentaCambiar(int x) {
    x = 99;              // cambia solo la copia local
}

int a = 5;
intentaCambiar(a);       // a sigue valiendo 5
```

### Paso por referencia (simulado con punteros)

Se pasa la dirección con `&` y la función recibe un puntero; dentro se accede al contenido con `*`.

```c
void intercambiar(int *a, int *b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}

int x = 1, y = 2;
intercambiar(&x, &y);    // ahora x = 2, y = 1
```

El mismo mecanismo permite devolver varios resultados:

```c
void dividir(int a, int b, int *cociente, int *resto) {
    *cociente = a / b;
    *resto    = a % b;
}

int c, r;
dividir(17, 5, &c, &r);  // c = 3, r = 2 (llamar solo si b != 0)
```

Distinguir bien: en la declaración `int *p`, el `*` forma parte del tipo (puntero); en una expresión, `*p` desreferencia y `&x` obtiene la dirección.

### Vectores como parámetros

Un vector **decae a puntero** a su primer elemento, así que los cambios en `v[i]` sí afectan al original. Pero se pierde el tamaño: hay que pasarlo aparte.

```c
void sumarUno(int v[], int n) {
    for (int i = 0; i < n; i++) {
        v[i] += 1;
    }
}
```

Dentro de esa función `sizeof(v)` devuelve el tamaño de un puntero (8 bytes en 64 bits), **no** el del array.

### Recursividad

Una función recursiva se llama a sí misma y necesita siempre dos piezas: **caso base** (detiene la recursión) y **caso recursivo** que avanza hacia la base.

```c
int factorial(int n) {
    if (n <= 1) return 1;        // caso base
    return n * factorial(n - 1); // avanza hacia la base
}

int sumaDigitos(int n) {
    if (n < 10) return n;
    return n % 10 + sumaDigitos(n / 10);
}
```

Para trazar, despliega llamadas y resuelve de dentro hacia fuera: `factorial(4) = 4 * 3 * 2 * 1 = 24`.

```c
int fib(int n) {                 // correcta pero exponencial
    if (n <= 1) return n;
    return fib(n - 1) + fib(n - 2);
}
```

### Errores típicos

1. Llamar a una función definida después de `main` sin prototipo.
2. Olvidar el `return` en una función que no es `void`.
3. Creer que el paso por valor modifica la variable del `main`.
4. En `intercambiar`, intercambiar los punteros (`a = b`) en vez de los contenidos (`*a = *b`).
5. Llamar a una función de referencia sin `&`, o desreferenciar un puntero sin inicializar.
6. Caso base ausente, incorrecto o que no se alcanza (por ejemplo, llamar con `n + 1`).
7. No pasar el tamaño del vector a la función.
8. Devolver la dirección de una variable local, que deja de existir al terminar.
9. Usar recursión doble (Fibonacci) para valores grandes: el coste crece exponencialmente.

## Gran resumen del tema

Las funciones dividen un programa en piezas pequeñas, verificables y reutilizables. En C se declaran con prototipo antes de usarse y se definen una sola vez. El paso de parámetros es siempre **por valor**: la función trabaja con copias, lo que protege los datos originales pero impide modificarlos. Para simular el paso por referencia se pasa la dirección (`&x`) y se recibe un puntero (`int *p`), accediendo al valor con `*p`; así funcionan `intercambiar` o las funciones que devuelven varios resultados. Los vectores son la excepción aparente: decaen a puntero y sus elementos sí se modifican, pero su tamaño se pierde y debe pasarse como parámetro. La recursividad resuelve problemas dividiéndolos en versiones más pequeñas del mismo problema; exige un caso base y una progresión que lo alcance, y suele ser elegante pero costosa si se repiten subproblemas.

**5 ideas clave:**

- En C el paso por defecto es por valor: se copia el argumento.
- La "referencia" se simula con `&` en la llamada y `*` en la función.
- Un vector pasado a una función modifica el original, pero pierde su tamaño.
- Toda recursión necesita caso base y acercarse a él en cada llamada.
- Trazar la pila de llamadas es la forma segura de resolver ejercicios de recursión.
