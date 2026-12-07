---
title: "Examen Febrero 2026 - Introducción a la Programación (Resuelto)"
type: "examen"
tema: "Tema 3: Vectores, matrices y cadenas de caracteres"
year: "2025-2026"
convocatoria: "Febrero 2026"
author: "Recopilación EPSC UCO"
---

# Examen Febrero 2026 · Introducción a la Programación

Recopilación de los **10 ejercicios del examen de Febrero 2026** (usando sintaxis C++ vista en clase: `string`, `bool`, vectores, matrices y `struct`).

---

## 1. Ordenar vector: pares primero y luego impares
```cpp
void ordenaParesImpares(int v[], int n) {
    int izq = 0, der = n - 1;
    while (izq < der) {
        while (izq < der && v[izq] % 2 == 0) izq++;
        while (izq < der && v[der] % 2 != 0) der--;
        if (izq < der) {
            int aux = v[izq];
            v[izq] = v[der];
            v[der] = aux;
        }
    }
}
```

## 2. Ordenar vector ascendente (y descendente)
```cpp
void ordena(int v[], int n) {
    for (int i = 0; i < n - 1; i++) {
        for (int j = 0; j < n - 1 - i; j++) {
            if (v[j] > v[j + 1]) { // Cambiar > por < para descendente
                int aux = v[j];
                v[j] = v[j + 1];
                v[j + 1] = aux;
            }
        }
    }
}
```

## 3. Contar dígitos en una cadena
```cpp
int cuentadigitos(string cad) {
    int cont = 0;
    for (size_t i = 0; i < cad.size(); i++) {
        if (cad[i] >= '0' && cad[i] <= '9') cont++;
    }
    return cont;
}
```

## 4. Comprobar si una cadena es palíndromo
```cpp
bool espalindromo(string cad) {
    int i = 0, j = (int)cad.size() - 1;
    while (i < j) {
        if (cad[i] != cad[j]) return false;
        i++;
        j--;
    }
    return true;
}
```

## 5. Media de un vector `float`
```cpp
float media(float v[], int n) {
    if (n <= 0) return 0.0f;
    float suma = 0.0f;
    for (int i = 0; i < n; i++) suma += v[i];
    return suma / n;
}
```

## 6. Operación matricial $MD = MA \cdot MB + MC$ (6×6)
```cpp
void mat_mul_sum(int ma[6][6], int mb[6][6], int mc[6][6], int md[6][6]) {
    for (int i = 0; i < 6; i++) {
        for (int j = 0; j < 6; j++) {
            int suma = 0;
            for (int k = 0; k < 6; k++) {
                suma += ma[i][k] * mb[k][j];
            }
            md[i][j] = suma + mc[i][j];
        }
    }
}
```

## 7. Clasificar tipo de triángulo (`int tipo_triangulo`)
```cpp
// Devuelve: 0 = no válido, 1 = equilátero, 2 = isósceles, 3 = escaleno
int tipo_triangulo(int l1, int l2, int l3) {
    if (l1 + l2 <= l3 || l1 + l3 <= l2 || l2 + l3 <= l1) return 0;
    if (l1 == l2 && l2 == l3) return 1;
    if (l1 == l2 || l1 == l3 || l2 == l3) return 2;
    return 3;
}
```

## 8. Estructura `Empleado` y filtrado (salario > 2000 y antigüedad >= 5)
```cpp
struct Empleado {
    string nombre;
    double salario;
    int antiguedad;
};

int filtrarEmpleados(Empleado e[], int n, int pos[]) {
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (e[i].salario > 2000.0 && e[i].antiguedad >= 5) {
            pos[k++] = i;
        }
    }
    return k;
}
```

## 9. Número perfecto (`bool esperfecto(int n)`)
```cpp
bool esperfecto(int n) {
    if (n <= 1) return false;
    int suma = 0;
    for (int d = 1; d <= n / 2; d++) {
        if (n % d == 0) suma += d;
    }
    return suma == n;
}
```

## 10. Exclusión de dos vectores en `v3` (elementos no compartidos)
```cpp
int vect_exclusion(int v1[], int n1, int v2[], int n2, int v3[]) {
    int k = 0;
    for (int i = 0; i < n1; i++) {
        bool esta = false;
        for (int j = 0; j < n2; j++) {
            if (v1[i] == v2[j]) { esta = true; break; }
        }
        if (!esta) v3[k++] = v1[i];
    }
    for (int j = 0; j < n2; j++) {
        bool esta = false;
        for (int i = 0; i < n1; i++) {
            if (v2[j] == v1[i]) { esta = true; break; }
        }
        if (!esta) v3[k++] = v2[j];
    }
    return k;
}
```
