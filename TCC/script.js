// ===================== VARIÁVEIS DE CADASTRO =====================
let cpfcad = "";
let senhacad = "";
let nomecad = "";

// ===================== FUNÇÃO DE CADASTRO DE COLABORADOR =====================
function cadastrar() {
    const nome = document.getElementById("nomecadastro").value.trim();
    const email = document.getElementById("emailcadastro").value.trim();
    const senha = document.getElementById("senhacadastro").value.trim();
    const cpf = document.getElementById("cpfcad").value.trim();

    if (!nome || !email || !senha || !cpf) {
        alert("Por favor, preencha todos os campos.");
        return;
    }

    if (cpf.length !== 11) {
        alert("CPF inválido ou incompleto.");
        return;
    }

    cpfcad = cpf;
    senhacad = senha;
    nomecad = nome;

    // Pega colaboradores cadastrados no localStorage
    const colaboradores = JSON.parse(localStorage.getItem("colaboradores")) || [];

    // Verifica se CPF já existe
    if (colaboradores.some(c => c.cpf === cpf)) {
        alert("CPF já cadastrado!");
        return;
    }

    // Adiciona novo colaborador
    colaboradores.push({ nome, cpf, senha });
    localStorage.setItem("colaboradores", JSON.stringify(colaboradores));

    alert("Cadastro realizado com sucesso!");
    mostrarlogin(); // sua função de mostrar login
}

// ===================== FUNÇÃO DE LOGIN =====================
function login() {
    const cpf = document.getElementById("cpflogin").value.trim();
    const senha = document.getElementById("senhalogin").value.trim();

    // Admins fixos
    const admins = [
        { cpf: "12345678910", senha: "adm123", cargo: "ADM" }
    ];

    // Primeiro, verifica se é admin
    const admin = admins.find(a => a.cpf === cpf && a.senha === senha);
    if (admin) {
        localStorage.setItem("nome_usuario", "Administrador");
        localStorage.setItem("cpf_usuario", admin.cpf);
        localStorage.setItem("cargo_usuario", "ADM");
        window.location.href = "adm.html";
        return;
    }

    // Verifica nos colaboradores cadastrados
    const colaboradores = JSON.parse(localStorage.getItem("colaboradores")) || [];
    const colaborador = colaboradores.find(c => c.cpf === cpf && c.senha === senha);

    if (!colaborador) {
        alert("CPF ou senha incorretos!");
        return;
    }

    localStorage.setItem("nome_usuario", colaborador.nome);
    localStorage.setItem("cpf_usuario", colaborador.cpf);
    localStorage.setItem("cargo_usuario", "colaborador");
    window.location.href = "home.html";

}

// ===================== PARALLAX LEVE =====================
window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    const text = document.querySelector('.textcontainer');
    if (text) text.style.transform = `translate(-50%, calc(-50% + ${scrollY * 0.2}px))`;
});

// ===================== SIDEBAR INTERATIVA =====================
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("mySidebar");
    const openBtn = document.getElementById("openBtn");
    const closeBtn = document.getElementById("closeBtn");
    const navLinks = sidebar.querySelectorAll("a");

    openBtn.addEventListener("click", () => {
        sidebar.classList.add("open");
        sidebar.setAttribute("aria-hidden", "false");
        openBtn.hidden = true;
    });

    closeBtn.addEventListener("click", () => {
        sidebar.classList.remove("open");
        sidebar.setAttribute("aria-hidden", "true");
        openBtn.hidden = false;
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");
            sidebar.setAttribute("aria-hidden", "true");
            openBtn.hidden = false;
        });
    });
});

// ===================== VOZ DE LEITURA =====================
let vozSelecionada = null;
speechSynthesis.onvoiceschanged = () => {
    const voices = speechSynthesis.getVoices();
    vozSelecionada = voices.find(v => v.lang === 'pt-BR') || voices[0];
};

function lerTexto(ids) {
    let elementos = [];
    if (typeof ids === 'string') elementos = Array.from(document.querySelectorAll(ids));
    else if (Array.isArray(ids)) elementos = ids.map(id => document.getElementById(id)).filter(el => el);

    let textoCompleto = '';
    elementos.forEach(el => {
        if (el.tagName === 'UL') Array.from(el.querySelectorAll('li')).forEach(li => textoCompleto += li.textContent + '. ');
        else textoCompleto += el.textContent + ' ';
    });
    if (textoCompleto.trim() === '') return;

    const fala = new SpeechSynthesisUtterance(textoCompleto);
    fala.voice = vozSelecionada;
    fala.rate = 1;
    fala.pitch = 1;
    speechSynthesis.cancel();
    speechSynthesis.speak(fala);
}

// ===================== QUIZ E RESULTADOS =====================
const respostasPorModulo = {
    1: ['b', 'b', 'b', 'b', 'b'],
    2: ['b', 'b', 'a', 'a', 'b'],
    3: ['b', 'b', 'a', 'a', 'b']
};

