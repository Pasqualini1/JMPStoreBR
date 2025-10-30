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

window.addEventListener("DOMContentLoaded", () => {
  const containerCompra = document.getElementById("resumoCompra");
  const containerCliente = document.getElementById("resumoCliente");
  const containerFinanceiro = document.getElementById("resumoFinanceiro");

  const carrinhoBruto = localStorage.getItem("carrinho");
  const cupomAplicado = localStorage.getItem("cupomAplicado");
  const descontoBruto = localStorage.getItem("descontoAplicado");
  const dadosCliente = JSON.parse(localStorage.getItem("dadosCliente")) || {};
  let descontoAplicado = 0;

  if (descontoBruto) {
    const valor = descontoBruto.replace("R$", "").replace(",", ".").trim();
    descontoAplicado = parseFloat(valor) || 0;
  }

  if (!carrinhoBruto) {
    containerCompra.innerText = "Nenhum produto no resumo da compra.";
    return;
  }

  const resumo = JSON.parse(carrinhoBruto);
  let total = 0;
  let html = "";

  resumo.forEach((item) => {
    const preco = typeof item.preco === "string"
      ? parseFloat(item.preco.replace("R$", "").replace(",", ".").trim())
      : parseFloat(item.preco) || 0;
    const quantidade = parseInt(item.quantidade) || 1;
    const subtotal = preco * quantidade;
    total += subtotal;

    html += `
      <div class="item-resumo">
        <img src="${item.imagem}" alt="${item.nome}" width="100"><br>
        <strong>${item.nome}</strong><br>
        Quantidade: ${quantidade}<br>
        Preço: R$ ${preco.toFixed(2)}<br>
      </div>
      <br>
      <hr>
    `;
  });

  containerCompra.innerHTML = html;

  // Exibir dados do cliente entre resumo de produtos e valores
  if (containerCliente && Object.keys(dadosCliente).length > 0) {
    containerCliente.innerHTML = `
      <h3>Dados do Cliente</h3>
      <p><strong>Nome:</strong> ${dadosCliente.nome || ""}</p>
      <p><strong>Email:</strong> ${dadosCliente.email || ""}</p>
      <p><strong>Telefone:</strong> ${dadosCliente.telefone || ""}</p>
      <p><strong>Endereço:</strong> ${dadosCliente.endereco || ""}</p>
      <p><strong>Estado:</strong> ${dadosCliente.estado || ""}</p>
      <hr>
    `;
  }

  let financeiroHTML = `<p><strong>Total:</strong> R$ ${total.toFixed(2)}</p>`;

  if (cupomAplicado && descontoAplicado > 0) {
    financeiroHTML += `
      <p><strong>Cupom:</strong> ${cupomAplicado}</p>
      <p><strong>Desconto:</strong> -R$ ${descontoAplicado.toFixed(2)}</p>
      <h4>Total: R$ ${(total - descontoAplicado).toFixed(2)}</h4>
    `;
  }

  containerFinanceiro.innerHTML = financeiroHTML;

  // Limpa localStorage após um tempo
  setTimeout(() => {
    localStorage.removeItem("carrinho");
    localStorage.removeItem("cupomAplicado");
    localStorage.removeItem("descontoAplicado");
    localStorage.removeItem("resumoCompra");
    localStorage.removeItem("resumoDados");
    localStorage.removeItem("dadosCliente");
  }, 5000);
});
