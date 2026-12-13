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

Las notificaciones push, ejecución programada de recordatorios e importación validada quedan deliberadamente como siguientes fases: no se presentan como implementadas hasta conectar una infraestructura de entrega y sincronización real.
