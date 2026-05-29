// O sistema vai abrir uma caixinha perguntando o nome do usuário
let meuUsuario = prompt("Bem-vindo ao WillWeb Chat! Qual é o seu nome?");

// Se a pessoa clicar em cancelar ou deixar vazio, define como Anônimo
if (!meuUsuario || meuUsuario.trim() === "") {
    meuUsuario = "Anônimo";
}

// IMPORTANTE: Substitua a string abaixo pela URL gerada no Deploy do seu Apps Script
const URL_API = "https://script.google.com/macros/s/AKfycbx7qif3ry2Vd9oUCxtSFZhGiHDZ0g19O0kcemfGEv2Ycx88MOx8Wr-6A1v-KWN3puWrEg/exec"; 

window.onload = function() {
    carregarMensagens();
    // Mantém o Polling atualizando a tela a cada 5 segundos
    setInterval(carregarMensagens, 5000); 
};

function handleKeyPress(event) {
    if (event.key === 'Enter') {
        enviarMensagem();
    }
}

function enviarMensagem() {
    const input = document.getElementById('messageInput');
    const texto = input.value.trim();
    
    if (texto === "" || URL_API === "SUA_URL_DA_IMPLANTACAO_AQUI") return;

    input.value = ""; 
    document.getElementById('loader').style.display = 'block';

    // Enviamos como texto puro no corpo da requisição para evitar bloqueios de CORS (Preflight OPTIONS)
    fetch(URL_API, {
        method: 'POST',
        body: JSON.stringify({ remetente: meuUsuario, texto: texto })
    })
    .then(response => response.json())
    .then(dados => {
        atualizarInterface(dados);
    })
    .catch(erro => {
        console.error("Erro ao enviar:", erro);
        document.getElementById('loader').style.display = 'none';
    });
}

function carregarMensagens() {
    if (URL_API === "SUA_URL_DA_IMPLANTACAO_AQUI") return;

    fetch(`${URL_API}?action=buscar`)
    .then(response => response.json())
    .then(dados => {
        atualizarInterface(dados);
    })
    .catch(erro => {
        console.error("Erro ao buscar mensagens:", erro);
    });
}

function atualizarInterface(mensagens) {
    document.getElementById('loader').style.display = 'none';
    const chatContainer = document.getElementById('chatMessages');
    
    if (!Array.isArray(mensagens)) return;
    
    chatContainer.innerHTML = ""; 

    mensagens.forEach(function(msg) {
        const div = document.createElement('div');
        
        var hora = msg.data ? msg.data.split(' ')[1] : '';
        if (!hora) hora = '';
        
        if (msg.remetente === meuUsuario) {
            div.className = 'message sent';
            div.innerHTML = msg.texto + '<span class="meta">' + hora + '</span>';
        } else {
            div.className = 'message received';
            div.innerHTML = '<span class="sender-name">' + msg.remetente + '</span>' + 
                            msg.texto + 
                            '<span class="meta">' + hora + '</span>';
        }
        chatContainer.appendChild(div);
    });

    chatContainer.scrollTop = chatContainer.scrollHeight;
}