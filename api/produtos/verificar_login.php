<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Dados recebidos via POST
    $username = $_POST['username'];
    $password = $_POST['password'];

    // O nome de usuário e a senha que você usa para autenticação (no exemplo, armazenado diretamente)
    // Substitua o valor abaixo pela hash real
    $storedUsername = 'gdumal69';
    $storedPasswordHash = '$2y$10$kbfbxLdINouqLtl0Al03gO9wKDGtqZsZWj.a6US.sh1N.6YaRoj4q';

    // Valida o nome de usuário e senha
    if ($username === $storedUsername && password_verify($password, $storedPasswordHash)) {
        echo "success"; // Resposta de sucesso
        exit();
    } else {
        echo "fail"; // Resposta de falha
        exit();
    }
} else {
    echo "fail"; // Resposta caso o método não seja POST
    exit();
}
?>