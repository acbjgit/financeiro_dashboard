/**
 * ==========================================================================
 * AURAFINANCE APPLICATION CONTROLLER (Core Logic & State Management)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // 1. DADOS INICIAIS & CATEGORIAS PADRÃO (Com Cores HSL Harmoniosas)
    const DEFAULT_CATEGORIES = [
        { id: 'cat-salario', name: 'Salário', color: 'hsl(145, 65%, 42%)', icon: 'briefcase', type: 'income' },
        { id: 'cat-investimentos', name: 'Investimentos', color: 'hsl(190, 90%, 45%)', icon: 'trending-up', type: 'income' },
        { id: 'cat-alimentacao', name: 'Alimentação', color: 'hsl(350, 80%, 58%)', icon: 'utensils', type: 'expense' },
        { id: 'cat-moradia', name: 'Moradia', color: 'hsl(215, 90%, 50%)', icon: 'home', type: 'expense' },
        { id: 'cat-transporte', name: 'Transporte', color: 'hsl(40, 95%, 48%)', icon: 'car', type: 'expense' },
        { id: 'cat-lazer', name: 'Lazer & Cultura', color: 'hsl(270, 75%, 60%)', icon: 'smile', type: 'expense' },
        { id: 'cat-servicos', name: 'Contas & Serviços', color: 'hsl(170, 80%, 40%)', icon: 'zap', type: 'expense' },
        { id: 'cat-outros', name: 'Outros', color: 'hsl(220, 10%, 55%)', icon: 'tag', type: 'expense' }
    ];

    // 2. ESTADO GLOBAL DA APLICAÇÃO
    let state = {
        transactions: [],
        categories: [...DEFAULT_CATEGORIES],
        budgetLimit: 0,
        theme: 'dark' // 'dark' | 'light'
    };

    // 3. SELETORES DOM
    const DOM = {
        body: document.body,
        themeToggle: document.getElementById('themeToggle'),
        
        // Elementos de Resumo
        totalBalance: document.getElementById('totalBalance'),
        totalIncome: document.getElementById('totalIncome'),
        totalExpense: document.getElementById('totalExpense'),
        incomeCount: document.getElementById('incomeCount'),
        expenseCount: document.getElementById('expenseCount'),
        
        // Meta de Gastos / Orçamento
        budgetLimitText: document.getElementById('budgetLimitText'),
        budgetProgressBar: document.getElementById('budgetProgressBar'),
        budgetPercentText: document.getElementById('budgetPercentText'),
        budgetRemainingText: document.getElementById('budgetRemainingText'),
        btnEditBudget: document.getElementById('btnEditBudget'),
        
        // Filtros e Histórico
        filterSearch: document.getElementById('filterSearch'),
        filterType: document.getElementById('filterType'),
        filterCategory: document.getElementById('filterCategory'),
        filterSort: document.getElementById('filterSort'),
        btnClearFilters: document.getElementById('btnClearFilters'),
        transactionsList: document.getElementById('transactionsList'),
        emptyState: document.getElementById('emptyState'),
        transactionsTable: document.getElementById('transactionsTable'),
        btnFilterToggle: document.getElementById('btnFilterToggle'),
        filtersContainer: document.getElementById('filtersContainer'),

        // Modais e Formulários
        transactionModal: document.getElementById('transactionModal'),
        transactionForm: document.getElementById('transactionForm'),
        transactionId: document.getElementById('transactionId'),
        transactionModalTitle: document.getElementById('transactionModalTitle'),
        transDescription: document.getElementById('transDescription'),
        transAmount: document.getElementById('transAmount'),
        transDate: document.getElementById('transDate'),
        transCategory: document.getElementById('transCategory'),
        transNotes: document.getElementById('transNotes'),
        newCategoryGroup: document.getElementById('newCategoryGroup'),
        newCategoryName: document.getElementById('newCategoryName'),
        newCategoryColor: document.getElementById('newCategoryColor'),
        
        // Botões de Modal / Menu
        btnNewTransaction: document.getElementById('btnNewTransaction'),
        btnEmptyStateAdd: document.getElementById('btnEmptyStateAdd'),
        btnCloseTransactionModal: document.getElementById('btnCloseTransactionModal'),
        btnCancelTransaction: document.getElementById('btnCancelTransaction'),
        btnAddNewCategoryToggle: document.getElementById('btnAddNewCategoryToggle'),
        btnSaveNewCategory: document.getElementById('btnSaveNewCategory'),
        
        budgetModal: document.getElementById('budgetModal'),
        budgetForm: document.getElementById('budgetForm'),
        budgetLimitInput: document.getElementById('budgetLimitInput'),
        btnCloseBudgetModal: document.getElementById('btnCloseBudgetModal'),
        btnCancelBudget: document.getElementById('btnCancelBudget'),
        
        // Utilitários de Importação/Exportação
        btnExportData: document.getElementById('btnExportData'),
        btnImportData: document.getElementById('btnImportData'),
        fileImportInput: document.getElementById('fileImportInput'),
        
        // Toast
        toastNotification: document.getElementById('toastNotification'),
        toastMessage: document.getElementById('toastMessage'),
        toastIcon: document.getElementById('toastIcon'),
        
        // Sidebar responsiva
        btnMenuToggle: document.getElementById('btnMenuToggle'),
        btnCloseSidebar: document.getElementById('btnCloseSidebar'),
        appSidebar: document.getElementById('appSidebar'),
        welcomeMessage: document.getElementById('welcomeMessage'),
        chartYearSelect: document.getElementById('chartYearSelect')
    };

    // 4. SISTEMA DE LEITURA & ESCRITA LOCALSTORAGE (Persistência)
    const StorageService = {
        saveState: () => {
            localStorage.setItem('aurafinance_state', JSON.stringify(state));
        },
        loadState: () => {
            const data = localStorage.getItem('aurafinance_state');
            if (data) {
                try {
                    const parsed = JSON.parse(data);
                    // Garantir compatibilidade e categorias padrão em caso de arquivos de salvamento antigos
                    state.transactions = parsed.transactions || [];
                    state.categories = parsed.categories || [...DEFAULT_CATEGORIES];
                    state.budgetLimit = parsed.budgetLimit || 0;
                    state.theme = parsed.theme || 'dark';
                } catch (e) {
                    console.error("Falha ao analisar os dados salvos locais.", e);
                    showToast("Erro ao carregar os dados salvos. Iniciando com dados limpos.", "error");
                }
            } else {
                // Primeira execução: Popular com algumas transações fictícias para wower visual imediato
                populateDemoData();
            }
        }
    };

    // Dados de Demonstração para encantar o usuário na primeira visita
    const populateDemoData = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        
        state.budgetLimit = 4000;
        state.theme = 'dark';
        
        state.transactions = [
            {
                id: 'demo-1',
                description: 'Salário Mensal',
                amount: 6500.00,
                type: 'income',
                categoryId: 'cat-salario',
                date: `${year}-${month}-05`,
                notes: 'Transferência da empresa Aura'
            },
            {
                id: 'demo-2',
                description: 'Aluguel do Apartamento',
                amount: 1800.00,
                type: 'expense',
                categoryId: 'cat-moradia',
                date: `${year}-${month}-10`,
                notes: 'Incluso condomínio'
            },
            {
                id: 'demo-3',
                description: 'Supermercado Mensal',
                amount: 720.50,
                type: 'expense',
                categoryId: 'cat-alimentacao',
                date: `${year}-${month}-12`,
                notes: 'Feira no atacado'
            },
            {
                id: 'demo-4',
                description: 'Gasolina Viagem',
                amount: 180.00,
                type: 'expense',
                categoryId: 'cat-transporte',
                date: `${year}-${month}-15`,
                notes: 'Combustível para o final de semana'
            },
            {
                id: 'demo-5',
                description: 'Netflix & Spotify',
                amount: 94.90,
                type: 'expense',
                categoryId: 'cat-servicos',
                date: `${year}-${month}-18`,
                notes: 'Assinaturas mensais recorrentes'
            },
            {
                id: 'demo-6',
                description: 'Rendimento Dividendos',
                amount: 450.00,
                type: 'income',
                categoryId: 'cat-investimentos',
                date: `${year}-${month}-20`,
                notes: 'Fundos Imobiliários'
            },
            {
                id: 'demo-7',
                description: 'Cinema e Jantar',
                amount: 240.00,
                type: 'expense',
                categoryId: 'cat-lazer',
                date: `${year}-${month}-25`,
                notes: 'Comemoração'
            }
        ];
        StorageService.saveState();
    };

    // 5. ATUALIZADORES DE MÁSCARAS & FORMATADORES
    const formatCurrencyBRL = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    const formatDateBR = (dateString) => {
        const [year, month, day] = dateString.split('-');
        return `${day}/${month}/${year}`;
    };

    const updateWelcomeMessage = () => {
        const hour = new Date().getHours();
        let greeting = 'Bom dia!';
        if (hour >= 12 && hour < 18) {
            greeting = 'Boa tarde!';
        } else if (hour >= 18 || hour < 5) {
            greeting = 'Boa noite!';
        }
        DOM.welcomeMessage.textContent = `${greeting} Que bom ver você.`;
    };

    // 6. RENDERIZADORES DE ELEMENTOS DADOS
    
    // Preenche as opções de categorias nos dropdowns (formulário e filtro)
    const renderCategoryDropdowns = () => {
        // Categoria no Formulário
        DOM.transCategory.innerHTML = '<option value="" disabled selected>Selecione uma categoria...</option>';
        state.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            DOM.transCategory.appendChild(option);
        });

        // Categoria nos Filtros
        DOM.filterCategory.innerHTML = '<option value="all">Todas as categorias</option>';
        state.categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = cat.name;
            DOM.filterCategory.appendChild(option);
        });
    };

    // Calcula os valores globais e atualiza os cards de sumário
    const updateStatsCards = () => {
        let totalIncome = 0;
        let totalExpense = 0;
        let incomeCount = 0;
        let expenseCount = 0;

        state.transactions.forEach(t => {
            if (t.type === 'income') {
                totalIncome += t.amount;
                incomeCount++;
            } else {
                totalExpense += t.amount;
                expenseCount++;
            }
        });

        const totalBalance = totalIncome - totalExpense;

        DOM.totalBalance.textContent = formatCurrencyBRL(totalBalance);
        DOM.totalIncome.textContent = formatCurrencyBRL(totalIncome);
        DOM.totalExpense.textContent = formatCurrencyBRL(totalExpense);
        DOM.incomeCount.textContent = incomeCount;
        DOM.expenseCount.textContent = expenseCount;

        // Modificar cor visual do Saldo se for negativo
        if (totalBalance < 0) {
            DOM.totalBalance.classList.add('text-danger');
        } else {
            DOM.totalBalance.classList.remove('text-danger');
        }

        // Atualizar Card de Orçamento/Meta de Gastos
        updateBudgetUI(totalExpense);
    };

    // Atualiza a barra de progresso do orçamento
    const updateBudgetUI = (totalExpense) => {
        const limit = state.budgetLimit;
        DOM.budgetLimitText.textContent = formatCurrencyBRL(limit);

        if (limit <= 0) {
            DOM.budgetProgressBar.style.width = '0%';
            DOM.budgetPercentText.textContent = 'Sem meta definida';
            DOM.budgetRemainingText.textContent = 'Disponível: R$ 0,00';
            DOM.budgetProgressBar.classList.remove('danger');
            return;
        }

        const percent = Math.min((totalExpense / limit) * 100, 100);
        DOM.budgetProgressBar.style.width = `${percent}%`;
        DOM.budgetPercentText.textContent = `${percent.toFixed(0)}% usado`;

        const remaining = limit - totalExpense;
        
        if (remaining >= 0) {
            DOM.budgetRemainingText.textContent = `Restam: ${formatCurrencyBRL(remaining)}`;
            DOM.budgetRemainingText.classList.remove('text-danger');
            DOM.budgetProgressBar.classList.remove('danger');
        } else {
            DOM.budgetRemainingText.textContent = `Excedido: ${formatCurrencyBRL(Math.abs(remaining))}`;
            DOM.budgetRemainingText.classList.add('text-danger');
            DOM.budgetProgressBar.classList.add('danger');
            
            // Um pequeno aviso sutil visual se exceder
            if (percent >= 100) {
                DOM.budgetProgressBar.classList.add('danger');
            }
        }
    };

    // Renderiza a lista de transações com base no estado e nos filtros aplicados
    const renderTransactionsList = () => {
        const query = DOM.filterSearch.value.toLowerCase().trim();
        const type = DOM.filterType.value;
        const categoryId = DOM.filterCategory.value;
        const sortBy = DOM.filterSort.value;

        // Mostrar botão de limpar filtros se algum estiver ativo
        if (query !== '' || type !== 'all' || categoryId !== 'all') {
            DOM.btnClearFilters.style.display = 'inline-flex';
        } else {
            DOM.btnClearFilters.style.display = 'none';
        }

        // 1. Filtragem
        let filtered = state.transactions.filter(t => {
            const matchesSearch = t.description.toLowerCase().includes(query) || 
                                  (t.notes && t.notes.toLowerCase().includes(query));
            
            const matchesType = type === 'all' || t.type === type;
            const matchesCategory = categoryId === 'all' || t.categoryId === categoryId;

            return matchesSearch && matchesType && matchesCategory;
        });

        // 2. Ordenação
        filtered.sort((a, b) => {
            if (sortBy === 'date-desc') {
                return new Date(b.date) - new Date(a.date);
            } else if (sortBy === 'date-asc') {
                return new Date(a.date) - new Date(b.date);
            } else if (sortBy === 'amount-desc') {
                return b.amount - a.amount;
            } else if (sortBy === 'amount-asc') {
                return a.amount - b.amount;
            }
            return 0;
        });

        // 3. Injeção no DOM
        DOM.transactionsList.innerHTML = '';
        
        if (filtered.length === 0) {
            DOM.transactionsTable.style.display = 'none';
            DOM.emptyState.style.display = 'flex';
            return;
        }

        DOM.transactionsTable.style.display = 'table';
        DOM.emptyState.style.display = 'none';

        filtered.forEach(t => {
            const category = state.categories.find(c => c.id === t.categoryId) || { name: 'Sem Categoria', color: '#999', icon: 'tag' };
            const row = document.createElement('tr');
            
            const amountPrefix = t.type === 'income' ? '+' : '-';
            const amountClass = t.type === 'income' ? 'text-success' : 'text-danger';
            
            row.innerHTML = `
                <td>
                    <div class="trans-desc-cell">
                        <div class="trans-avatar" style="background-color: ${category.color}18; color: ${category.color}; border: 1px solid ${category.color}40">
                            <i data-lucide="${category.icon || 'tag'}"></i>
                        </div>
                        <div>
                            <p class="trans-title">${t.description}</p>
                            ${t.notes ? `<p class="trans-notes" title="${t.notes}">${t.notes}</p>` : ''}
                        </div>
                    </div>
                </td>
                <td>
                    <span class="trans-category-tag" style="background-color: ${category.color}15; color: ${category.color}; border: 1px solid ${category.color}30">
                        <span class="legend-color" style="background-color: ${category.color}; width: 8px; height: 8px; margin-right: 0px;"></span>
                        ${category.name}
                    </span>
                </td>
                <td>${formatDateBR(t.date)}</td>
                <td class="text-right trans-amount ${amountClass}">${amountPrefix} ${formatCurrencyBRL(t.amount)}</td>
                <td class="text-center">
                    <div class="table-actions">
                        <button class="btn-action btn-action-edit" data-id="${t.id}" title="Editar Transação">
                            <i data-lucide="edit-2"></i>
                        </button>
                        <button class="btn-action btn-action-delete" data-id="${t.id}" title="Excluir Transação">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </td>
            `;
            DOM.transactionsList.appendChild(row);
        });

        // Atualiza os ícones do Lucide
        lucide.createIcons();

        // Registrar escutas nos botões dinâmicos de editar e deletar
        document.querySelectorAll('.btn-action-edit').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                openEditTransactionModal(id);
            });
        });

        document.querySelectorAll('.btn-action-delete').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.currentTarget.getAttribute('data-id');
                deleteTransaction(id);
            });
        });
    };

    // Prepara e atualiza os gráficos no arquivo charts.js
    const updateChartsData = () => {
        // 1. Processar dados para Gráfico de Categorias (Apenas Despesas)
        const expensesByCategory = {};
        
        state.transactions.forEach(t => {
            if (t.type === 'expense') {
                if (!expensesByCategory[t.categoryId]) {
                    expensesByCategory[t.categoryId] = 0;
                }
                expensesByCategory[t.categoryId] += t.amount;
            }
        });

        const categoryChartData = [];
        Object.keys(expensesByCategory).forEach(catId => {
            const category = state.categories.find(c => c.id === catId);
            if (category) {
                categoryChartData.push({
                    name: category.name,
                    color: category.color,
                    value: expensesByCategory[catId]
                });
            }
        });

        // Ordenar do maior para o menor valor gasto
        categoryChartData.sort((a, b) => b.value - a.value);
        AuraCharts.updateCategoryChart(categoryChartData);

        // 2. Processar fluxo mensal (Entradas vs Saídas) por ano
        const selectedYear = parseInt(DOM.chartYearSelect.value) || new Date().getFullYear();
        const monthlyIncome = Array(12).fill(0);
        const monthlyExpense = Array(12).fill(0);

        state.transactions.forEach(t => {
            const tDate = new Date(t.date);
            if (tDate.getFullYear() === selectedYear) {
                const month = tDate.getMonth(); // 0 a 11
                if (t.type === 'income') {
                    monthlyIncome[month] += t.amount;
                } else {
                    monthlyExpense[month] += t.amount;
                }
            }
        });

        AuraCharts.updateTrendChart({
            income: monthlyIncome,
            expense: monthlyExpense
        });
    };

    // Preenche as opções do seletor de ano no gráfico
    const populateYearSelect = () => {
        const years = new Set();
        const currentYear = new Date().getFullYear();
        years.add(currentYear);

        state.transactions.forEach(t => {
            const year = new Date(t.date).getFullYear();
            if (!isNaN(year)) {
                years.add(year);
            }
        });

        DOM.chartYearSelect.innerHTML = '';
        const sortedYears = Array.from(years).sort((a, b) => b - a);
        sortedYears.forEach(year => {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            DOM.chartYearSelect.appendChild(option);
        });
        
        DOM.chartYearSelect.value = currentYear;
    };

    // Dispara a sincronização global de renderização
    const refreshUI = () => {
        updateWelcomeMessage();
        renderCategoryDropdowns();
        updateStatsCards();
        renderTransactionsList();
        updateChartsData();
    };

    // 7. OPERAÇÕES DE TRANSAÇÃO (CRUD)
    
    const saveTransaction = (e) => {
        e.preventDefault();
        
        // Resetar erros visuais
        document.querySelectorAll('.form-group').forEach(el => el.classList.remove('has-error'));

        let isValid = true;

        const description = DOM.transDescription.value.trim();
        const amount = parseFloat(DOM.transAmount.value);
        const date = DOM.transDate.value;
        const categoryId = DOM.transCategory.value;
        const notes = DOM.transNotes.value.trim();
        const id = DOM.transactionId.value;
        const type = document.querySelector('input[name="transactionType"]:checked').value;

        // Validações
        if (!description) {
            document.getElementById('errorDescription').parentElement.classList.add('has-error');
            isValid = false;
        }
        if (isNaN(amount) || amount <= 0) {
            document.getElementById('errorAmount').parentElement.classList.add('has-error');
            isValid = false;
        }
        if (!date) {
            document.getElementById('errorDate').parentElement.classList.add('has-error');
            isValid = false;
        }
        if (!categoryId) {
            document.getElementById('transCategory').parentElement.parentElement.classList.add('has-error');
            isValid = false;
        }

        if (!isValid) return;

        const transactionData = {
            id: id || 'trans-' + Date.now(),
            description,
            amount,
            type,
            categoryId,
            date,
            notes
        };

        if (id) {
            // Edição
            const index = state.transactions.findIndex(t => t.id === id);
            if (index !== -1) {
                state.transactions[index] = transactionData;
                showToast("Transação atualizada com sucesso!");
            }
        } else {
            // Criação
            state.transactions.push(transactionData);
            showToast("Nova transação adicionada!");
        }

        StorageService.saveState();
        closeModal(DOM.transactionModal);
        refreshUI();
    };

    const deleteTransaction = (id) => {
        if (confirm("Tem certeza que deseja excluir esta transação?")) {
            state.transactions = state.transactions.filter(t => t.id !== id);
            showToast("Transação removida com sucesso!", "warning");
            StorageService.saveState();
            refreshUI();
        }
    };

    // 8. CRIAÇÃO DE CATEGORIA PERSONALIZADA INLINE
    const saveNewCategory = () => {
        const name = DOM.newCategoryName.value.trim();
        const color = DOM.newCategoryColor.value;

        if (!name) {
            showToast("Por favor, digite o nome da categoria.", "error");
            return;
        }

        // Evitar nomes duplicados
        const exists = state.categories.some(c => c.name.toLowerCase() === name.toLowerCase());
        if (exists) {
            showToast("Essa categoria já existe.", "error");
            return;
        }

        const newId = 'cat-' + Date.now();
        const newCat = {
            id: newId,
            name,
            color,
            icon: 'tag' // Ícone padrão para criadas de forma customizada
        };

        state.categories.push(newCat);
        StorageService.saveState();
        
        renderCategoryDropdowns();
        DOM.transCategory.value = newId; // Selecionar automaticamente no formulário
        
        // Limpar inputs de nova categoria
        DOM.newCategoryName.value = '';
        DOM.newCategoryGroup.style.display = 'none';
        
        showToast(`Categoria "${name}" criada com sucesso!`);
    };

    // 9. OPERAÇÕES DE META DE GASTOS / ORÇAMENTO
    const saveBudget = (e) => {
        e.preventDefault();
        const limit = parseFloat(DOM.budgetLimitInput.value);

        if (isNaN(limit) || limit < 0) {
            document.getElementById('errorBudgetLimit').parentElement.classList.add('has-error');
            return;
        }

        state.budgetLimit = limit;
        StorageService.saveState();
        closeModal(DOM.budgetModal);
        updateStatsCards();
        showToast("Meta de gastos mensal redefinida com sucesso!");
    };

    // 10. MODAIS CONTROLLER GERAL
    const openModal = (modalElement) => {
        modalElement.classList.add('open');
    };

    const closeModal = (modalElement) => {
        modalElement.classList.remove('open');
        // Limpar possíveis validações com erro ao fechar
        document.querySelectorAll('.form-group').forEach(el => el.classList.remove('has-error'));
    };

    const openAddTransactionModal = () => {
        DOM.transactionForm.reset();
        DOM.transactionId.value = '';
        DOM.transactionModalTitle.textContent = 'Nova Transação';
        DOM.newCategoryGroup.style.display = 'none';
        
        // Definir data de hoje por padrão
        const today = new Date().toISOString().split('T')[0];
        DOM.transDate.value = today;
        
        // Marcar botão de rádio de receita por padrão
        document.getElementById('typeIncome').checked = true;

        openModal(DOM.transactionModal);
    };

    const openEditTransactionModal = (id) => {
        const t = state.transactions.find(trans => trans.id === id);
        if (!t) return;

        DOM.transactionId.value = t.id;
        DOM.transactionModalTitle.textContent = 'Editar Transação';
        DOM.transDescription.value = t.description;
        DOM.transAmount.value = t.amount;
        DOM.transDate.value = t.date;
        DOM.transCategory.value = t.categoryId;
        DOM.transNotes.value = t.notes || '';
        
        if (t.type === 'income') {
            document.getElementById('typeIncome').checked = true;
        } else {
            document.getElementById('typeExpense').checked = true;
        }

        DOM.newCategoryGroup.style.display = 'none';
        openModal(DOM.transactionModal);
    };

    const openBudgetModal = () => {
        DOM.budgetLimitInput.value = state.budgetLimit || '';
        document.getElementById('errorBudgetLimit').parentElement.classList.remove('has-error');
        openModal(DOM.budgetModal);
    };

    // 11. TOAST ALERTA FLUTUANTE DE OPERAÇÃO
    let toastTimeout = null;
    const showToast = (message, type = 'success') => {
        clearTimeout(toastTimeout);
        
        DOM.toastMessage.textContent = message;
        
        // Configurar tipo de toast
        if (type === 'error') {
            DOM.toastNotification.classList.add('error');
            DOM.toastIcon.setAttribute('data-lucide', 'alert-circle');
        } else if (type === 'warning') {
            DOM.toastNotification.classList.remove('error');
            DOM.toastIcon.setAttribute('data-lucide', 'info');
        } else {
            DOM.toastNotification.classList.remove('error');
            DOM.toastIcon.setAttribute('data-lucide', 'check-circle');
        }
        
        lucide.createIcons(); // Recarrega o ícone do toast
        DOM.toastNotification.classList.add('show');
        
        toastTimeout = setTimeout(() => {
            DOM.toastNotification.classList.remove('show');
        }, 3200);
    };

    // 12. EXPORTAÇÃO & IMPORTAÇÃO DE DADOS (Backup)
    const exportData = () => {
        try {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
            const downloadAnchor = document.createElement('a');
            
            const dateStr = new Date().toISOString().slice(0, 10);
            
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `aurafinance-backup-${dateStr}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            
            showToast("Dados exportados! Verifique sua pasta de downloads.");
        } catch (e) {
            console.error("Falha ao exportar os dados financeiros.", e);
            showToast("Falha ao exportar dados.", "error");
        }
    };

    const importData = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const parsedData = JSON.parse(event.target.result);
                
                // Validação básica do arquivo importado
                if (parsedData && Array.isArray(parsedData.transactions)) {
                    state.transactions = parsedData.transactions;
                    state.categories = parsedData.categories || [...DEFAULT_CATEGORIES];
                    state.budgetLimit = parsedData.budgetLimit || 0;
                    state.theme = parsedData.theme || 'dark';

                    StorageService.saveState();
                    applyTheme(state.theme);
                    refreshUI();
                    
                    showToast("Backup importado com sucesso! Seus dados foram atualizados.");
                } else {
                    showToast("Formato de backup inválido. Verifique o arquivo.", "error");
                }
            } catch (err) {
                console.error("Falha ao processar arquivo JSON importado.", err);
                showToast("Arquivo inválido. Certifique-se de que é um JSON AuraFinance válido.", "error");
            }
        };
        reader.readAsText(file);
        // Resetar o input para poder importar o mesmo arquivo novamente se desejado
        DOM.fileImportInput.value = '';
    };

    // 13. GERENCIADOR DE TEMA (MODO CLARO E ESCURO)
    const applyTheme = (themeName) => {
        if (themeName === 'light') {
            DOM.body.classList.remove('dark-mode');
            DOM.body.classList.add('light-mode');
            DOM.themeToggle.checked = false;
        } else {
            DOM.body.classList.remove('light-mode');
            DOM.body.classList.add('dark-mode');
            DOM.themeToggle.checked = true;
        }
        AuraCharts.updateTheme();
    };

    const toggleTheme = (e) => {
        const newTheme = e.target.checked ? 'dark' : 'light';
        state.theme = newTheme;
        StorageService.saveState();
        applyTheme(newTheme);
        showToast(newTheme === 'dark' ? "Modo Escuro premium ativado!" : "Modo Claro ativado!");
    };

    // 14. GERENCIADORES E ATIVADORES DE INTERFACE RESPONSIVA
    const toggleSidebar = () => {
        DOM.appSidebar.classList.toggle('open');
    };

    const closeSidebar = () => {
        DOM.appSidebar.classList.remove('open');
    };

    const toggleFilters = () => {
        DOM.filtersContainer.classList.toggle('open');
    };

    // 15. ASSOCIAÇÃO DOS EVENTOS (EVENT LISTENERS)
    
    // Tema & Menu Hamburguer
    DOM.themeToggle.addEventListener('change', toggleTheme);
    DOM.btnMenuToggle.addEventListener('click', toggleSidebar);
    DOM.btnCloseSidebar.addEventListener('click', closeSidebar);
    DOM.btnFilterToggle.addEventListener('click', toggleFilters);

    // Fechar sidebar ao clicar nos links (em mobile)
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', () => {
            closeSidebar();
            
            // Gerenciar classe ativa no menu
            document.querySelectorAll('.sidebar-nav .nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });

    // Modais Triggers
    DOM.btnNewTransaction.addEventListener('click', openAddTransactionModal);
    DOM.btnEmptyStateAdd.addEventListener('click', openAddTransactionModal);
    DOM.btnCloseTransactionModal.addEventListener('click', () => closeModal(DOM.transactionModal));
    DOM.btnCancelTransaction.addEventListener('click', () => closeModal(DOM.transactionModal));
    
    DOM.btnEditBudget.addEventListener('click', openBudgetModal);
    DOM.btnCloseBudgetModal.addEventListener('click', () => closeModal(DOM.budgetModal));
    DOM.btnCancelBudget.addEventListener('click', () => closeModal(DOM.budgetModal));

    // Submissão dos Formulários
    DOM.transactionForm.addEventListener('submit', saveTransaction);
    DOM.budgetForm.addEventListener('submit', saveBudget);

    // Nova Categoria Inline Toggle e Botão Salvar
    DOM.btnAddNewCategoryToggle.addEventListener('click', () => {
        const isHidden = DOM.newCategoryGroup.style.display === 'none';
        DOM.newCategoryGroup.style.display = isHidden ? 'block' : 'none';
        if (isHidden) DOM.newCategoryName.focus();
    });
    DOM.btnSaveNewCategory.addEventListener('click', saveNewCategory);

    // Filtros e Histórico Listeners (Real-time updates)
    DOM.filterSearch.addEventListener('input', renderTransactionsList);
    DOM.filterType.addEventListener('change', renderTransactionsList);
    DOM.filterCategory.addEventListener('change', renderTransactionsList);
    DOM.filterSort.addEventListener('change', renderTransactionsList);
    
    DOM.btnClearFilters.addEventListener('click', () => {
        DOM.filterSearch.value = '';
        DOM.filterType.value = 'all';
        DOM.filterCategory.value = 'all';
        DOM.filterSort.value = 'date-desc';
        renderTransactionsList();
    });

    // Filtro de ano do gráfico
    DOM.chartYearSelect.addEventListener('change', updateChartsData);

    // Backup Listeners
    DOM.btnExportData.addEventListener('click', exportData);
    DOM.btnImportData.addEventListener('click', () => DOM.fileImportInput.click());
    DOM.fileImportInput.addEventListener('change', importData);

    // Fechar modais ao clicar no backdrop (fora da modal)
    window.addEventListener('click', (e) => {
        if (e.target === DOM.transactionModal) closeModal(DOM.transactionModal);
        if (e.target === DOM.budgetModal) closeModal(DOM.budgetModal);
    });

    // 16. INICIALIZAÇÃO DO APP
    StorageService.loadState();
    AuraCharts.init();
    applyTheme(state.theme);
    populateYearSelect();
    refreshUI();
});
