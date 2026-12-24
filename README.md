# Creador de Diagramas UML

Plataforma web para crear, editar y gestionar diagramas UML, desarrollada con el patrón **Modelo-Vista-Controlador (MVC)** en PHP y MySQL. Los diagramas se dibujan con SVG, se guardan por usuario y se pueden organizar en proyectos colaborativos, grupos y tareas para entornos educativos.

Funciona **sin conexión a internet**: Bootstrap y sus íconos vienen incluidos en el proyecto.

## Qué puedes hacer

**Editor de diagramas**

* 14 tipos de diagrama UML: casos de uso, clases, objetos, paquetes, estructura compuesta, componentes, despliegue, perfiles, actividades, máquina de estados, secuencia, comunicación, tiempos y descripción general.
* Agregar figuras arrastrándolas al lienzo **o con un clic** (útil en tabletas).
* Relaciones con distintos estilos de línea (curva, recta, doblada, arco) y puntos de control (doble clic sobre una flecha).
* Deshacer y rehacer, copiar, pegar y duplicar elementos, moverlos con las flechas del teclado y seleccionar varios con un rectángulo.
* Zoom, desplazamiento del lienzo y vista general.
* Guardado automático cada 30 segundos cuando hay cambios.
* **Historial de versiones**: guarda una versión con un comentario y restaura cualquiera de las anteriores.
* Exportar a **PNG, PDF, SVG y JSON** (el PDF se genera en el navegador, sin internet) e importar desde JSON o SVG.

**Trabajo en equipo y en clase**

* Registro e inicio de sesión con tres roles: alumno, maestro y administrador.
* Proyectos colaborativos con código de invitación, permisos por miembro, archivos compartidos, tareas, observaciones con respuestas, calificaciones y bitácora.
* Grupos de maestro: el alumno se une con un código, recibe tareas y entrega sus diagramas para calificar.
* Notificaciones, búsqueda global y tema claro u oscuro con colores personalizables.
* Panel de administración: usuarios, espacio por usuario, diagramas, proyectos, plantillas y estado de la base de datos.

### Atajos de teclado del editor

| Atajo | Acción |
|---|---|
| Ctrl + S | Guardar |
| Ctrl + Z | Deshacer |
| Ctrl + Y o Ctrl + Shift + Z | Rehacer |
| Ctrl + C / Ctrl + V | Copiar y pegar el elemento seleccionado |
| Ctrl + D | Duplicar el elemento seleccionado |
| Supr o Retroceso | Eliminar el elemento o la relación seleccionada |
| Flechas (con Shift, 10 px) | Mover el elemento seleccionado |
| Esc | Quitar la selección |
| ? | Ver todos los atajos |

En Mac se usa Cmd en lugar de Ctrl. Los atajos no actúan mientras escribes en un campo de texto.

## Requisitos

* PHP 8.0 o superior con las extensiones `pdo_mysql` y `mbstring` (vienen activas en XAMPP).
* MySQL 5.7+ o MariaDB 10.3+.
* Apache con `mod_rewrite` (XAMPP lo trae). También puede correr solo con PHP, sin Apache (ver opción B).

## Instalación

### Opción A: XAMPP (Windows, macOS o Linux)

