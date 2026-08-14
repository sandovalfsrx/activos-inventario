# Hotel Activos

Sistema local para control de préstamos, devoluciones e inventario de activos de hotel.

## Incluye
- Login
- Dashboard
- Nuevo préstamo
- Devoluciones
- Historial
- Inventario
- Habitaciones
- Usuarios
- Reportes CSV
- Generación de QR
- Estadísticas

## Tecnologías
React + Vite, Node.js + Express, SQLite, JWT, bcrypt y QRCode.

## Ejecutar
1. Instala Node.js 20 o superior.
2. Abre una terminal dentro de esta carpeta.
3. Ejecuta:

   npm install
   npm run dev

4. Abre en el navegador la dirección que muestre Vite, normalmente http://localhost:5173

## Acceso inicial
Usuario: admin
Contraseña: admin123

## Notas
La base de datos `hotel-activos.db` se crea automáticamente al iniciar el backend.
Para producción conviene cambiar SQLite por PostgreSQL, cambiar SECRET y usar HTTPS.
