// sendBudget.js - Versão com Busca de IDs Reais

const CRM_CONFIG = {
    BASE_URL: 'https://www.uchasoft.com.br/turbinador/api/',
    USER: 'colorplus',
    API_TOKEN: 'e3b29f68-b5f6-474f-bd01-26bc3d1c480b'
};

class CRMIntegration {
    constructor() {
        this.authorizationCode = null;
        this.produtosCache = new Map(); // Cache de mapeamento código -> ID
    }

    async makeRequest(url, options) {
        console.log('🔧 Fazendo requisição para:', url);
        
        try {
            const response = await fetch(url, {
                ...options,
                mode: 'cors'
            });
            
            console.log('🔧 Status da resposta:', response.status);
            
            if (response.ok) {
                const data = await response.json();
                console.log('🔧 Resposta do servidor:', data);
                return data;
            } else {
                const errorText = await response.text();
                console.error('🔧 Erro HTTP:', response.status, errorText);
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
        } catch (error) {
            console.error('🔧 Erro na requisição:', error);
            throw error;
        }
    }

    async authenticate() {
        try {
            const authData = {
                user: CRM_CONFIG.USER,
                apiId: CRM_CONFIG.API_TOKEN
            };

            console.log('🔐 Tentando autenticar...');
            const data = await this.makeRequest(CRM_CONFIG.BASE_URL + 'Authorize', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(authData)
            });
            
            if (data.ReturnCode === '000') {
                this.authorizationCode = data.Authorization;
                console.log('🔐 Autenticação bem-sucedida!');
                return { success: true, authorization: data.Authorization };
            } else {
                return { success: false, error: `Código de retorno: ${data.ReturnCode}` };
            }
        } catch (error) {
            return { success: false, error: `Erro na autenticação: ${error.message}` };
        }
    }

