<?php
// Senha para ser convertida em hash
$password = 'gdumal@69';

// Gerar o hash da senha
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Exibir o hash gerado
echo $hashed_password;
?>