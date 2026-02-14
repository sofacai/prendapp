# Configuración de Ngrok para Acceso Móvil

## Proyecto: PrendApp (Univet)

### Requisitos Previos
1. **Node.js y npm** (ya instalado - Node v22.22.0, npm 10.9.4)
2. **Ngrok** - Descargar desde https://ngrok.com/download

### Pasos para Ejecutar el Proyecto con Ngrok

#### 1. Instalar Ngrok (si no está instalado)
```bash
# Descargar ngrok desde https://ngrok.com/download
# O usar Chocolatey en Windows:
choco install ngrok

# O en Linux/Mac:
# Descargar y descomprimir el archivo
```

#### 2. Configurar Ngrok (Opcional pero recomendado)
```bash
# Obtén tu token de autenticación desde https://dashboard.ngrok.com/get-started/your-authtoken
ngrok config add-authtoken <tu-token-aqui>
```

#### 3. Instalar Dependencias del Proyecto
```bash
cd frontend
npm install
```

#### 4. Iniciar el Servidor de Desarrollo Angular
```bash
# Desde la carpeta frontend
npm start

# O directamente:
ng serve --host 0.0.0.0
```

El servidor se ejecutará en `http://localhost:4200/`

#### 5. Exponer el Servidor con Ngrok (en otra terminal)
```bash
ngrok http 4200
```

#### 6. Acceder desde el Celular
Ngrok te mostrará una URL pública, algo como:
```
Forwarding   https://xxxx-xx-xx-xx-xx.ngrok-free.app -> http://localhost:4200
```

**Copia esa URL** (la que termina en `.ngrok-free.app`) y ábrela en tu navegador del celular.

### Comandos Rápidos

**Terminal 1 - Servidor Angular:**
```bash
cd /home/user/prendapp/frontend
npm start
```

**Terminal 2 - Ngrok:**
```bash
ngrok http 4200
```

### Notas Importantes
- La URL de ngrok cambia cada vez que lo reinicias (a menos que uses una cuenta paga)
- El puerto predeterminado de Angular es 4200
- Asegúrate de que el firewall permita conexiones en el puerto 4200
- Con la versión gratuita de ngrok, verás una pantalla de advertencia antes de acceder a la app

### Solución de Problemas

**Si Angular no inicia:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

**Si ngrok no conecta:**
- Verifica que el servidor Angular esté corriendo en el puerto 4200
- Comprueba que no haya otros procesos usando el puerto 4200

### Estructura del Proyecto
- **Frontend:** Angular 19 con Material Design
- **Puerto:** 4200 (predeterminado de Angular)
- **Tipo:** Single Page Application (SPA)