function verificarQuiz(moduloId) {
    const form = document.getElementById(`quiz${moduloId}`);
    const resultado = document.getElementById(`resultado${moduloId}`);
    if (!form || !resultado) return;

    let acertos = 0;
    const respostasCorretas = respostasPorModulo[moduloId];

    for (let i = 1; i <= 5; i++) {
        const resposta = form[`q${i}`]?.value;
        if (resposta === respostasCorretas[i - 1]) acertos++;
    }

    const pontuacao = Math.round((acertos / 5) * 100);

    if (acertos === 5) {
        resultado.textContent = "✅ Excelente! Você acertou todas e concluiu este módulo.";
        resultado.style.color = "green";
        marcarModuloComoConcluido(moduloId);
    } else {
        resultado.textContent = `⚠ Você acertou ${acertos}/5. Pontuação: ${pontuacao}%. Tente novamente.`;
        resultado.style.color = "red";
    }

    // Salva resultado com nome e CPF corretos
    const nome = localStorage.getItem("nome_usuario") || nomecad;
    const cpf = localStorage.getItem("cpf_usuario") || cpfcad;

    salvarResultado(nome, cpf, `Módulo ${moduloId}`, pontuacao);
}

// ===================== MARCAR MÓDULO =====================
function marcarModuloComoConcluido(moduloId) {
    localStorage.setItem(`modulo${moduloId}_concluido`, "true");
    atualizarStatusModulos();
}

// ===================== BOTÕES HOME =====================
function atualizarStatusModulos() {
    for (let i = 1; i <= 3; i++) {
        const botao = document.getElementById(`btn-modulo${i}`);
        const concluido = localStorage.getItem(`modulo${i}_concluido`) === "true";

        if (concluido && botao) {
            botao.classList.remove("btn-primary");
            botao.classList.add("btn-success");
            botao.textContent = "✔ Concluído";
            botao.removeAttribute("href");
            botao.style.pointerEvents = "none";
        } else if (botao) {
            botao.classList.remove("btn-success");
            botao.classList.add("btn-primary");
            botao.textContent = `Acessar Módulo ${i}`;
        }
    }
}

// ===================== SALVAR RESULTADOS =====================
function salvarResultado(nome, cpf, modulo, pontuacao) {
    const resultados = JSON.parse(localStorage.getItem("resultadosQuestionario")) || [];
    resultados.push({
        nome,
        cpf,
        modulo,
        pontuacao,
        data: new Date().toLocaleDateString("pt-BR")
    });
    localStorage.setItem("resultadosQuestionario", JSON.stringify(resultados));
}

// ===================== CARREGAR RESULTADOS ADMIN =====================
function carregarResultadosAdmin() {
    const tabela = document.querySelector("#tabelaResultados tbody");
    if (!tabela) return;

    const resultados = JSON.parse(localStorage.getItem("resultadosQuestionario")) || [];
    tabela.innerHTML = "";

    if (resultados.length === 0) {
        tabela.innerHTML = `<tr><td colspan="6">Nenhum resultado encontrado.</td></tr>`;
        return;
    }

    resultados.forEach(r => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td>${r.nome}</td>
            <td>${r.cpf}</td>
            <td>${r.modulo}</td>
            <td>${r.pontuacao}%</td>
            <td>${r.data}</td>
    
        `;
        tabela.appendChild(tr);
    });
}

// ===================== POPULAR SELECT DE COLABORADORES =====================
function popularColaboradores() {
    const select = document.getElementById("colaboradorSelect");
    if (!select) return;

    const resultados = JSON.parse(localStorage.getItem("resultadosQuestionario")) || [];
    select.innerHTML = '<option value="">-- Selecione --</option>';

    resultados.forEach(r => {
        const option = document.createElement("option");
        option.value = JSON.stringify(r); // guardamos objeto completo
        option.textContent = `${r.nome} - CPF: ${r.cpf} - ${r.modulo} (${r.pontuacao}%)`;
        select.appendChild(option);
    });
}

// ===================== BOTÃO GERAR CERTIFICADO =====================
document.getElementById("btnGerarCert")?.addEventListener("click", () => {
    const select = document.getElementById("colaboradorSelect");
    const valor = select.value;
    if (!valor) {
        alert("Selecione um colaborador para gerar o certificado.");
        return;
    }
    const dados = JSON.parse(valor);
    gerarCertificado(dados.nome, dados.modulo, dados.pontuacao, dados.cpf);
});

// ===================== GERAR CERTIFICADO =====================
function gerarCertificado(nome, modulo, pontuacao, cpf) {
    const certificado = `
Certificamos que ${nome} (CPF: ${cpf}) concluiu com sucesso o ${modulo}, 
alcançando ${pontuacao}% de aproveitamento.

Emitido em ${new Date().toLocaleDateString("pt-BR")}.
    `;
    const blob = new Blob([certificado], { type: "text/plain;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Certificado_${nome.replace(/\s+/g, "_")}.txt`;
    link.click();
}

// ===================== INICIALIZAÇÃO =====================
document.addEventListener("DOMContentLoaded", () => {
    atualizarStatusModulos();
    carregarResultadosAdmin();
    popularColaboradores();
});



// Sidebar interativa
document.addEventListener("DOMContentLoaded", () => {
    const sidebar = document.getElementById("mySidebar");
    const openBtn = document.getElementById("openBtn");
    const closeBtn = document.getElementById("closeBtn");
    const navLinks = sidebar.querySelectorAll("a");

    openBtn.addEventListener("click", () => {
        sidebar.classList.add("open");
        sidebar.setAttribute("aria-hidden", "false");
        openBtn.hidden = true;
    });

    closeBtn.addEventListener("click", () => {
        sidebar.classList.remove("open");
        sidebar.setAttribute("aria-hidden", "true");
        openBtn.hidden = false;
    });

    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            sidebar.classList.remove("open");
            sidebar.setAttribute("aria-hidden", "true");
            openBtn.hidden = false;
        });
    });
});


AOS.init();








