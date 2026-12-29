const WHATSAPP_NUMERO = "5511959758430"; // Troque pelo seu número com DDI + DDD
const STORAGE_KEY = "moda_urbana_carrinho_v1";

const PRODUTOS = [
  {
    id: 1,
    nome: "Camiseta Oversized Preta",
    categoria: "camisetas",
    variacao: "Algodão 100% • Corte Amplo",
    tamanhos: ["P", "M", "G", "GG"],
    preco: 79.90,
    imagem: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 2,
    nome: "Camiseta Básica Branca",
    categoria: "camisetas",
    variacao: "Gola Careca • Toque Macio",
    tamanhos: ["P", "M", "G", "GG"],
    preco: 59.90,
    imagem: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 3,
    nome: "Calça Alfaiataria Preta",
    categoria: "calcas",
    variacao: "Corte Reto • Cintura Alta",
    tamanhos: ["38", "40", "42", "44", "46"],
    preco: 179.90,
    imagem: "./assets/img/calca_alfaiataria_preta_cintura_alta.jpg"
  },
  {
    id: 4,
    nome: "Calça Jeans Slim Escura",
    categoria: "calcas",
    variacao: "Elastano Confort • Modelagem Slim",
    tamanhos: ["38", "40", "42", "44"],
    preco: 149.90,
    imagem: "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 5,
    nome: "Shorts Moletom Cinza",
    categoria: "shorts",
    variacao: "Cordão Ajustável • Bolsos Laterais",
    tamanhos: ["P", "M", "G"],
    preco: 69.90,
    imagem: "https://images.unsplash.com/photo-1591195853828-11db59a44f6b?auto=format&fit=crop&w=800&q=75"
  },
  {
    id: 6,
    nome: "Shorts Tactel Praia Preto",
    categoria: "shorts",
    variacao: "Secagem Rápida • Elástico na Cintura",
    tamanhos: ["M", "G", "GG"],
    preco: 54.90,
    imagem: "https://images.unsplash.com/photo-1565084888279-aca607ecce0c?auto=format&fit=crop&w=800&q=75"
  }
];

let carrinho = carregarCarrinho();

const gridProdutos = document.getElementById("grid-produtos");
const botoesFiltro = document.querySelectorAll("#filtros-categoria button");
const btnTopoWhats = document.getElementById("btn-topo-whats");
const badgeCarrinho = document.getElementById("badge-carrinho");
const listaCarrinho = document.getElementById("lista-carrinho");
const totalCarrinho = document.getElementById("total-carrinho");
const btnFinalizarCompra = document.getElementById("btn-finalizar-compra");
const btnLimparCarrinho = document.getElementById("btn-limpar-carrinho");
const formCheckout = document.getElementById("form-checkout");

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function montarLinkWhatsApp(texto) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
}

function carregarCarrinho() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    return salvo ? JSON.parse(salvo) : [];
  } catch {
    return [];
  }
}

function salvarCarrinho() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(carrinho));
}

function adicionarAoCarrinho(produtoId, tamanho) {
  const produto = PRODUTOS.find((p) => p.id === produtoId);
  if (!produto) return;

  const existente = carrinho.find((item) => item.id === produtoId && item.tamanho === tamanho);
  if (existente) {
    existente.qtd += 1;
  } else {
    carrinho.push({
      id: produto.id,
      nome: produto.nome,
      preco: produto.preco,
      tamanho,
      qtd: 1
    });
  }

  salvarCarrinho();
  renderizarCarrinho();
}

function alterarQuantidade(index, delta) {
  const item = carrinho[index];
  if (!item) return;

  item.qtd += delta;
  if (item.qtd <= 0) {
    carrinho.splice(index, 1);
  }

  salvarCarrinho();
  renderizarCarrinho();
}

function removerItem(index) {
  carrinho.splice(index, 1);
  salvarCarrinho();
  renderizarCarrinho();
}

function renderizarCarrinho() {
  const totalItens = carrinho.reduce((acc, item) => acc + item.qtd, 0);
  const totalValor = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);

  badgeCarrinho.textContent = totalItens;
  totalCarrinho.textContent = formatarMoeda(totalValor);
  btnFinalizarCompra.disabled = carrinho.length === 0;

  if (carrinho.length === 0) {
    listaCarrinho.innerHTML = `
      <div class="text-center text-muted py-5 small">
        Seu carrinho está vazio.<br />Escolha uma peça e clique em <strong>Adicionar</strong>.
      </div>
    `;
    return;
  }

  listaCarrinho.innerHTML = carrinho.map((item, idx) => `
    <div class="item-carrinho mb-2">
      <div class="d-flex justify-content-between align-items-start gap-2">
        <div>
          <div class="fw-semibold small">${item.nome}</div>
          <div class="text-muted small">Tam: ${item.tamanho} • ${formatarMoeda(item.preco)}</div>
        </div>
        <button type="button" class="btn btn-sm btn-link text-danger p-0 text-decoration-none" data-remover="${idx}">✕</button>
      </div>
      <div class="d-flex justify-content-between align-items-center mt-2">
        <div class="btn-group btn-group-sm" role="group">
          <button type="button" class="btn btn-outline-dark" data-qtd="${idx}" data-delta="-1">-</button>
          <button type="button" class="btn btn-outline-dark disabled" disabled>${item.qtd}</button>
          <button type="button" class="btn btn-outline-dark" data-qtd="${idx}" data-delta="1">+</button>
        </div>
        <strong class="small">${formatarMoeda(item.preco * item.qtd)}</strong>
      </div>
    </div>
  `).join("");

  listaCarrinho.querySelectorAll("[data-qtd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      alterarQuantidade(Number(btn.dataset.qtd), Number(btn.dataset.delta));
    });
  });

  listaCarrinho.querySelectorAll("[data-remover]").forEach((btn) => {
    btn.addEventListener("click", () => {
      removerItem(Number(btn.dataset.remover));
    });
  });
}