    // NOVA FUNÇÃO: Buscar ID do produto pelo código
    async buscarIdProduto(codigoProduto) {
        if (!this.authorizationCode) {
            const authResult = await this.authenticate();
            if (!authResult.success) return authResult;
        }

        // Verificar se já temos no cache
        if (this.produtosCache.has(codigoProduto)) {
            return { success: true, idProduto: this.produtosCache.get(codigoProduto) };
        }

        try {
            console.log('🔍 Buscando ID do produto:', codigoProduto);
            
            const searchData = {
                token: this.authorizationCode,
                function: "ByCode", // Buscar por código
                criteria: codigoProduto
            };

            const data = await this.makeRequest(CRM_CONFIG.BASE_URL + 'CRM_GetProducts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(searchData)
            });

            if (data.ReturnCode === '000' && data.Products && data.Products.length > 0) {
                const produto = data.Products[0];
                const idProduto = produto.ID || produto.Id || produto.id;
                
                if (idProduto) {
                    // Salvar no cache
                    this.produtosCache.set(codigoProduto, idProduto);
                    console.log('🔍 Produto encontrado:', { codigo: codigoProduto, id: idProduto });
                    return { success: true, idProduto: idProduto };
                } else {
                    return { success: false, error: `ID não encontrado para o produto ${codigoProduto}` };
                }
            } else {
                return { success: false, error: `Produto não encontrado: ${codigoProduto}` };
            }
        } catch (error) {
            return { success: false, error: `Erro ao buscar produto: ${error.message}` };
        }
    }

    async createShoppingCart() {
        if (!this.authorizationCode) {
            const authResult = await this.authenticate();
            if (!authResult.success) return authResult;
        }

        try {
            const cartData = {
                token: this.authorizationCode
            };

            console.log('🛒 Criando carrinho...');
            const data = await this.makeRequest(CRM_CONFIG.BASE_URL + 'CRM_CreateShopCart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(cartData)
            });
            
            if (data.ReturnCode === '000') {
                console.log('🛒 Carrinho criado! ID:', data.ShopCartID);
                return { success: true, shopCartID: data.ShopCartID };
            } else if (data.ReturnCode === '001') {
                this.authorizationCode = null;
                return await this.createShoppingCart();
            } else {
                return { success: false, error: `Erro ao criar carrinho: ${data.ReturnCode}` };
            }
        } catch (error) {
            return { success: false, error: `Erro na criação do carrinho: ${error.message}` };
        }
    }

    async addItemToCart(shopCartID, productData) {
        if (!this.authorizationCode) {
            const authResult = await this.authenticate();
            if (!authResult.success) return authResult;
        }

        try {
            const itemData = {
                token: this.authorizationCode,
                shopCartID: shopCartID,
                idProduto: productData.idProduto.toString(), // Garantir que é string (mas conteúdo numérico)
                idDetalhe: productData.idDetalhe.toString(), // Garantir que é string (mas conteúdo numérico)
                quantidade: productData.quantidade || '1'
            };

            console.log('📦 Adicionando produto ao carrinho:', itemData);

            const data = await this.makeRequest(CRM_CONFIG.BASE_URL + 'CRM_ShopCartAddItem', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(itemData)
            });
            
            if (data.ReturnCode === '000') {
                console.log('📦 Produto adicionado! Item ID:', data.ShopCartItemID);
                return { success: true, shopCartItemID: data.ShopCartItemID };
            } else if (data.ReturnCode === '001') {
                this.authorizationCode = null;
                return await this.addItemToCart(shopCartID, productData);
            } else {
                return { success: false, error: `Erro ao adicionar item: ${data.ReturnCode}` };
            }
        } catch (error) {
            return { success: false, error: `Erro ao adicionar item: ${error.message}` };
        }
    }

    async convertCartToOrder(shopCartID, clientData) {
        if (!this.authorizationCode) {
            const authResult = await this.authenticate();
            if (!authResult.success) return authResult;
        }

        try {
            let mobile = (clientData.celular || '').replace(/\D/g, '');
            let prefix = clientData.ddd || '11';

            const orderData = {
                token: this.authorizationCode,
                shopCartID: shopCartID,
                name: clientData.nome || '',
                company: clientData.empresa || '',
                companyID: '',
                email: clientData.email || '',
                prefix: prefix,
                telephone: (clientData.fixo || '').replace(/\D/g, ''),
                mobile: mobile,
                extension: clientData.ramal || '',
                address: clientData.endereco || '',
                city: clientData.cidade || '',
                estate: clientData.uf || '',
                neighbor: clientData.bairro || '',
                zipCode: clientData.cep || ''
            };

            console.log('📋 Convertendo carrinho em pedido...');
            const data = await this.makeRequest(CRM_CONFIG.BASE_URL + 'CRM_CreateOrderFromShopCart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify(orderData)
            });
            
            if (data.ReturnCode === '000') {
                console.log('📋 Pedido criado! ID:', data.OrderID);
                return { success: true, orderID: data.OrderID };
            } else if (data.ReturnCode === '001') {
                this.authorizationCode = null;
                return await this.convertCartToOrder(shopCartID, clientData);
            } else {
                return { success: false, error: `Erro ao criar pedido: ${data.ReturnCode}` };
            }
        } catch (error) {
            return { success: false, error: `Erro ao criar pedido: ${error.message}` };
        }
    }

    async sendBudgetToCRM(budgetData) {
        try {
            console.log('🚀 INICIANDO ENVIO DO ORÇAMENTO...');

            // Primeiro, mapear todos os códigos para IDs
            const produtosComIds = [];
            
            for (const produto of budgetData.produtos) {
                console.log('🔍 Buscando ID para:', produto.codigo);
                const idResult = await this.buscarIdProduto(produto.codigo);
                
                if (idResult.success) {
                    produtosComIds.push({
                        ...produto,
                        idProdutoReal: idResult.idProduto
                    });
                    console.log('✅ Mapeado:', produto.codigo, '→', idResult.idProduto);
                } else {
                    console.error('❌ Erro ao buscar ID para:', produto.codigo, idResult.error);
                    // Continuar mesmo com erro em algum produto
                    produtosComIds.push({
                        ...produto,
                        idProdutoReal: null
                    });
                }
            }

            // Criar carrinho
            const cartResult = await this.createShoppingCart();
            if (!cartResult.success) {
                return cartResult;
            }

            const shopCartID = cartResult.shopCartID;
            const addedItems = [];

            // Adicionar produtos ao carrinho
            for (const produto of produtosComIds) {
                if (!produto.idProdutoReal) {
                    console.warn('⚠️ Pulando produto sem ID:', produto.codigo);
                    continue;
                }

                const quantidades = produto.quantidades || ['1'];
                
                for (const quantidade of quantidades) {
                    const itemResult = await this.addItemToCart(shopCartID, {
                        idProduto: produto.idProdutoReal,
                        idDetalhe: "0", // ID numérico para "sem detalhe"
                        quantidade: quantidade
                    });
                    
                    if (itemResult.success) {
                        addedItems.push({
                            product: produto.nome,
                            quantidade: quantidade,
                            itemID: itemResult.shopCartItemID
                        });
                    } else {
                        console.error('❌ Erro ao adicionar produto:', produto.nome, itemResult.error);
                    }
                }
            }

            if (addedItems.length === 0) {
                return { success: false, error: 'Nenhum produto foi adicionado ao carrinho' };
            }

            console.log(`📊 Total de itens adicionados: ${addedItems.length}`);

            // Converter em pedido
            const orderResult = await this.convertCartToOrder(shopCartID, budgetData.cliente);
            
            if (orderResult.success) {
                console.log('🎉 ORÇAMENTO ENVIADO COM SUCESSO!');
                return {
                    success: true,
                    shopCartID: shopCartID,
                    orderID: orderResult.orderID,
                    itemsCount: addedItems.length,
                    message: 'Orçamento enviado com sucesso para o CRM!'
                };
            } else {
                return orderResult;
            }

        } catch (error) {
            return { success: false, error: `Erro no processo completo: ${error.message}` };
        }
    }
}

