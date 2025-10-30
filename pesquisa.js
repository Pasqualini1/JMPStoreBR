document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(window.location.search);
  const termoBusca = params.get("q");

  // Adiciona evento de pesquisa no formulário
  const searchForm = document.querySelector(".search-form");
  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const termo = document.getElementById("search-input").value.trim();
      if (termo) {
        document.getElementById("termo-buscado").textContent = termo;
        buscarProdutos(termo.toLowerCase());
        // Atualiza a URL sem recarregar a página
        const newUrl = `${window.location.pathname}?q=${encodeURIComponent(termo)}`;
        window.history.pushState({ path: newUrl }, '', newUrl);
      }
    });
  }

  if (termoBusca) {
    document.getElementById("termo-buscado").textContent = termoBusca;
    buscarProdutos(termoBusca.toLowerCase());
  }
});

function buscarProdutos(termo) {
  fetch("api/produtos/crud.php")
    .then(response => response.json())
    .then(produtos => {
      const resultados = produtos.filter(produto =>
        produto.nome.toLowerCase().includes(termo)
      );
      renderProducts(resultados);
    })
    .catch(error => {
      console.error("Erro ao carregar produtos:", error);
      renderProducts([]);
    });
}

function renderProducts(produtos) {
  const container = document.getElementById("produtos-resultados");
  const nenhumResultado = document.getElementById("nenhum-resultado");

  if (!produtos || produtos.length === 0) {
    container.innerHTML = '';
    nenhumResultado.style.display = "block";
    return;
  }

  nenhumResultado.style.display = "none";

  container.innerHTML = produtos.map(produto => `
    <div class="produto-card">
      <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
      <div class="produto-info">
        <h3>${produto.nome}</h3>
        <span class="preco">R$ ${parseFloat(produto.preco).toFixed(2)}</span>
        <button class="btn-comprar" data-id="${produto.id}">Adicionar</button>
      </div>
    </div>
  `).join("");

  setupEventListeners();
}

function setupEventListeners() {
  document.querySelectorAll(".btn-comprar").forEach(btn => {
    btn.addEventListener("click", () => addToCart(btn.dataset.id));
  });
}

function addToCart(id) {
  const button = document.querySelector(`.btn-comprar[data-id="${id}"]`);
  if (!button) return;

  const card = button.closest(".produto-card");
  const nome = card.querySelector("h3")?.textContent || "Produto";
  const preco = card.querySelector(".preco")?.textContent || "R$ 0,00";
  const imagem = card.querySelector("img")?.src || "";

  const novoItem = { id, nome, preco, imagem };
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

  if (!carrinho.find(item => item.id === id)) {
    carrinho.push(novoItem);
    localStorage.setItem("carrinho", JSON.stringify(carrinho));
    atualizarContadorCarrinho();
    abrirSidebarCarrinho();
  } else {
    alert("Este produto já está no carrinho.");
  }
}

function atualizarContadorCarrinho() {
  const contador = document.getElementById("cartCount");
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  if (contador) {
    contador.textContent = carrinho.length;
  }
}

function aplicarCupomDesconto(cupomDigitado) {
  const cupons = { "TESTE": 25 };
  return cupons[cupomDigitado.toUpperCase()] || 0;
}

function renderizarCarrinho() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const cartItems = document.getElementById("cartItems");
  const emptyMessage = document.getElementById("emptyCartMessage");

  cartItems.innerHTML = "";

  if (carrinho.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }

  carrinho.forEach((item, index) => {
    const itemDiv = document.createElement("div");
    itemDiv.className = "cart-item";
    itemDiv.innerHTML = `
      <img src="${item.imagem}" alt="${item.nome}">
      <span>${item.nome}</span>
      <span>${item.preco}</span>
      <button onclick="event.stopPropagation(); removerDoCarrinho(${index})" class="btn-lixeira">
        <i class="fas fa-trash"></i>
      </button>
    `;
    cartItems.appendChild(itemDiv);
  });

  atualizarTotais();
}

