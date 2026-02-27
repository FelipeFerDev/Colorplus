// products.js - Controle de disponibilidade (esconde a tag <a>, não a .box)
document.addEventListener('DOMContentLoaded', async function() {
    await controlarDisponibilidadeProdutos();
});

async function controlarDisponibilidadeProdutos() {
    try {
        const URL_GITHUB = 'https://raw.githubusercontent.com/FelipeFerDev/Colorplus/refs/heads/main/Search/all-products/products.json' + Date.now();
        
        console.log('🔄 Carregando estoque do GitHub...');
        
        const resposta = await fetch(URL_GITHUB);
        
        if (!resposta.ok) {
            throw new Error('Erro ao carregar estoque: ' + resposta.status);
        }
        
        const dados = await resposta.json();
        const estoque = dados.estoque || {};
        
        console.log('✅ Estoque carregado!', Object.keys(estoque).length, 'produtos');
        
        // Estatísticas
        let totalProdutos = 0;
        let produtosDisponiveis = 0;
        let produtosEscondidos = 0;
        let produtosNaoEncontrados = [];
        
        // Para CADA produto na página
        document.querySelectorAll('.box').forEach(box => {
            totalProdutos++;
            
            // PEGA O CÓDIGO DA CLASSE .cod
            const codElement = box.querySelector('.cod');
            
            if (!codElement) {
                console.warn('⚠️ Elemento .cod não encontrado', box);
                return;
            }
            
            const codigo = codElement.textContent.trim(); // Ex: "AG-0058"
            
            // ENCONTRA A TAG <a> QUE ENVOLVE A .box
            const linkProduto = box.closest('a');
            
            if (!linkProduto) {
                console.warn('⚠️ Tag <a> não encontrada para o produto', codigo);
                return;
            }
            
            // Verifica disponibilidade
            const disponivel = estoque[codigo] === true;
            
            if (disponivel) {
                // ✅ Produto disponível: mostra a <a>
                linkProduto.style.display = '';
                produtosDisponiveis++;
            } else {
                // ❌ Produto esgotado: esconde a <a> (não a .box)
                linkProduto.style.display = 'none';
                produtosEscondidos++;
                
                if (estoque[codigo] === undefined) {
                    produtosNaoEncontrados.push(codigo);
                }
            }
        });
        
        console.log('='.repeat(50));
        console.log('📊 ESTATÍSTICAS:');
        console.log(`   Total de produtos: ${totalProdutos}`);
        console.log(`   ✅ Disponível: ${produtosDisponiveis}`);
        console.log(`   ❌ Esgotado: ${produtosEscondidos}`);
        
        if (produtosNaoEncontrados.length > 0) {
            console.log(`\n⚠️ Produtos não encontrados no estoque (serão escondidos):`);
            console.log('   ' + produtosNaoEncontrados.slice(0, 15).join(', '));
        }
        
        // Verifica se a página ficou vazia
        if (totalProdutos > 0 && produtosDisponiveis === 0) {
            mostrarMensagemCategoriaVazia();
        }
        
    } catch (erro) {
        console.error('❌ Erro:', erro);
        
        // Fallback: mostra todos os produtos
        document.querySelectorAll('.box').forEach(box => {
            const link = box.closest('a');
            if (link) link.style.display = '';
        });
        
        mostrarAvisoErro();
    }
}