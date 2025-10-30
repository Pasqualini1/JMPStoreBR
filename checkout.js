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

document.addEventListener("DOMContentLoaded", () => {
  const resumoPedido = document.getElementById('resumoPedido');
  const resumo = JSON.parse(localStorage.getItem('resumoCompra')) || [];

  // Pega o cupom e o desconto diretamente do localStorage
  const cupomAplicado = localStorage.getItem('cupomAplicado') || null;
  const descontoBruto = localStorage.getItem('descontoAplicado');
  let descontoAplicado = 0;

  if (descontoBruto) {
    const valor = descontoBruto.replace("R$", "").replace(",", ".").trim();
    descontoAplicado = parseFloat(valor) || 0;
  }

  let subtotal = 0;

  if (resumo.length === 0) {
    resumoPedido.innerHTML = '<p>Nenhum produto no resumo da compra.</p>';
    return;
  }

  resumo.forEach(item => {
    const preco = parseFloat(item.preco) || 0;
    const quantidade = parseInt(item.quantidade) || 1;
    const total = preco * quantidade;
    subtotal += total;

    const imagemSrc = item.imagem && item.imagem.trim() !== "" ? item.imagem : "https://via.placeholder.com/100";

    const itemResumo = document.createElement('div');
    itemResumo.classList.add('item-resumo');
    itemResumo.innerHTML = `
      <img src="${imagemSrc}" alt="${item.nome}" class="thumb-produto">
      <div class="info-produto">
        <h3>${item.nome}</h3>
        <p>Preço unitário: R$ ${preco.toFixed(2)}</p>
        <p>Quantidade: ${quantidade}</p>
      </div>
    `;
    resumoPedido.appendChild(itemResumo);
  });

  const totalFinal = subtotal - descontoAplicado;

  const resumoFinal = document.createElement("div");
  resumoFinal.classList.add("resumo-final");

  resumoFinal.innerHTML = `
    <h3>Resumo Geral</h3>
    <p>Subtotal: R$ ${subtotal.toFixed(2)}</p>
    <p>Desconto aplicado: R$ ${descontoAplicado.toFixed(2)}</p>
    ${cupomAplicado ? `<p><strong>Cupom:</strong> ${cupomAplicado}</p>` : ''}
    <p><strong>Total: R$ ${totalFinal.toFixed(2)}</strong></p>
  `;

  resumoPedido.appendChild(resumoFinal);
});

const form = document.getElementById("formCheckout");
if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const telefone = document.getElementById("telefone").value;
    const rua = document.getElementById("rua").value;
    const numero = document.getElementById("numero").value;
    const complemento = document.getElementById("complemento").value;
    const cidade = document.getElementById("cidade").value;
    const cep = document.getElementById("cep").value;

    const endereco = `${rua}, ${numero}${complemento ? `, ${complemento}` : ""} - ${cidade}, ${cep}`;
    const estado = document.getElementById("estado").value;

    const resumo = JSON.parse(localStorage.getItem('resumoCompra')) || [];
    const dadosResumo = JSON.parse(localStorage.getItem('resumoDados')) || {};
    const cupom = (dadosResumo.cupom || "").toUpperCase();

    let mensagem = `🛒 *Resumo do Pedido*\n\n`;

    resumo.forEach((item, index) => {
      mensagem += `*Produto ${index + 1}*\n`;
      mensagem += `📦 *${item.nome}*\n`;
      mensagem += `🖼️ *Imagem:* ${item.imagem}\n`;
      mensagem += `💰 *Preço unitário:* R$ ${parseFloat(item.preco).toFixed(2)}\n`;
      mensagem += `🔢 *Quantidade:* ${item.quantidade}\n\n`;
    });

    mensagem += `🧾 *Resumo*\n`;
    mensagem += `*Subtotal:* R$ ${dadosResumo.subtotal.toFixed(2)}\n`;
    mensagem += `*Desconto:* R$ ${dadosResumo.valorDesconto.toFixed(2)}\n`;
    if (cupom) mensagem += `*Cupom:* ${cupom}\n`;
    mensagem += `*Total:* R$ ${dadosResumo.total.toFixed(2)}\n\n`;

    mensagem += `📍 *Dados do Cliente*\n`;
    mensagem += `👤 *Nome:* ${nome}\n`;
    mensagem += `📱 *Telefone:* ${telefone}\n`;
    mensagem += `🏠 *Endereço:* ${endereco}\n`;
    mensagem += `🗺️ *Estado:* ${estado}\n`;

    const numeroDestino = "+5545999359863"; // Substitua por seu número com DDI, ex: 5511999999999
    const url = `https://wa.me/${numeroDestino}?text=${encodeURIComponent(mensagem)}`;

    // Abre o WhatsApp em nova aba
    // Abre o WhatsApp em nova aba
    window.open(url, "_blank");
    
    // Salva os dados do cliente no localStorage
    const dadosCliente = {
      nome,
      email,
      telefone,
      endereco,
      estado,
    };
    localStorage.setItem("dadosCliente", JSON.stringify(dadosCliente));
    
    // Redireciona para página de obrigado após 1 segundo
    setTimeout(() => {
      window.location.href = "obrigado.html";
    }, 1000);
  });
};