1. Instala [XAMPP](https://www.apachefriends.org/) y abre su panel de control. Inicia **Apache** y **MySQL**.
2. Copia la carpeta del proyecto dentro de `htdocs`. Por ejemplo: `C:\xampp\htdocs\DiagramasMVC\`.
3. Abre `http://localhost/phpmyadmin`, entra a la pestaña **Importar** y elige el archivo
   `basededatos+info/Base/diagramas_MASTER_v33.sql`. Este único script crea la base `diagramas_db`, todas las tablas y los usuarios de prueba.
   *(Desde la consola: `mysql -u root < "basededatos+info/Base/diagramas_MASTER_v33.sql"`)*
4. Abre `http://localhost/DiagramasMVC/` e inicia sesión con uno de los usuarios de prueba.

XAMPP ya trae `mod_rewrite` activo y `AllowOverride All`. Si usas otro Apache y ves errores 404 al navegar, revisa en `httpd.conf` que la línea `LoadModule rewrite_module modules/mod_rewrite.so` no tenga `#` al inicio y que la carpeta del sitio tenga `AllowOverride All`; luego reinicia Apache.

La carpeta puede tener cualquier nombre y estar en cualquier subcarpeta de `htdocs`: la dirección base se detecta sola.

### Opción B: solo PHP (sin Apache)

Con PHP y MySQL instalados, desde la carpeta del proyecto:

```bash
mysql -u root < "basededatos+info/Base/diagramas_MASTER_v33.sql"
php -S localhost:8000 router.php
```

Luego abre `http://localhost:8000/`. El archivo `router.php` aplica las mismas reglas que el `.htaccess`.

## Configuración de la base de datos

Los datos de conexión están en un solo lugar: `app/core/Database.php`.

```php
private $host     = 'localhost';
private $db_name  = 'diagramas_db';
private $username = 'root';
private $password = '';
```

Por omisión usa `root` sin contraseña, como XAMPP. Si tu MySQL tiene otro usuario o contraseña, cámbialos ahí. El administrador también puede cambiarlos desde el panel de administración.

PHP necesita permiso de escritura en `data/`, `public/uploads/` y `public/proyectos/` (en Windows normalmente ya lo tiene; en Linux, da permisos de escritura al usuario de Apache sobre esas carpetas).

## Usuarios de prueba

Todos tienen la contraseña `password`.

| Usuario | Rol | Correo |
|---|---|---|
| admin | Administrador | admin@ejemplo.com |
| maestro1 | Maestro | maestro@ejemplo.com |
| alumno1 | Alumno | alumno@ejemplo.com |

Antes de usar el sistema en un servidor real, cambia estas contraseñas o crea tus propios usuarios y desactiva los de prueba desde el panel de administración.

## Problemas comunes

| Síntoma | Solución |
|---|---|
| Error 404 en todas las páginas menos la primera | Falta `mod_rewrite` o `AllowOverride All` (ver Opción A). |
| "Error interno del servidor" al entrar | MySQL no está encendido o los datos de `app/core/Database.php` no coinciden. |
| "Tabla no encontrada" | Importa otra vez `diagramas_MASTER_v33.sql`. |
| No se guardan los diagramas | Revisa los permisos de escritura de `public/uploads/`. |

## Estructura

```
DiagramasMVC/
├── index.php                 Punto de entrada único (front controller)
├── .htaccess                 Manda las rutas a index.php y bloquea archivos internos
├── router.php                Lo mismo que el .htaccess, para `php -S`
├── app/
│   ├── bootstrap.php         Constantes, sesión y carga de clases
│   ├── routes.php            Todas las rutas (URL → Controlador::método)
│   ├── core/                 Router, Database, Session, FileManager, Controller, Model, Assets
│   ├── models/               UserModel, DiagramModel
│   ├── controllers/          Auth, Dashboard, Editor, Proyecto, Maestro, Alumno, Admin, Notificacion, Chat
│   └── views/                auth, dashboard, editor, maestro, admin
├── public/
│   ├── assets/               CSS, JS, íconos SVG de las figuras y librerías (vendor)
│   ├── uploads/              Diagramas de cada usuario (JSON, no accesibles desde la web)
│   └── proyectos/            Archivos de los proyectos (se entregan solo a sus miembros)
├── data/                     Respaldos y archivos internos (no se suben al repositorio)
├── api/diagramas-api/        API REST en Node.js (Express + JWT) sobre la misma base
└── basededatos+info/         Script SQL, generador de íconos SVG y notas del proyecto
```

## Seguridad

* Contraseñas con `password_hash` y consultas preparadas (PDO) en toda la aplicación.
* Sesión con cookie `HttpOnly` y `SameSite=Lax`, y un identificador nuevo en cada inicio de sesión.
* Los diagramas, los archivos de proyecto, los scripts SQL, la carpeta `.git` y el código de la API no se pueden abrir directamente desde el navegador.
* Cada proyecto, observación y calificación solo la ven sus miembros (y los maestros o administradores).
* Los archivos HTML o SVG subidos a un proyecto se muestran aislados, sin poder ejecutar código.

## API en Node.js (opcional)

En `api/diagramas-api/` hay una API REST (registro, inicio de sesión con JWT y CRUD de diagramas) que usa la misma base de datos. Para usarla:

1. Copia `.env.example` a `.env` y ajusta los datos de conexión.
2. Escribe en `JWT_SECRET` una clave larga y propia (la API no arranca con la de ejemplo).
3. Ejecuta `npm install` y luego `npm start`.

Los detalles están en su propio README.

## Bibliotecas incluidas

* [Bootstrap 5.3](https://getbootstrap.com/) y [Bootstrap Icons 1.11](https://icons.getbootstrap.com/), licencia MIT (sus licencias están en `public/assets/vendor/`).
