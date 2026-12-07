---
title: "Misceláneo C/C++: argumentos de main, defines y compilación condicional"
type: "temario"
tema: "Tema: Misceláneo de C/C++"
author: "Rafael Muñoz Salinas · Universidad de Córdoba"
original: "/materiales/1-primero/introduccion-programacion/temario/10_Miscelaneo.pdf"
---

# Misceláneo C/C++

## 1. Argumentos de un programa

Al ejecutar un programa desde la terminal podemos pasarle argumentos:

```cpp
int main(int argc, char **argv) {
    cout << "argc=" << argc << endl;
    for (int i = 0; i < argc; i++)
        cout << "argv[" << i << "]=" << argv[i] << endl;
    return 0;
}
```

- `argc` es el número de argumentos.
- `argv` es un vector de cadenas (`char*`).
- `argv[0]` es siempre el nombre del ejecutable; los demás son los argumentos escritos.

Ejemplo de uso:

```bash
./test hola adios
# argc = 3
# argv[0] = ./test, argv[1] = hola, argv[2] = adios
```

Para convertir un argumento a número se usan `stoi` (int), `stof` (float), etc.:

```cpp
float peso = stof(argv[1]);
float altura = stof(argv[2]);
```

### Ejercicios propuestos

1. Programa que reciba tres parámetros, calcule su media y la imprima.
2. Programa que calcule la media de todos los parámetros recibidos por línea de comandos.

## 2. Defines

La directiva `#define` crea constantes simbólicas que se sustituyen antes de compilar:

```cpp
#define TAM_V 50
#define PI 3.141516

int v[TAM_V];
float area = radio * radio * PI;
```

Una macro **no es una variable**: no se puede reasignar (`TAM_V = 21;` daría error).

## 3. Compilación condicional

Permite compilar distintas partes del código según el sistema o la configuración:

```cpp
#ifdef __linux__
void imprimeMensaje() { cout << "Hola, version de Linux" << endl; }
#else
void imprimeMensaje() { cout << "Hola, version de Windows" << endl; }
#endif
```

Directivas habituales: `#ifdef`, `#ifndef`, `#if`, `#else`, `#elif`, `#endif`.
Se usan, por ejemplo, para incluir cabeceras distintas según el sistema operativo o para evitar dobles inclusiones:

```cpp
#ifndef MI_CABECERA_H
#define MI_CABECERA_H
// contenido
#endif
```
