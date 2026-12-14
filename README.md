# C-1% · 1% mejor cada día

App de productividad personal (React Native + Expo SDK 51 + Supabase). Tres pilares: **Disciplina**, **Prioridades** (con % de peso) y **Extras** (hasta +10%). El % diario llega hasta 110%.

La APK se compila automáticamente con **GitHub Actions** (`expo prebuild` + Gradle) y queda como artefacto descargable.

---

## 1. Crear el proyecto en Supabase

1. Entra en <https://supabase.com> → **New project**. Guarda la contraseña de la base de datos.
2. Ve a **SQL Editor → New query**, pega todo el contenido de `supabase/schema.sql` y pulsa **Run**.
   Crea las tablas `profiles`, `activities` y `day_logs`, índices, políticas RLS y un trigger que crea el perfil al registrarse.
3. **Authentication → Providers → Email**: para probar el MVP, **desactiva "Confirm email"**. Si lo dejas activo, los usuarios nuevos deberán confirmar su correo antes de poder entrar.
4. **Project Settings → API**: copia la **Project URL** y la clave **anon public**. Las necesitarás en el paso 4.

> Nunca uses la clave `service_role` en la app.

## 2. Preparar el repositorio

1. Crea un repo vacío en GitHub (privado recomendado).
2. Copia en él todos los archivos de este proyecto respetando la estructura. Ojo: `.github/` es una carpeta oculta.
3. **Genera el `package-lock.json` (obligatorio).** El workflow usa `npm ci`, que falla sin lockfile. En tu PC, dentro del proyecto:

   ```bash
   npm install
   npx expo install --check   # opcional: confirma que las versiones coinciden con Expo 51
   npm test                   # opcional: tests de la lógica de productividad
   ```

   Sube el `package-lock.json` resultante junto al resto.

## 3. Generar el keystore (firma de la APK)

Una sola vez, en tu PC (necesitas Java instalado):

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore release.keystore \
  -alias c1pct -keyalg RSA -keysize 2048 -validity 10000
```

Te pedirá una contraseña (será `KEYSTORE_PASSWORD` y `KEY_PASSWORD`; usa la misma) y datos del certificado.

Conviértelo a base64 **en una sola línea**:

| Sistema | Comando |
|---|---|
| Linux | `base64 -w 0 release.keystore` |
| macOS | `base64 -i release.keystore \| tr -d '\n'` |
| Windows (PowerShell) | `[Convert]::ToBase64String([IO.File]::ReadAllBytes("release.keystore"))` |

⚠️ **Guarda `release.keystore` y sus contraseñas en un lugar seguro** (gestor de contraseñas). Sin ellos no podrás publicar actualizaciones de la misma app. No lo subas al repo (ya está en `.gitignore`).

## 4. Configurar los secrets en GitHub

Repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Valor |
|---|---|
| `KEYSTORE_BASE64` | El base64 del paso anterior |
| `KEYSTORE_PASSWORD` | Contraseña del keystore |
| `KEY_ALIAS` | `c1pct` (o el alias que usaste) |
| `KEY_PASSWORD` | Contraseña de la clave |
| `EXPO_PUBLIC_SUPABASE_URL` | Project URL de Supabase |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Clave anon public |

Las variables de Supabase se incrustan en la app **al compilar**: si las cambias, vuelve a lanzar el workflow.

## 5. Primer push y descarga de la APK

```bash
git init
git add .
git commit -m "C-1% MVP"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

1. Abre la pestaña **Actions** del repo y entra en la ejecución *Build Android APK* (tarda ~10–15 min la primera vez).
2. Al terminar en verde, baja a **Artifacts** y descarga `c1pct-apk` (un ZIP con `app-release.apk`).
3. Pasa el APK al móvil Android, ábrelo y permite "instalar apps de orígenes desconocidos" si te lo pide.

También puedes lanzar el build a mano: **Actions → Build Android APK → Run workflow**.

## 6. Desarrollo local (opcional)

```bash
cp .env.example .env      # rellena tus valores de Supabase
npm install
npm start                 # Expo Go no sirve con algunos módulos: usa un development build
npm run android           # compila e instala en un dispositivo/emulador (requiere Android SDK)
npm run build:apk:local   # misma build que CI, en tu máquina
npm test                  # tests de lib/productivity.ts y lib/dates.ts
```

## Estructura

```
app/                 Rutas (Expo Router): (auth), (onboarding), (app) con tabs
components/          UI reutilizable (ui/) + ActivityModal + OnboardingShell
lib/                 supabase, tipos, productivity (lógica pura), dates, templates
store/               Zustand: sesión, perfil, actividades, logs, historial
supabase/schema.sql  Tablas, índices y RLS
plugins/             Plugin de Expo que añade la firma release a Gradle
scripts/             Genera iconos/splash provisionales si faltan
.github/workflows/   build-apk.yml
```

