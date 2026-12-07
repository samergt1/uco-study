---
title: "Temario IP (C): Funciones, Paso por Referencia y Vectores"
type: "temario"
tema: "Tema 2: Funciones, paso por valor/referencia y recursividad"
year: "2025-2026"
author: "Apuntes 1º EPSC"
---

# Funciones y paso de parámetros en C

En **Introducción a la Programación (1C, UCO)** todo se programa en **C estándar**. La distinción clave que siempre cae en los tests y prácticas es cómo pasan los argumentos:

## 1. Paso por valor
La función recibe una **copia** del valor. Modificar el parámetro dentro de la función **no afecta** a la variable original en `main()`.

```c
void intentarCambiar(int x) {
    x = 99; // Solo cambia la copia local
}
```

## 2. Paso por referencia (simulado con punteros)
En C se pasa la **dirección de memoria** (`&variable`) y la función recibe un puntero (`int *p`), accediendo al contenido con `*p`:

```c
void intercambiar(int *a, int *b) {
    int aux = *a;
    *a = *b;
    *b = aux;
}
```

## 3. Vectores como parámetros
Un array en C **siempre decae a puntero a su primer elemento**. Por eso modificar `v[i]` dentro de una función **sí modifica el vector original**:

```c
void sumarUno(int v[], int n) {
    for (int i = 0; i < n; i++) {
        v[i] += 1;
    }
}
```

> **Ojo en examen:** `sizeof(v)` dentro de `sumarUno` devuelve el tamaño de un puntero (8 bytes en 64 bits), **no** el tamaño del array completo. Por eso siempre pasamos `int n` como segundo parámetro.
