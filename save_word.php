<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');

// Configuración de la base de datos (ajústala según tu entorno)
$servername = "localhost";
$username = "root";        // Usuario de MySQL
$password = "";            // Contraseña (XAMPP: vacío, MAMP: root)
$dbname = "diccionario_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'error' => 'Conexión BD fallida: ' . $conn->connect_error]);
    exit;
}

// Recibir datos del formulario
$palabra = isset($_POST['palabra']) ? trim($_POST['palabra']) : '';
$definicion = isset($_POST['definicion']) ? trim($_POST['definicion']) : '';
$audio = isset($_POST['audio']) ? trim($_POST['audio']) : '';
$ejemplo = isset($_POST['ejemplo']) ? trim($_POST['ejemplo']) : '';

if (empty($palabra) || empty($definicion)) {
    echo json_encode(['success' => false, 'error' => 'Faltan datos (palabra o definición)']);
    exit;
}

// Escapar caracteres especiales
$palabra = $conn->real_escape_string($palabra);
$definicion = $conn->real_escape_string($definicion);
$audio = $conn->real_escape_string($audio);
$ejemplo = $conn->real_escape_string($ejemplo);

// Crear tabla si no existe (opcional, pero recomendado)
$sql_create = "CREATE TABLE IF NOT EXISTS `diccionario` (
    `id` int NOT NULL AUTO_INCREMENT,
    `palabra` varchar(200) NOT NULL,
    `definicion` varchar(500) NOT NULL,
    `audio` varchar(300) NOT NULL,
    `ejemplo` varchar(300) NOT NULL,
    `fecha_guardado` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";

$conn->query($sql_create);

// Insertar en la tabla
$sql_insert = "INSERT INTO diccionario (palabra, definicion, audio, ejemplo) 
               VALUES ('$palabra', '$definicion', '$audio', '$ejemplo')";

if ($conn->query($sql_insert) === TRUE) {
    echo json_encode(['success' => true, 'message' => 'Palabra guardada correctamente']);
} else {
    echo json_encode(['success' => false, 'error' => 'Error MySQL: ' . $conn->error]);
}

$conn->close();
?>