// Função principal
window.sendBudgetToCRM = async function(cliente, produtos) {
    try {
        console.log('📨 Enviando orçamento para CRM...');
        
        const crm = new CRMIntegration();
        
        const budgetData = {
            cliente: cliente,
            produtos: produtos
        };
        
        const result = await crm.sendBudgetToCRM(budgetData);
        
        if (result.success) {
            alert('✅ Orçamento enviado com sucesso! Em breve entraremos em contato.');
            localStorage.removeItem('orcamento');
            setTimeout(() => { window.location.reload(); }, 1000);
        } else {
            alert('❌ Erro ao enviar orçamento: ' + result.error);
            console.error('❌ Erro detalhado:', result);
        }
        
        return result;
    } catch (error) {
        console.error('💥 Erro inesperado:', error);
        alert('❌ Erro inesperado ao enviar orçamento. Por favor, tente novamente.');
        return { success: false, error: error.message };
    }
};

// Teste melhorado
window.testarProdutoNoCRM = async function(codigoProduto) {
    try {
        const crm = new CRMIntegration();
        
        console.log('🧪 TESTANDO PRODUTO:', codigoProduto);
        const idResult = await crm.buscarIdProduto(codigoProduto);
        
        if (idResult.success) {
            console.log('✅ ID encontrado:', idResult.idProduto);
            
            const cartResult = await crm.createShoppingCart();
            if (!cartResult.success) {
                alert('❌ Erro ao criar carrinho: ' + cartResult.error);
                return;
            }

            const addResult = await crm.addItemToCart(cartResult.shopCartID, {
                idProduto: idResult.idProduto,
                idDetalhe: "0",
                quantidade: "1"
            });

            if (addResult.success) {
                alert(`✅ Produto testado com sucesso!\nCódigo: ${codigoProduto}\nID: ${idResult.idProduto}`);
            } else {
                alert('❌ Erro ao adicionar produto: ' + addResult.error);
            }
        } else {
            alert('❌ Produto não encontrado: ' + idResult.error);
        }
    } catch (error) {
        alert('❌ Erro no teste: ' + error.message);
    }
};