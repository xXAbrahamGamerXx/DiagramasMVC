# Creador de Diagramas UML

El presente proyecto consiste en una plataforma web para la creación, edición y gestión de diagramas UML, desarrollada bajo el patrón de arquitectura Modelo-Vista-Controlador (MVC), lo que permite una estructura organizada, mantenible y escalable del sistema.

La aplicación fue desarrollada utilizando tecnologías web como HTML, CSS, Bootstrap y JavaScript, proporcionando una interfaz moderna, intuitiva y adaptable a distintos dispositivos. Para la representación gráfica de los diagramas se empleó tecnología SVG (Scalable Vector Graphics), permitiendo que cada elemento generado sea completamente editable mediante código, facilitando modificaciones dinámicas, personalización y almacenamiento eficiente de los diagramas.

El sistema está orientado al trabajo colaborativo mediante proyectos, donde cada usuario cuenta con un sistema de autenticación y gestión de cuentas propio. Los diagramas se organizan dentro de proyectos, permitiendo una administración más eficiente de los recursos y favoreciendo el desarrollo estructurado de modelos de software.

La plataforma ha sido diseñada con un enfoque escalable, permitiendo la incorporación futura de nuevas funcionalidades, tipos de diagramas UML, herramientas colaborativas, control de versiones, permisos avanzados de usuarios e integración con servicios externos mediante APIs.

Entre sus principales características destacan:

* Registro e inicio de sesión de usuarios.
* Gestión de proyectos y diagramas UML.
* Creación y edición visual de diagramas mediante SVG.
* Arquitectura MVC para una mejor organización del código.
* Interfaz responsiva desarrollada con Bootstrap.
* Almacenamiento estructurado de información.
* Sistema preparado para futuras ampliaciones y nuevas funcionalidades.
* Diseño orientado a entornos educativos y profesionales de ingeniería de software.

Este proyecto busca proporcionar una herramienta accesible y eficiente para el modelado UML, facilitando el análisis, diseño y documentación de sistemas de software mediante una plataforma web moderna y extensible.

## Requisitos

- XAMPP (o Apache + PHP 8 + MySQL/MariaDB).
- Módulo `mod_rewrite` de Apache activo y `AllowOverride All` en la carpeta `htdocs`.

## Instalación

1. Copia la carpeta del proyecto dentro de `htdocs`, por ejemplo `C:\xampp\htdocs\DiagramasMVC\`.
2. En `httpd.conf` quita el `#` de `LoadModule rewrite_module modules/mod_rewrite.so` y confirma `AllowOverride All` en la sección de `htdocs`. Reinicia Apache.
3. En phpMyAdmin importa `basededatos+info/Base/diagramas_MASTER_v33.sql`. Crea la base `diagramas_db` con todas las tablas y los usuarios de prueba.
4. Si tu MySQL tiene otro usuario o contraseña, cámbialos en `app/core/Database.php` (por omisión: `root` sin contraseña, como en XAMPP).
5. Opcional, para trabajar sin Internet: ejecuta `php instalar_offline.php` una vez para descargar Bootstrap y sus íconos a `public/assets/vendor/`.
6. Entra a `http://localhost/DiagramasMVC/`.

## Usuarios de prueba

Todos tienen la contraseña `password`. Cámbiala antes de usar el sistema en un servidor real.

| Usuario | Rol | Correo |
|---|---|---|
| admin | Administrador | admin@ejemplo.com |
| maestro1 | Maestro | maestro@ejemplo.com |
| alumno1 | Alumno | alumno@ejemplo.com |

## Estructura

```
DiagramasMVC/
├── index.php                 Punto de entrada único (front controller)
├── .htaccess                 Manda todas las rutas a index.php
├── app/                      Núcleo, controladores, modelos y vistas (MVC)
├── config/                   Compatibilidad de la configuración de base de datos
├── data/                     Logs y archivos del modo de emergencia (no se suben)
├── public/                   CSS, JS, íconos SVG y archivos de los usuarios
├── api/diagramas-api/        API REST en Node.js (Express + JWT) sobre la misma base
└── basededatos+info/         Scripts SQL, generador de SVG y notas del proyecto
```

## API en Node.js

En `api/diagramas-api/` está la API REST (registro, inicio de sesión con JWT y CRUD de diagramas). Para usarla: copia `.env.example` a `.env`, ajusta los datos de conexión y una clave `JWT_SECRET` propia, ejecuta `npm install` y luego `npm start`. Los detalles están en su propio README.
