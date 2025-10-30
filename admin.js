// Gerenciador de Produtos Completo
class ProductManager {
    constructor() {
        this.form = document.getElementById('product-form');
        this.previewContainer = document.getElementById('preview-container');
        this.productsContainer = document.getElementById('products-container');
        this.imageInput = document.getElementById('product-image');

        this.init();
    }

    init() {
        this.initForm();
        this.initImagePreview();
        this.loadProducts();
    }

    initForm() {
        const addButton = document.getElementById('add-product-btn');
        if (addButton) {
            addButton.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.addProduct();
            });
        }
    }

    initImagePreview() {
        if (this.imageInput) {
            this.imageInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                        this.previewContainer.innerHTML = `
                            <div class="preview-wrapper">
                                <img src="${event.target.result}" class="img-preview">
                                <button type="button" class="remove-preview">×</button>
                            </div>
                        `;

                        document.querySelector('.remove-preview').addEventListener('click', () => {
                            this.previewContainer.innerHTML = '';
                            this.imageInput.value = '';
                        });
                    };
                    reader.readAsDataURL(file);
                }
            });
        }
    }

    async addProduct() {
        if (!this.form) return;

        const formData = new FormData(this.form);

        // Validação básica
        if (!formData.get('nome') || !formData.get('preco') || !this.imageInput.files[0]) {
            alert('Preencha todos os campos!');
            return;
        }

        try {
            const response = await fetch('api/produtos/crud.php', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (result.success) {
                alert('Produto adicionado com sucesso!');
                this.form.reset();
                this.previewContainer.innerHTML = '';
                this.loadProducts();
            } else {
                alert(result.message || 'Erro ao adicionar produto');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Falha na comunicação com o servidor');
        }
    }

    async loadProducts() {
        try {
            console.log('Iniciando carregamento de produtos...'); // Debug
            const response = await fetch('api/produtos/crud.php');

            console.log('Status da resposta:', response.status); // Debug

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Resposta não OK:', errorText);
                throw new Error(`Erro HTTP: ${response.status} - ${errorText}`);
            }

            const produtos = await response.json();
            console.log('Produtos recebidos:', produtos); // Debug
            this.renderProducts(produtos);

        } catch (error) {
            console.error('Erro detalhado:', {
                message: error.message,
                stack: error.stack,
                fullError: error
            });

            if (this.productsContainer) {
                this.productsContainer.innerHTML = `
                    <p class="error-message">
                        Erro ao carregar produtos. 
                        <button onclick="location.reload()">Tentar novamente</button>
                    </p>
                `;
            }
        }
    }

    async deleteProduct(id) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;

    try {
        const formData = new FormData();
        formData.append('action', 'delete');
        formData.append('id', id);

        const response = await fetch('https://jmpstorebr.rf.gd/api/produtos/crud.php', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.success) {
            this.loadProducts();
        } else {
            alert(result.message || 'Erro ao excluir produto');
        }
    } catch (error) {
        console.error('Erro ao excluir:', error);
        alert('Falha ao comunicar com o servidor');
    }
}

    renderProducts(produtos) {
        if (!this.productsContainer) return;

        if (!produtos || produtos.length === 0) {
            this.productsContainer.innerHTML = `
                <div class="no-products">
                    <i class="fas fa-box-open" style="font-size: 32px; margin-bottom: 10px;"></i>
                    <p>Nenhum produto cadastrado</p>
                </div>
            `;
            return;
        }

        this.productsContainer.innerHTML = produtos.map(produto => `
            <div class="product-card">
                <img src="${produto.imagem}" alt="${produto.nome}">
                <div class="product-info">
                    <h3>${produto.nome}</h3>
                    <span class="price">R$ ${produto.preco.toFixed(2)}</span>
                    <button class="delete-btn" data-id="${produto.id}">Excluir</button>
                </div>
            </div>
        `).join('');

        // Adiciona eventos aos botões de exclusão
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const id = e.target.getAttribute('data-id');
                if (id) {
                    this.deleteProduct(id);
                }
            });
        });
    }
}

// Inicializa quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    window.productManager = new ProductManager();
});