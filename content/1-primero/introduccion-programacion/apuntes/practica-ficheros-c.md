---
title: "Práctica guiada: Lectura y escritura de ficheros de texto en C"
type: "practica"
tema: "Tema 4: Estructuras (struct) y ficheros de texto"
year: "2025-2026"
author: "Prácticas Rabanales"
---

# Patrón seguro para ficheros de texto en C (`fopen`, `fgets`, `fscanf`)

En las últimas prácticas de IP y las primeras de MP es obligatorio comprobar siempre que `fopen` no devuelve `NULL`:

```c
#include <stdio.h>
#include <stdlib.h>

typedef struct {
    char nombre[64];
    float nota;
} Alumno;

int main(void) {
    FILE *f = fopen("notas.txt", "r");
    if (f == NULL) {
        perror("Error al abrir notas.txt");
        return 1;
    }

    Alumno a;
    while (fscanf(f, "%63s %f", a.nombre, &a.nota) == 2) {
        printf("%s -> %.2f\n", a.nombre, a.nota);
    }

    fclose(f);
    return 0;
}
```

## Errores típicos en examen práctico
1. Usar `while (!feof(f))` — provoca leer la última línea dos veces. Comprueba siempre el retorno de `fscanf` o `fgets(...) != NULL`.
2. Olvidar `fclose(f)`.
3. Abrir en modo `"w"` cuando querías añadir al final (usa `"a"` para append).