## Cálculo del %

- **Prioridades:** suma de los pesos de las cumplidas del día, máximo 100.
- **Extras:** +5 por cada una cumplida, máximo +10.
- **Disciplina:** no suma al %, pero se muestra como cumplidas/total.
- **Total diario:** hasta 110. El valor por extra es la constante `PUNTOS_POR_EXTRA` en `lib/productivity.ts`.

## Personalización

- **Icono y splash:** el workflow genera imágenes provisionales si no existen. Para usar las tuyas, añade `assets/icon.png` (1024×1024), `assets/adaptive-icon.png` y `assets/splash.png`.
- **Package name:** cámbialo en `app.config.ts` (`android.package`) antes de compilar. No podrás cambiarlo una vez distribuida la app.
- **Nueva versión:** sube `version` y `android.versionCode` en `app.config.ts`.

---

## ✅ Checklist tras el primer build

- [ ] El workflow termina en verde y aparece el artefacto `c1pct-apk`.
- [ ] El paso *Verify APK signature* no muestra "Android Debug".
- [ ] La APK se instala y abre con splash oscuro (#0E0E10).
- [ ] Puedes registrarte y entras directo al onboarding.
- [ ] Los 3 pasos del onboarding guardan datos (revisa la tabla `profiles` en Supabase).
- [ ] Al terminar el paso 3 llegas a **Semana** con las actividades de la plantilla.
- [ ] Marcar una casilla anima el check y actualiza el % del día y de la cabecera.
- [ ] Cerrar y reabrir la app mantiene la sesión y las casillas marcadas.
- [ ] Crear, editar y eliminar una actividad funciona desde el modal.
- [ ] **Historial** muestra el gráfico de 30 días y **Perfil** permite guardar cambios y cerrar sesión.
- [ ] Un segundo usuario no ve los datos del primero (RLS).

## 🛠 Errores comunes del primer push

| Síntoma | Causa y solución |
|---|---|
| `npm ci` falla: *package-lock.json not found* o *out of sync* | Falta el lockfile o no coincide con `package.json`. Ejecuta `npm install` en local y sube el `package-lock.json`. |
| *Dependencies lock file is not found* en `setup-node` | Mismo caso: el caché de npm exige el lockfile en la raíz. |
| `expo prebuild` falla con *icon not found* | Falta `assets/`. El paso *Generate placeholder assets* debería crearlos; confirma que `scripts/generate-assets.js` está en el repo. |
| *El plugin withReleaseSigning no modificó build.gradle* | Cambió la plantilla de Gradle de Expo. Revisa `plugins/withReleaseSigning.js` y que `./plugins/withReleaseSigning.js` esté en `plugins` de `app.config.ts`. |
| *KEYSTORE_BASE64 está vacío o no es base64 válido* | El secret falta o tiene saltos de línea. Regénéralo en **una sola línea** y pégalo de nuevo. |
| *Keystore was tampered with, or password was incorrect* | `KEYSTORE_PASSWORD`, `KEY_PASSWORD` o `KEY_ALIAS` no coinciden con los del keystore. Comprueba con `keytool -list -v -keystore release.keystore`. |
| *El APK está firmado con la clave debug* | Los `-P` de firma no llegaron a Gradle. Revisa los 4 secrets de firma y que el plugin se aplicó. |
| *Licenses not accepted* / *SDK location not found* | Falta el paso `android-actions/setup-android`. Debe estar antes de Gradle. |
| *Java heap space* / *OutOfMemoryError* en Gradle | Sube `-Xmx` en el paso *Verify signing patch and tune Gradle* (p. ej. `-Xmx6g`). |
| Error de Reanimated / *Cannot find module … worklets* | Se actualizó Reanimated a la v4. Mantén `~3.10.1` (compatible con Expo 51). |
| Versiones incompatibles tras actualizar paquetes | Ejecuta `npx expo install --check` y corrige lo que indique. |
| La app abre pero el login muestra el aviso rojo de variables | Faltan `EXPO_PUBLIC_SUPABASE_URL` / `_ANON_KEY` en los secrets. Añádelos y relanza el workflow. |
| *Invalid API key* o *Network request failed* al entrar | URL o anon key mal copiadas (sin espacios ni barra final) o sin internet. |
| Registro correcto pero no entra | "Confirm email" activo en Supabase. Desactívalo (paso 1.3) o confirma el correo. |
| *new row violates row-level security policy* | No se ejecutó `schema.sql` completo o no hay sesión. Vuelve a ejecutarlo (es idempotente). |
| *push rejected* / workflow no se dispara | La rama debe llamarse `main` y `.github/workflows/build-apk.yml` debe estar subido (carpeta oculta). |
