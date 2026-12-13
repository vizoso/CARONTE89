# My Personal Planner

Organizador personal en español construido con React, Vite y TypeScript. La versión en la nube usa AWS Amplify Gen 3.

## Ejecutar localmente

```bash
npm ci
npm run dev
```

Sin un backend configurado, la versión local guarda los datos en el navegador. Los datos locales previos se pueden exportar como JSON desde ese navegador. La sincronización en la nube comienza con los datos que guardes tras iniciar sesión.

## Desplegar en Amplify Basic

Usa una versión de AWS CLI que incluya `amplifygen3`. La configuración de compilación y acceso está en `amplify.jsonc`. Las migraciones en `migrations/` crean la tabla y limitan el acceso a su propietario.

```bash
aws amplifygen3 deploy --app caronte89 --env production --region us-east-1
```

Abre la URL de producción en el móvil y en el PC e inicia sesión con la misma cuenta. La aplicación carga los cambios al abrirse, al volver a la ventana o al pulsar **Actualizar**.

## Costes y límites

El plan Basic cuesta 0 USD al mes y pausa los recursos que agotan su cuota. Si dejas de usar el backend durante siete días, Amplify puede pausarlo hasta que lo reanudes. [Precios y límites de AWS Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html)

## Funcionalidades del MVP

- Dashboard con métricas y agenda.
- Tareas con estados, prioridades, búsqueda, alta, finalización y borrado.
- Calendario mensual ligero.
- Proyectos con progreso.
- Notas con guardado automático.
- Recordatorios internos.
- Exportación JSON.
- Tema claro/oscuro y diseño responsive.
- Manifest PWA y service worker de shell.

## Correo con Resend

La aplicación expone la ruta backend `/api/send-email` mediante Amplify Gen 3. La clave de Resend se lee únicamente en el servidor y nunca se incluye en el frontend ni en GitHub.

1. Crea una API key en Resend. Para pruebas se usa `onboarding@resend.dev` como remitente y `antonioviye@gmail.com` como destinatario autorizado. Para usar un remitente o destinatario propio, debes verificar un dominio que controles en Resend; no se puede usar `@proton.me` como remitente sin controlar ese dominio.
2. Configura el secreto en los entornos de Amplify:
   `aws amplifygen3 var set RESEND_API_KEY --secret --app caronte89 -e preview -e production --region us-east-1`
3. Despliega la aplicación para que el servidor reciba el secreto.

El límite gratuito y las condiciones de Resend pueden cambiar; consulta sus [precios actuales](https://resend.com/pricing).

## Avisos automáticos diarios

La plantilla [functions/notifications/template.yaml](./functions/notifications/template.yaml) crea una Lambda de bajo consumo y un EventBridge Scheduler en horario `Europe/Madrid`:

- un día antes avisa de tareas y proyectos con fecha límite;
- el día indicado avisa de recordatorios del calendario;
- respeta `emailNotifications` del perfil;
- guarda `notificationSentOn` para no repetir el mismo aviso.

La Lambda necesita una copia de la clave de Resend en un parámetro `SSM SecureString`, la URL del backend y el ARN de la rama de Amplify. La creación del parámetro y el despliegue son pasos de infraestructura independientes del despliegue de Amplify; no se ejecutan automáticamente desde el frontend. La plantilla restringe `amplifygen3:Connect` al ARN de esa rama.

## Aplicación Android

La base de Capacitor está preparada en [capacitor.config.ts](./capacitor.config.ts) y [android/](./android/). Reutiliza el mismo frontend, autenticación y backend de Amplify:

```bash
npm run build
npx cap sync android
npx cap open android
```

Desde Android Studio se puede ejecutar en un móvil o generar un APK firmado. La app móvil usa `https://localhost` como origen interno, ya incluido en los orígenes permitidos de autenticación.
