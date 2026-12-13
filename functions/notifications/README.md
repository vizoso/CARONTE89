# Notificaciones automáticas

Esta función se ejecuta una vez al día en `Europe/Madrid` mediante EventBridge Scheduler.

El remitente de prueba es `onboarding@resend.dev` y los avisos se envían a la dirección configurada en el perfil. Para usar un remitente propio, verifica un dominio que controles en Resend.

## Paso manual requerido: guardar la clave de Resend

En la consola AWS, región `us-east-1`:

1. Abre **Systems Manager → Parameter Store → Create parameter**.
2. Nombre: `/caronte89/resend-api-key`.
3. Tipo: **SecureString**.
4. Valor: tu clave actual de Resend. No la pegues en el chat ni la guardes en Git.

## Desplegar la función

Necesitas AWS SAM CLI. Desde esta carpeta, usa los valores del backend preview:

```powershell
sam build --template-file template.yaml
sam deploy --template-file .aws-sam/build/template.yaml `
  --stack-name caronte89-daily-notifications-preview `
  --capabilities CAPABILITY_IAM `
  --region us-east-1 `
  --profile caronte `
  --parameter-overrides `
    AmplifyBackendUrl=https://source-upload-bcff16--caronte89.backend.amplify.app `
    AmplifyBranchArn=arn:aws:amplifygen3:us-east-1:496414217040:app/caronte89/environment/preview/branch/source-upload `
    ResendApiKeyParameterName=/caronte89/resend-api-key
```

El Scheduler queda activo automáticamente después de crear la pila. Para producción, cambia el nombre de la pila y utiliza la URL y ARN de la rama `production`.
