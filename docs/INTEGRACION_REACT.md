# React con CodeIgniter en Mivo

El frontend React esta dentro de frontend-react/, en la misma carpeta raiz que CodeIgniter. La copia original de Escritorio se conserva.

## Como iniciar para la sustentacion

1. Inicia MySQL desde XAMPP.
2. Abre una terminal en la raiz de CodeIgniter y ejecuta:

3. Abre otra terminal en frontend-react/ y ejecuta:
   npm run dev -- --host 127.0.0.1 --port 5174 --
4. Abre http://127.0.0.1:5174/ en el navegador.

## Conexion actual

- React envia el login a POST http://localhost:8080/api/login.
- Guarda el JWT solo durante la sesion del navegador.
- Consulta GET /api/clientes, /api/motos y /api/citas con Authorization Bearer token.
- CodeIgniter permite CORS solo para origenes locales del frontend en el puerto 5174.
- Los formularios de citas y servicios que aun son maqueta local no guardan cambios en la base de datos.

## Git

node_modules/ y dist/ del frontend estan excluidos del seguimiento de Git. El codigo y archivos de configuracion del frontend se pueden versionar; no se incluyo su carpeta .git para mantener un unico repositorio del proyecto.