function renderizarProdutos(categoria = "todos") {
  const filtrados = categoria === "todos"
    ? PRODUTOS
    : PRODUTOS.filter((item) => item.categoria === categoria);

  gridProdutos.innerHTML = filtrados.map((item) => {
    const opcoesTamanho = item.tamanhos
      .map((tam) => `<option value="${tam}">${tam}</option>`)
      .join("");

    return `
      <div class="col-12 col-sm-6 col-lg-4">
        <article class="card-produto h-100 d-flex flex-column">
          <img src="${item.imagem}" alt="${item.nome}" loading="lazy" />
          <div class="p-3 d-flex flex-column flex-grow-1">
            <span class="text-uppercase small text-muted fw-semibold">${item.categoria}</span>
            <h2 class="h6 fw-bold mt-1 mb-1">${item.nome}</h2>
            <p class="small text-secondary mb-2">${item.variacao}</p>

            <div class="mb-3">
              <label for="tam-${item.id}" class="form-label small fw-semibold mb-1">Tamanho:</label>
              <select id="tam-${item.id}" class="form-select form-select-sm">
                ${opcoesTamanho}
              </select>
            </div>

            <div class="mt-auto d-flex justify-content-between align-items-center gap-2">
              <span class="preco-destaque">${formatarMoeda(item.preco)}</span>
              <button type="button" class="btn btn-dark btn-sm fw-semibold btn-add-carrinho" data-id="${item.id}">
                Adicionar
              </button>
            </div>
          </div>
        </article>
      </div>
    `;
  }).join("");

  gridProdutos.querySelectorAll(".btn-add-carrinho").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const select = document.getElementById(`tam-${id}`);
      const tamanho = select ? select.value : "P";
      adicionarAoCarrinho(id, tamanho);

      const textoOriginal = btn.textContent;
      btn.textContent = "Adicionado ✓";
      btn.classList.replace("btn-dark", "btn-success");
      setTimeout(() => {
        btn.textContent = textoOriginal;
        btn.classList.replace("btn-success", "btn-dark");
      }, 900);
    });
  });
}

formCheckout.addEventListener("submit", (event) => {
  event.preventDefault();
  if (carrinho.length === 0) return;

  const nome = document.getElementById("cliente-nome").value.trim();
  const entrega = document.getElementById("entrega-tipo").value;
  const pagamento = document.getElementById("pagamento-tipo").value;
  const obs = document.getElementById("pedido-obs").value.trim();

  const linhasItens = carrinho.map((item) =>
    `• ${item.qtd}x ${item.nome} (Tam: ${item.tamanho}) — ${formatarMoeda(item.preco * item.qtd)}`
  ).join("\n");

  const totalValor = carrinho.reduce((acc, item) => acc + item.preco * item.qtd, 0);

  const mensagem = [
    "Olá! Quero finalizar meu pedido na *Moda Urbana*:",
    "",
    linhasItens,
    "",
    `*Total:* ${formatarMoeda(totalValor)}`,
    `*Cliente:* ${nome}`,
    `*Recebimento:* ${entrega}`,
    `*Pagamento:* ${pagamento}`,
    obs ? `*Endereço/Obs:* ${obs}` : ""
  ].filter(Boolean).join("\n");

  window.open(montarLinkWhatsApp(mensagem), "_blank", "noopener");
});

btnLimparCarrinho.addEventListener("click", () => {
  carrinho = [];
  salvarCarrinho();
  renderizarCarrinho();
});

botoesFiltro.forEach((botao) => {
  botao.addEventListener("click", () => {
    botoesFiltro.forEach((b) => b.classList.remove("active", "btn-dark"));
    botoesFiltro.forEach((b) => b.classList.add("btn-outline-dark"));
    botao.classList.remove("btn-outline-dark");
    botao.classList.add("active", "btn-dark");
    renderizarProdutos(botao.dataset.categoria);
  });
});

btnTopoWhats.href = montarLinkWhatsApp("Olá! Vim pelo catálogo Moda Urbana e queria tirar uma dúvida sobre as peças.");
renderizarProdutos();
renderizarCarrinho();