# My Personal Planner

MVP de organizador personal en español, construido con React + Vite + TypeScript y preparado para AWS Amplify Gen 2.

## Ejecutar localmente

```bash
npm install
npm run dev
```

El MVP funciona en modo local usando `localStorage`, por lo que se puede revisar la UX sin una cuenta AWS. El archivo `amplify_outputs.json` se genera automáticamente al desplegar un sandbox; la aplicación lo detecta en runtime y mantiene el modo local si todavía no existe.

## Backend Amplify

1. Instala y configura AWS CLI con una cuenta autorizada.
2. Ejecuta `npx ampx sandbox` para crear el backend de desarrollo.
3. La aplicación puede conectarse a los datos generados mediante `amplify_outputs.json`.
4. Configura la rama `main` en Amplify Hosting y usa `amplify.yml`.

El backend define autenticación por email y modelos `Task`, `Project`, `Note` y `Reminder`, todos con autorización por propietario. En esta primera iteración la UI usa `localStorage` como fallback explícito; la siguiente integración debe sustituir el repositorio local por `generateClient<Schema>()` y mantener las mismas entidades.

## Costes y límites

Los precios y límites de Amplify, Cognito, AppSync y DynamoDB dependen de la región y del plan vigentes. Consulta la [documentación oficial de precios de Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/pricing.html) y configura alertas de AWS Budgets antes de activar un entorno productivo. No se incluyen Docker, EC2, PostgreSQL autogestionado, Redis ni workers permanentes.

## Funcionalidades del MVP

- Dashboard con métricas y agenda.
- Tareas con estados, prioridades, búsqueda, alta, finalización y borrado.
- Calendario mensual ligero.
- Proyectos con progreso.
- Notas con guardado inmediato local.
- Recordatorios internos.
- Exportación JSON.
- Tema claro/oscuro y diseño responsive.
- Manifest PWA y service worker de shell.

Las notificaciones push, ejecución programada de recordatorios e importación validada quedan deliberadamente como siguientes fases: no se presentan como implementadas hasta conectar una infraestructura de entrega y sincronización real.
