<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Credentials: true'); // Permite o envio de cookies, se necessário

// Debug
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/php_errors.log');

$method = $_SERVER['REQUEST_METHOD'];

// Simula DELETE via POST
if ($method === 'POST' && isset($_POST['_method']) && $_POST['_method'] === 'DELETE') {
    $method = 'DELETE';
}

$data = json_decode(file_get_contents('php://input'), true);

$uploadDir = '../../assets/produtos/';
$jsonFile = '../../data/produtos.json';

// Backup do JSON
$backupFile = '../../data/backups/produtos_' . date('Y-m-d') . '.json';
if (!file_exists($backupFile)) {
    copy($jsonFile, $backupFile);
}

switch ($method) {
    case 'GET':
        $produtos = json_decode(file_get_contents($jsonFile), true) ?: [];
        echo json_encode($produtos);
        break;

    case 'POST':
    // Verifica se a ação é excluir
    if (isset($_POST['action']) && $_POST['action'] === 'delete') {
        $id = $_POST['id'] ?? '';
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID não fornecido']);
            exit;
        }

        $produtos = json_decode(file_get_contents($jsonFile), true);
        $produtos = array_filter($produtos, fn($p) => $p['id'] !== $id);
        file_put_contents($jsonFile, json_encode(array_values($produtos), JSON_PRETTY_PRINT));
        echo json_encode(['success' => true]);
        exit;
    }

    // Se não for exclusão, tenta adicionar novo produto
    if (isset($_FILES['imagem']) && $_FILES['imagem']['error'] === UPLOAD_ERR_OK) {
        $imagemName = uniqid() . '-' . $_FILES['imagem']['name'];
        $imagemPath = $uploadDir . $imagemName;

        if (!move_uploaded_file($_FILES['imagem']['tmp_name'], $imagemPath)) {
            echo json_encode(['success' => false, 'message' => 'Erro ao mover a imagem.']);
            exit;
        }
    } else {
        echo json_encode(['success' => false, 'message' => 'Imagem não enviada corretamente.']);
        exit;
    }

    $produtos = json_decode(file_get_contents($jsonFile), true) ?: [];
    $novoProduto = [
        'id' => uniqid(),
        'nome' => $_POST['nome'],
        'preco' => (float)$_POST['preco'],
        'imagem' => 'assets/produtos/' . $imagemName,
        'data' => date('Y-m-d H:i:s')
    ];
    $produtos[] = $novoProduto;
    file_put_contents($jsonFile, json_encode($produtos, JSON_PRETTY_PRINT));
    echo json_encode(['success' => true, 'produto' => $novoProduto]);
    break;

    case 'DELETE':
        // Aqui mudamos para pegar os dados do corpo da requisição
        $id = $data['id'] ?? '';
        if (!$id) {
            echo json_encode(['success' => false, 'message' => 'ID não fornecido']);
            exit;
        }

        $produtos = json_decode(file_get_contents($jsonFile), true);
        $produtos = array_filter($produtos, fn($p) => $p['id'] !== $id);
        file_put_contents($jsonFile, json_encode(array_values($produtos), JSON_PRETTY_PRINT));
        echo json_encode(['success' => true]);
        break;
}
?>