function atualizarTotais() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const totalDisplay = document.getElementById("totalCarrinho");
  const descontoDisplay = document.getElementById("descontoAplicado");
  const subtotalDisplay = document.getElementById("subtotalCarrinho");

  let subtotal = 0;
  carrinho.forEach(item => {
    const preco = parseFloat(item.preco.replace("R$", "").replace(",", ".")) || 0;
    subtotal += preco;
  });

  let cupom = localStorage.getItem("cupom") || "";
  let desconto = 0;

  if (cupom && aplicarCupomDesconto(cupom)) {
    desconto = aplicarCupomDesconto(cupom);
  } else {
    localStorage.removeItem("cupom");
  }

  const valorDesconto = Math.round(subtotal * (desconto / 100));
  const totalComDesconto = subtotal - valorDesconto;

  subtotalDisplay.textContent = `Subtotal: R$ ${subtotal.toFixed(2)}`;
  descontoDisplay.textContent = `Desconto: R$ ${valorDesconto.toFixed(2)}`;
  totalDisplay.textContent = `Total: R$ ${totalComDesconto.toFixed(2)}`;
}

window.addEventListener("load", function () {
  localStorage.removeItem("cupom");
  atualizarContadorCarrinho();
  renderizarCarrinho();
});

function abrirSidebarCarrinho() {
  const sidebar = document.getElementById("cartSidebar");
  renderizarCarrinho();
  sidebar.classList.add("open");
}

function aplicarCupom() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const mensagem = document.getElementById("mensagemCupom");
  const input = document.getElementById("inputCupom");
  const valor = input.value.trim();
  const desconto = aplicarCupomDesconto(valor);

  if (carrinho.length === 0) {
    alert("Adicione produtos ao carrinho antes de aplicar um cupom.");
    return;
  }

  if (!valor || desconto === 0) {
    mensagem.textContent = "Cupom inválido. Verifique se o código foi preenchido corretamente.";
    mensagem.classList.add("ativa");
    localStorage.removeItem("cupom");
    abrirSidebarCarrinho();
    return;
  }

  mensagem.textContent = "";
  mensagem.classList.remove("ativa");
  localStorage.setItem("cupom", valor);
  input.value = "";
  abrirSidebarCarrinho();
}

function removerDoCarrinho(index) {
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  carrinho.splice(index, 1);
  localStorage.setItem("carrinho", JSON.stringify(carrinho));

  if (carrinho.length === 0) {
    localStorage.removeItem("cupom");
  }

  abrirSidebarCarrinho();
  atualizarContadorCarrinho();
  atualizarTotais();
}

function toggleCart() {
  document.getElementById("cartSidebar").classList.toggle("open");
}

// Função para finalizar a compra e enviar a mensagem via WhatsApp
function finalizarCompra() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const cupom = localStorage.getItem("cupom") || "";
  const descontoPercentual = aplicarCupomDesconto(cupom); // retorna % (ex: 10 para 10%)

  if (carrinho.length === 0) {
    alert("Seu carrinho está vazio.");
    return;
  }

  let subtotal = 0;
  const resumoCompra = carrinho.map(item => {
    const preco = parseFloat(item.preco.toString().replace("R$", "").replace(",", ".")) || 0;
    const quantidade = parseInt(item.quantidade) || 1;
    const subtotalItem = preco * quantidade;
    subtotal += subtotalItem;

    return {
      nome: item.nome,
      preco: preco,
      quantidade: quantidade,
      imagem: item.imagem || "",
      desconto: 0 // você pode calcular por item, mas aqui usamos desconto global
    };
  });

  const valorDesconto = Math.round(subtotal * (descontoPercentual / 100));
  const totalComDesconto = subtotal - valorDesconto;

  // ✅ Salvar todos os dados necessários para o checkout
  localStorage.setItem("resumoCompra", JSON.stringify(resumoCompra));
  localStorage.setItem("resumoDados", JSON.stringify({
    subtotal: subtotal,
    valorDesconto: valorDesconto,
    total: totalComDesconto
  }));
  localStorage.setItem("cupomAplicado", cupom);
  localStorage.setItem("descontoAplicado", valorDesconto.toString());

  // ✅ Redireciona para checkout em nova aba
   window.location.href = "checkout.html";
}

document.addEventListener("click", function (event) {
  const sidebar = document.getElementById("cartSidebar");
  const cartIcon = document.querySelector(".cart-icon");
  if (sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !cartIcon.contains(event.target)) {
    sidebar.classList.remove("open");
  }
});

function limparCupom() {
  const input = document.getElementById("inputCupom");
  const mensagem = document.getElementById("mensagemCupom");

  input.value = "";
  localStorage.removeItem("cupom");
  mensagem.textContent = "";
  abrirSidebarCarrinho();
}