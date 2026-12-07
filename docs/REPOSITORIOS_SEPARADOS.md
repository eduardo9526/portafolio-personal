# Propuesta: repositorios separados para frontend y backend

La pauta pide **un enlace público de GitHub para el frontend y otro para el backend**.
Hoy ambos viven en un solo repositorio (`eduardo9526/portafolio-personal`, carpetas `frontend/` y `backend/`).

> Esta es una **propuesta**: no se ha creado ningún repositorio. Los pasos que crean repositorios o hacen push
> los debe ejecutar el equipo (o pedirlos explícitamente).

## Algo a tener en cuenta sobre el historial

El repositorio tiene dos etapas:
1. **Hasta el commit `129f58a`**: el frontend estaba en la **raíz** (`src/`, `package.json`...). Aquí están los commits de
   los integrantes que crearon el frontend original.
2. **Desde `4985447`**: el código se movió a `frontend/` y se agregó `backend/`.

Por eso, `git subtree split --prefix=frontend` **pierde la primera etapa**: se probó en una copia y la rama resultante
tuvo solo 14 commits y perdió a los autores de la primera etapa. Para el indicador IE1.3
(repositorio colaborativo) conviene conservar todo el historial del frontend.

## Propuesta

### Frontend: copia completa del historial + un commit que quita lo que no corresponde

Conserva **todos** los commits y autores originales.

```powershell
git clone https://github.com/eduardo9526/portafolio-personal.git portafolio-frontend
cd portafolio-frontend
git rm -r backend database 1-iniciar-backend.bat
git commit -m "Separa el frontend en su propio repositorio"
git remote set-url origin https://github.com/<cuenta>/portafolio-frontend.git
git push -u origin main
```

(Opcional: mover el contenido de `frontend/` a la raíz con `git mv` en un segundo commit; el historial se mantiene.)

### Backend: `git subtree split` (el backend siempre estuvo en `backend/`)

```powershell
cd C:\Users\Diego\Desktop\portafolio-personal
git switch main          # después de integrar mejoras-eft
git subtree split --prefix=backend -b solo-backend
git push https://github.com/<cuenta>/portafolio-backend.git solo-backend:main
```

La rama `solo-backend` queda con el código de `backend/` en la raíz y con los commits que lo modificaron
(7 commits en la prueba hecha sobre `mejoras-eft`). Luego se agrega en ese repositorio un commit con
`database/portafolio.sql`, `1-iniciar-backend.bat` (ajustando el `cd`) y su README.

### Repositorios en GitHub
- Crear `portafolio-frontend` y `portafolio-backend` públicos y **vacíos** (sin README inicial).
- [COMPLETAR: en qué cuenta se crean (la de un integrante o una organización del equipo) y agregar a los integrantes como colaboradores.]

### Qué va en cada repositorio

| Archivo actual | Repositorio frontend | Repositorio backend |
|---|---|---|
| `README.md` | Instalación, `npm test`, `VITE_API_URL`, enlace al backend | Laragon, `JWT_SECRET`, `mvn test`, Swagger, enlace al frontend |
| `2-iniciar-frontend.bat`, `4-grabar-video.bat` | ✅ | – |
| `1-iniciar-backend.bat`, `database/portafolio.sql` | – | ✅ |
| `3-ejecutar-pruebas.bat` | parte frontend | parte backend |
| `docs/` | Cobertura de testing, Manual de usuario, capturas | ERS, Documentación de APIs, APIs e integración |

### Repositorio original
Se puede mantener `portafolio-personal` como repositorio integrado y mencionarlo en la entrega,
o archivarlo en GitHub (*Settings → Archive*) cuando los dos nuevos estén listos.
