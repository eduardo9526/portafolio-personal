# Repositorios separados: frontend y backend

La pauta pide **un enlace público de GitHub para el frontend y otro para el backend**. Se crearon el 06-12-2026:

| Proyecto | Repositorio público | Contenido |
|---|---|---|
| **Frontend** | https://github.com/Diego-munoz-hormazabal/portafolio-frontend | Carpeta `frontend/`, documentación, manual con capturas, scripts `2-`, `3-` y `4-*.bat` |
| **Backend** | https://github.com/Diego-munoz-hormazabal/portafolio-backend | Código Spring Boot en la raíz, `database/portafolio.sql`, documentación, scripts `1-` y `3-*.bat` |

El repositorio integrado original sigue en https://github.com/eduardo9526/portafolio-personal.

## Cómo se hizo (y por qué así)

El repositorio integrado tiene dos etapas:
1. **Hasta el commit `129f58a`**: el frontend estaba en la **raíz** (`src/`, `package.json`...). Ahí están los commits de
   los integrantes que crearon el frontend original.
2. **Desde la integración full stack**: el código se movió a `frontend/` y se agregó `backend/`.

### Frontend: copia con todo el historial + un commit que quita el backend

`git subtree split --prefix=frontend` habría perdido la primera etapa (en una prueba, la rama resultante tuvo solo
14 commits). Para conservar **todos** los commits y autores originales (indicador IE1.3) se hizo:

```powershell
git clone --branch mejoras-eft <repositorio-integrado> portafolio-frontend
cd portafolio-frontend
git branch -m mejoras-eft main
git rm -r backend database 1-iniciar-backend.bat
git commit -m "Separa el frontend en su propio repositorio"
git remote add origin https://github.com/Diego-munoz-hormazabal/portafolio-frontend.git
git push -u origin main
```

Resultado: **64 commits** con sus autores originales (GitHub muestra 4 colaboradores).

### Backend: `git subtree split` (el backend siempre estuvo en `backend/`)

```powershell
git subtree split --prefix=backend -b solo-backend
git clone --branch solo-backend <copia> portafolio-backend
# + un commit con database/, scripts, docs/ y README propio
git push -u origin main
```

Resultado: el código del backend queda en la raíz con los commits que lo modificaron (9 commits).

## Mantener los repositorios al día

Los cambios nuevos se hacen directamente en cada repositorio separado (frontend o backend).
Si se sigue trabajando en el integrado, hay que copiar el cambio al repositorio que corresponda.
