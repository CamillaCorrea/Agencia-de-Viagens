const reservasKey = 'destinoCertoReservas';

function setTheme(mode) {
    const body = document.body;
    if (mode === 'dark') {
        body.classList.add('dark-mode');
    } else {
        body.classList.remove('dark-mode');
    }
    const toggleButton = document.getElementById('modoEscuro');
    if (toggleButton) {
        toggleButton.textContent = mode === 'dark' ? 'Modo Claro' : 'Modo Escuro';
    }
    localStorage.setItem('destinoCertoTheme', mode);
}

function loadTheme() {
    const savedTheme = localStorage.getItem('destinoCertoTheme');
    setTheme(savedTheme === 'dark' ? 'dark' : 'light');
}

function carregarReservas() {
    return JSON.parse(localStorage.getItem(reservasKey) || '[]');
}

function salvarReservas(reservas) {
    localStorage.setItem(reservasKey, JSON.stringify(reservas));
}

function criarCamposReserva() {
    document.querySelectorAll('.card-body').forEach(body => {
        if (!body.querySelector('.btn-reservar') || body.querySelector('.reserva-form')) {
            return;
        }

        const wrapper = document.createElement('div');
        wrapper.className = 'reserva-form mb-3';
        wrapper.innerHTML = `
            <div class="row g-2">
                <div class="col-6">
                    <label class="form-label small mb-1">Check-in</label>
                    <input type="date" class="form-control form-control-sm data-ida">
                </div>
                <div class="col-6">
                    <label class="form-label small mb-1">Check-out</label>
                    <input type="date" class="form-control form-control-sm data-volta">
                </div>
                <div class="col-12">
                    <label class="form-label small mb-1">Observações</label>
                    <textarea class="form-control form-control-sm observacoes" rows="2" placeholder="Ex: quarto silencioso, cama de casal"></textarea>
                </div>
            </div>
        `;

        const button = body.querySelector('.btn-reservar');
        if (button) {
            body.insertBefore(wrapper, button);
        }
    });
}

function renderizarReservas() {
    const lista = document.getElementById('reservasLista');
    const modalLista = document.getElementById('reservasModalLista');
    const btnLimpar = document.getElementById('btnLimparReservas');
    if (!lista) {
        return;
    }

    const reservas = carregarReservas();
    lista.innerHTML = '';
    if (modalLista) {
        modalLista.innerHTML = '';
    }

    if (reservas.length === 0) {
        lista.innerHTML = '<div class="list-group-item bg-light text-muted">Nenhuma reserva feita ainda.</div>';
        if (modalLista) {
            modalLista.innerHTML = '<div class="text-center text-muted py-4">Nenhuma reserva feita ainda.</div>';
        }
        btnLimpar?.classList.add('d-none');
        return;
    }

    reservas.forEach((reserva, index) => {
        const item = document.createElement('div');
        item.className = 'list-group-item list-group-item-action d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3';
        item.innerHTML = `
            <div>
                <strong>${reserva.title}</strong>
                <div class="small text-muted">${reserva.details}</div>
            </div>
            <div class="text-end">
                <div class="fw-semibold mb-2 mb-md-0">${reserva.price}</div>
                <button type="button" class="btn btn-sm btn-outline-secondary btn-remover-reserva" data-index="${index}">Remover</button>
            </div>
        `;
        lista.appendChild(item);

        if (modalLista) {
            const modalItem = document.createElement('div');
            modalItem.className = 'list-group-item mb-2';
            modalItem.innerHTML = `
                <div class="d-flex justify-content-between align-items-start gap-3">
                    <div>
                        <strong>${reserva.title}</strong>
                        <div class="small text-muted">${reserva.details}</div>
                    </div>
                    <div class="text-end">
                        <div class="fw-semibold">${reserva.price}</div>
                    </div>
                </div>
            `;
            modalLista.appendChild(modalItem);
        }
    });

    btnLimpar?.classList.remove('d-none');
    lista.querySelectorAll('.btn-remover-reserva').forEach(button => {
        button.addEventListener('click', function () {
            const index = Number(this.dataset.index);
            const reservas = carregarReservas();
            reservas.splice(index, 1);
            salvarReservas(reservas);
            renderizarReservas();
        });
    });
}

function adicionarReserva(title, details, price) {
    const reservas = carregarReservas();
    reservas.push({ title, details, price, createdAt: new Date().toISOString() });
    salvarReservas(reservas);
    renderizarReservas();
}

document.addEventListener('DOMContentLoaded', function () {
    loadTheme();

    const btnMostrar = document.getElementById('btnMostrar');
    const conteudoDestinos = document.getElementById('conteudoDestinos');
    const modoEscuro = document.getElementById('modoEscuro');
    const btnLimparReservas = document.getElementById('btnLimparReservas');

    if (btnMostrar && conteudoDestinos) {
        btnMostrar.addEventListener('click', function () {
            const isHidden = conteudoDestinos.classList.toggle('d-none');
            btnMostrar.setAttribute('aria-expanded', String(!isHidden));
        });
    }

    if (modoEscuro) {
        modoEscuro.addEventListener('click', function () {
            setTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
        });
    }

    criarCamposReserva();

    if (btnLimparReservas) {
        btnLimparReservas.addEventListener('click', function () {
            if (confirm('Remover todas as reservas?')) {
                salvarReservas([]);
                renderizarReservas();
            }
        });
    }

    const btnVerReservas = document.getElementById('btnVerReservas');
    if (btnVerReservas) {
        btnVerReservas.addEventListener('click', renderizarReservas);
    }

    const formulario = document.getElementById('formContato');
    const contatoMensagem = document.getElementById('contatoMensagem');
    if (formulario) {
        formulario.addEventListener('submit', function (event) {
            event.preventDefault();
            if (contatoMensagem) {
                contatoMensagem.textContent = 'Mensagem enviada com sucesso! Em breve entraremos em contato.';
                contatoMensagem.classList.remove('d-none', 'alert-danger');
                contatoMensagem.classList.add('alert-success');
                contatoMensagem.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                    contatoMensagem.classList.add('d-none');
                }, 6000);
            }
            formulario.reset();
        });
    }

    document.querySelectorAll('.btn-reservar').forEach(function (botao) {
        botao.addEventListener('click', function () {
            const cardBody = botao.closest('.card-body');
            const title = cardBody?.querySelector('h2')?.textContent.trim() || 'Pacote reservado';
            const descricao = cardBody?.querySelector('p')?.textContent.trim() || '';
            const dataIda = cardBody?.querySelector('.data-ida')?.value || '';
            const dataVolta = cardBody?.querySelector('.data-volta')?.value || '';
            const observacoes = cardBody?.querySelector('.observacoes')?.value.trim() || '';
            const details = [
                descricao,
                dataIda ? `Ida: ${dataIda}` : '',
                dataVolta ? `Volta: ${dataVolta}` : '',
                observacoes ? `Obs: ${observacoes}` : ''
            ].filter(Boolean).join(' • ');
            const price = cardBody?.querySelector('.preco')?.textContent.trim() || '';
            adicionarReserva(title, details, price);
            alert('Reserva adicionada à sua lista.');
        });
    });

    renderizarReservas();
});