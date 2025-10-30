window.onload = function () {
  // Configuração inicial da página
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  setTimeout(() => {
    window.scrollTo(0, 0);
  }, 50);

  // Preloader
  setTimeout(() => {
    const preloader = document.getElementById("preloader");
    if (preloader) preloader.classList.add("hidden");
  }, 1000);
};

// Suavização de rolagem
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href").substring(1);
    const target = document.getElementById(targetId);

    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });
});

// Barra de pesquisa
function redirectToSearch(event) {
  event.preventDefault();
  const termo = document.getElementById("search-input").value.trim();
  if (termo) {
    window.location.href = `pesquisa.html?q=${encodeURIComponent(termo)}`;
  }
}

function toggleMenu() {
  const menu = document.querySelector('.navbar-collapse');
  menu.classList.toggle('show');

  // Opcional: animação do ícone
  const icon = document.querySelector('.navbar-toggler i');
  if (menu.classList.contains('show')) {
    icon.classList.replace('fa-bars', 'fa-times');
  } else {
    icon.classList.replace('fa-times', 'fa-bars');
  }
}

// Variável para controlar se os cards foram expandidos
let cardsExpandidos = false;

// Controle de cards mobile
function mostrarMaisCards(event) {
  if (window.innerWidth > 768) return;
  if (event) event.stopPropagation();

  const cards = document.querySelectorAll(".produto-card");
  cards.forEach((card, index) => {
    if (index >= 4) {
      card.style.display = "flex";
    }
  });

  document.querySelector(".ver-mais-mobile").style.display = "none";
  document.querySelector(".ver-menos-mobile").style.display = "block";

  cardsExpandidos = true; // marca que os cards foram expandidos
}

function esconderCards(event) {
  if (window.innerWidth > 768) return;
  if (event) event.stopPropagation();

  const cards = document.querySelectorAll(".produto-card");
  cards.forEach((card, index) => {
    if (index >= 4) {
      card.style.display = "none";
    }
  });

  document.querySelector(".ver-mais-mobile").style.display = "block";
  document.querySelector(".ver-menos-mobile").style.display = "none";

  cardsExpandidos = false; // marca que os cards estão recolhidos
}

// Configurar cards iniciais no mobile
function setupInitialMobileCards() {
  if (window.innerWidth <= 768 && !cardsExpandidos) {
    const cards = document.querySelectorAll(".produto-card");
    cards.forEach((card, index) => {
      if (index >= 4) {
        card.style.display = "none";
      }
    });

    if (cards.length > 4) {
      document.querySelector(".ver-mais-mobile").style.display = "block";
      document.querySelector(".ver-menos-mobile").style.display = "none";
    }
  }
}

// Inicializa no carregamento da página
document.addEventListener("DOMContentLoaded", () => {
  const btnVerMais = document.querySelector(".ver-mais-mobile button");
  const btnVerMenos = document.querySelector(".ver-menos-mobile button");

  if (btnVerMais) {
    btnVerMais.addEventListener("click", (event) => {
      event.stopPropagation();
      mostrarMaisCards();
    });
  }

  if (btnVerMenos) {
    btnVerMenos.addEventListener("click", (event) => {
      event.stopPropagation();
      esconderCards();
    });
  }
});

// (Opcional) Se quiser atualizar os cards ao redimensionar para desktop ou mobile
window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    // No desktop mostra tudo
    const cards = document.querySelectorAll(".produto-card");
    cards.forEach((card) => {
      card.style.display = "flex";
    });
    document.querySelector(".ver-mais-mobile").style.display = "none";
    document.querySelector(".ver-menos-mobile").style.display = "none";
  } else {
    // No mobile, só se ainda não tiver expandido
    setupInitialMobileCards();
  }
});

// Sistema de Produtos
class ProductDisplay {
  constructor() {
    this.container = document.getElementById("produtos-container") || 
      document.getElementById("vitrine-produtos");
    this.init();
  }

  async init() {
    this.showLoading();
    await this.loadProducts();
    this.setupMobileCards();
  }

  async loadProducts() {
    try {
      const response = await fetch('api/produtos/crud.php');

      if (!response.ok) throw new Error('Erro na rede');

      const produtos = await response.json();
      this.renderProducts(produtos);

    } catch (error) {
      this.showError();
      console.error('Erro:', error);
    }
  }

