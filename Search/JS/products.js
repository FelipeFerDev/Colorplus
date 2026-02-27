// resultado.js - Controle de disponibilidade na página de busca
document.addEventListener('DOMContentLoaded', async function() {
    // Aguarda a busca carregar os produtos primeiro
    await agendarControle();
});

async function agendarControle() {
    // Tenta aplicar o controle após a busca carregar
    setTimeout(async () => {
        await controlarBusca();
    }, 500); // Pequeno atraso para garantir que a busca carregou
    
    // Também observa mudanças no DOM (caso a busca seja assíncrona)
    const observer = new MutationObserver(async (mutations) => {
        for (const mutation of mutations) {
            if (mutation.addedNodes.length > 0) {
                await controlarBusca();
                break;
            }
        }
    });
    
    observer.observe(document.body, {
        childList: true,
        subtree: true
    });
}

async function controlarBusca() {
    try {
        // URL do estoque no GitHub
        const URL_GITHUB = 'https://raw.githubusercontent.com/FelipeFerDev/Colorplus/refs/heads/main/Search/all-products/products.json' + Date.now();
        
        console.log('🔄 [Busca] Carregando estoque...');
        
        const resposta = await fetch(URL_GITHUB);
        
        if (!resposta.ok) {
            throw new Error('Erro ao carregar estoque: ' + resposta.status);
        }
        
        const dados = await resposta.json();
        const estoque = dados.estoque || {};
        
        console.log('✅ [Busca] Estoque carregado:', Object.keys(estoque).length, 'produtos');
        
        // Encontra todos os produtos na página de busca
        // (assumindo que usam a mesma estrutura .box)
        const produtos = document.querySelectorAll('.box');
        
        if (produtos.length === 0) {
            console.log('ℹ️ [Busca] Nenhum produto encontrado na página');
            return;
        }
        
        console.log(`🔍 [Busca] Encontrados ${produtos.length} produtos na busca`);
        
        let produtosRemovidos = 0;
        let produtosMantidos = 0;
        
        produtos.forEach(box => {
            // Pega o código do produto
            const codElement = box.querySelector('.cod');
            if (!codElement) return;
            
            const codigo = codElement.textContent.trim();
            
            // Verifica disponibilidade
            const disponivel = estoque[codigo] === true;
            
            if (!disponivel) {
                // Produto esgotado: remove da busca
                // Encontra o container do produto (pode ser <a> ou a própria .box)
                const container = box.closest('a') || box;
                container.remove();
                produtosRemovidos++;
                console.log(`❌ [Busca] Removido: ${codigo}`);
            } else {
                produtosMantidos++;
            }
        });
        
        console.log('='.repeat(50));
        console.log('📊 [Busca] RESULTADO:');
        console.log(`   Total inicial: ${produtos.length}`);
        console.log(`   ✅ Mantidos: ${produtosMantidos}`);
        console.log(`   ❌ Removidos: ${produtosRemovidos}`);
        
        // Verifica se a busca ficou vazia
        if (produtosMantidos === 0 && produtos.length > 0) {
            mostrarMensagemBuscaVazia();
        }
        
    } catch (erro) {
        console.error('❌ [Busca] Erro:', erro);
        // Fallback: mantém todos os produtos
    }
}

// Hook no sistema de busca existente (se houver)
// Se a busca tiver uma função que carrega resultados, podemos interceptar
if (window.buscarProdutos) {
    const originalBuscar = window.buscarProdutos;
    window.buscarProdutos = async function(...args) {
        const resultados = await originalBuscar.apply(this, args);
        setTimeout(() => controlarBusca(), 100);
        return resultados;
    };
}