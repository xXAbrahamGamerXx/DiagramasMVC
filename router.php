<?php
/**
 * router.php — Para probar sin Apache, solo con PHP:
 *
 *     php -S localhost:8000 router.php
 *
 * y abrir http://localhost:8000/  (hace lo mismo que el .htaccess).
 */
$ruta = rawurldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?? '/');

// Mismas reglas que el .htaccess: nada oculto, ni scripts SQL, ni la API en Node,
// ni los archivos que solo se entregan a través de la aplicación.
if (preg_match('#(^|/)\.|^/(basededatos\+info|api/diagramas-api|app|config|data|public/uploads|public/proyectos)(/|$)#', $ruta)) {
    http_response_code(403);
    exit('403 - Acceso denegado');
}

$archivo = __DIR__ . $ruta;
if ($ruta !== '/' && is_file($archivo) && strtolower(pathinfo($archivo, PATHINFO_EXTENSION)) !== 'php') {
    return false;   // CSS, JS, imágenes, fuentes: los sirve PHP directamente
}

$_SERVER['SCRIPT_NAME'] = '/index.php';
require __DIR__ . '/index.php';