  renderProducts(produtos) {
    if (!produtos || produtos.length === 0) {
      this.container.innerHTML = `<p class="sem-produtos">Nenhum produto encontrado</p>`;
      return;
    }

    const produtosOrdenados = produtos.sort((a, b) => 
      new Date(b.data) - new Date(a.data));

    this.container.innerHTML = produtosOrdenados.map(produto => `
      <div class="produto-card">
        <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
        <div class="produto-info">
          <h3>${produto.nome}</h3>
          <span class="preco">R$ ${parseFloat(produto.preco).toFixed(2)}</span>
          <button class="btn-comprar" data-id="${produto.id}">Adicionar</button>
        </div>
      </div>
    `).join('');

    this.setupEventListeners();
  }

  setupEventListeners() {
    document.querySelectorAll('.btn-comprar').forEach(btn => {
      btn.addEventListener('click', () => {
        this.addToCart(btn.dataset.id);
      });
    });
  }

  addToCart(id) {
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

  showLoading() {
    this.container.innerHTML = `<div class="loading-spinner"></div>`;
  }

  showError() {
    const container = document.querySelector('.mensagem-container');
    if (container) {
      container.innerHTML = `
        <p class="erro-carregamento">
          Ops! Não conseguimos carregar os produtos.
          <button onclick="location.reload()">Tentar novamente</button>
        </p>
      `;
    } else {
      console.error("O contêiner não foi encontrado.");
    }
  }

  setupMobileCards() {
    // Ajuste para esconder itens em dispositivos móveis
    if (window.innerWidth <= 768) {
      document.querySelectorAll(".hidden-on-mobile").forEach(card => {
        card.style.display = "none";
      });
    }
  }
}

// Para inicializar a classe:
const produtosDisplay = new ProductDisplay();

//pop up de login
function toggleLoginPopup() {
  var popup = document.getElementById("loginPopup");
  popup.style.display = (popup.style.display === "block") ? "none" : "block";
}

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  // Cria o objeto de dados para enviar
  const data = new FormData();
  data.append("username", username);
  data.append("password", password);

  // Envia os dados para o PHP via AJAX (usando fetch)
  fetch('api/produtos/verificar_login.php', {  // Certifique-se de que o caminho está correto
    method: 'POST',
    body: data
  })
  .then(response => response.text())
  .then(result => {
    if (result === "success") {
      // Limpa os campos de entrada de usuário e senha
      document.getElementById("username").value = "";
      document.getElementById("password").value = "";

      // Abre a página admin.html em uma nova aba ou janela
      window.open("admin.html", "_blank"); // Abre em nova aba/janela

      // Fecha o popup de login automaticamente
      toggleLoginPopup(); // Fecha o popup
    } else {
      alert("Usuário ou senha incorretos!");
    }
  })
  .catch(error => console.error('Erro:', error));
});

document.addEventListener("DOMContentLoaded", () => {
  new ProductDisplay();
  setupInitialMobileCards();

  // Eventos mobile
  document.querySelector(".ver-mais-mobile")?.addEventListener("click", mostrarMaisCards);
  document.querySelector(".ver-menos-mobile")?.addEventListener("click", esconderCards);

  // Reconfigurar cards quando a janela for redimensionada
  window.addEventListener("resize", setupInitialMobileCards);

  // Barra de pesquisa
  document.getElementById("search-form")?.addEventListener("submit", redirectToSearch);
});

// Aplica o desconto com base no cupom digitado
function aplicarCupomDesconto(cupomDigitado) {
  const cupons = { "TESTE": 25 }; // Exemplo de cupom
  return cupons[cupomDigitado.toUpperCase()] || 0;
}

// Função que carrega e renderiza os itens do carrinho ao carregar a página
function renderizarCarrinho() {
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  const cartItems = document.getElementById("cartItems");
  const emptyMessage = document.getElementById("emptyCartMessage");

  cartItems.innerHTML = ""; // Limpa os itens antes de adicionar novamente

  if (carrinho.length === 0) {
    emptyMessage.style.display = "block"; // Exibe mensagem "Carrinho vazio"
  } else {
    emptyMessage.style.display = "none"; // Esconde a mensagem de carrinho vazio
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

  // Atualiza o subtotal e total do carrinho
  atualizarTotais();
}

// Atualiza o contador do carrinho
function atualizarContadorCarrinho() {
  const contador = document.getElementById("cartCount") || document.querySelector(".contador-carrinho");
  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  if (contador) {
    contador.textContent = carrinho.length;
  } else {
    console.warn("Elemento do contador do carrinho não encontrado no DOM.");
  }
}

// Função que atualiza os totais (subtotal, desconto e total)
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

  // Se o cupom não for válido ou não existir, o desconto é 0
  if (cupom && aplicarCupomDesconto(cupom)) {
    desconto = aplicarCupomDesconto(cupom);
  } else {
    localStorage.removeItem("cupom"); // Remove o cupom se não for válido
  }

  const valorDesconto = Math.round(subtotal * (desconto / 100));
  const totalComDesconto = subtotal - valorDesconto;

  // Atualiza os valores na interface
  subtotalDisplay.textContent = `Subtotal: R$ ${subtotal.toFixed(2)}`;
  descontoDisplay.textContent = `Desconto: R$ ${valorDesconto.toFixed(2)}`;
  totalDisplay.textContent = `Total: R$ ${totalComDesconto.toFixed(2)}`;
}

// Função que executa após a página carregar
window.addEventListener("load", function () {
  atualizarContadorCarrinho(); // Atualiza o contador do carrinho
  renderizarCarrinho(); // Garante que o carrinho seja exibido corretamente após o carregamento

  // Remove o cupom ao recarregar a página (se não houver um cupom válido)
  localStorage.removeItem("cupom");
});

// Abre a sidebar do carrinho
function abrirSidebarCarrinho() {
  const sidebar = document.getElementById("cartSidebar");
  const totalDisplay = document.getElementById("totalCarrinho");
  const descontoDisplay = document.getElementById("descontoAplicado");
  const subtotalDisplay = document.getElementById("subtotalCarrinho");

  const carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  renderizarCarrinho(); // Chama a função para renderizar os itens do carrinho

  let subtotal = 0;
  carrinho.forEach(item => {
    const preco = parseFloat(item.preco.replace("R$", "").replace(",", ".")) || 0;
    subtotal += preco;
  });

  let cupom = localStorage.getItem("cupom") || "";
  let desconto = 0;

  if (cupom && aplicarCupomDesconto(cupom)) {
    desconto = aplicarCupomDesconto(cupom);
  }

  const valorDesconto = Math.round(subtotal * (desconto / 100));
  const totalComDesconto = subtotal - valorDesconto;

  subtotalDisplay.textContent = `Subtotal: R$ ${subtotal.toFixed(2)}`;
  descontoDisplay.textContent = `Desconto: R$ ${valorDesconto.toFixed(2)}`;
  totalDisplay.textContent = `Total: R$ ${totalComDesconto.toFixed(2)}`;

  sidebar.classList.add("open");
}

// Função que executa após a página carregar
window.addEventListener("load", function () {
  atualizarContadorCarrinho(); // Atualiza o contador do carrinho
  renderizarCarrinho(); // Garante que o carrinho seja exibido corretamente após o carregamento
});

// Função para aplicar cupom de desconto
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

// Função que remove um item do carrinho
function removerDoCarrinho(index) {
  let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];
  carrinho.splice(index, 1);
  localStorage.setItem("carrinho", JSON.stringify(carrinho));

  // ⚡ Se o carrinho estiver vazio, remove o cupom
  if (carrinho.length === 0) {
    localStorage.removeItem("cupom");
  }

  abrirSidebarCarrinho(); // Reabre a sidebar e renderiza os itens novamente
  atualizarContadorCarrinho(); // Atualiza o contador
  atualizarTotais(); // Atualiza o subtotal e o total após a remoção
}

// Alterna a exibição da sidebar do carrinho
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

// Fecha a sidebar se clicar fora
document.addEventListener("click", function (event) {
  const sidebar = document.getElementById("cartSidebar");
  const cartIcon = document.querySelector(".cart-icon");
  if (sidebar.classList.contains("open") &&
    !sidebar.contains(event.target) &&
    !cartIcon.contains(event.target)) {
    sidebar.classList.remove("open");
  }
});

// Limpa o cupom e reabre a sidebar para atualização
function limparCupom() {
  const input = document.getElementById("inputCupom");
  const mensagem = document.getElementById("mensagemCupom");

  input.value = "";
  localStorage.removeItem("cupom");
  mensagem.textContent = "";
  abrirSidebarCarrinho();
}