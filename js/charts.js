/**
 * ==========================================================================
 * AURAFINANCE CHARTS CONTROLLER (Chart.js Wrapper)
 * ==========================================================================
 */

const AuraCharts = (() => {
    let categoryChartInstance = null;
    let trendChartInstance = null;

    // Helper para obter as variáveis HSL do CSS de forma legível para o Canvas
    const getCssVariable = (variableName) => {
        return getComputedStyle(document.body).getPropertyValue(variableName).trim();
    };

    // Formatar valores monetários nos Tooltips dos Gráficos
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL'
        }).format(value);
    };

    // Obter cores para o tema atual
    const getThemeColors = () => {
        const isDark = document.body.classList.contains('dark-mode');
        return {
            textPrimary: getCssVariable('--text-primary'),
            textSecondary: getCssVariable('--text-secondary'),
            borderColor: getCssVariable('--border-color'),
            gridColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)',
            tooltipBg: isDark ? 'rgba(22, 26, 37, 0.95)' : 'rgba(255, 255, 255, 0.95)',
            tooltipBorder: getCssVariable('--border-color')
        };
    };

    /**
     * Inicializa os gráficos vazios na tela
     */
    const init = () => {
        const colors = getThemeColors();
        Chart.defaults.font.family = "'Inter', sans-serif";
        Chart.defaults.font.size = 12;
        Chart.defaults.color = colors.textSecondary;

        // 1. Inicializar Gráfico de Pizza / Doughnut (Categorias)
        const ctxCategory = document.getElementById('expensesCategoryChart');
        if (ctxCategory) {
            categoryChartInstance = new Chart(ctxCategory, {
                type: 'doughnut',
                data: {
                    labels: [],
                    datasets: [{
                        data: [],
                        backgroundColor: [],
                        borderWidth: 2,
                        borderColor: getCssVariable('--bg-secondary'),
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '70%',
                    plugins: {
                        legend: {
                            display: false // Usamos nossa própria legenda HTML personalizada
                        },
                        tooltip: {
                            backgroundColor: colors.tooltipBg,
                            titleColor: colors.textPrimary,
                            bodyColor: colors.textPrimary,
                            borderColor: colors.borderColor,
                            borderWidth: 1,
                            padding: 10,
                            boxPadding: 6,
                            cornerRadius: 8,
                            callbacks: {
                                label: function(context) {
                                    let label = context.label || '';
                                    if (label) {
                                        label += ': ';
                                    }
                                    if (context.parsed !== null) {
                                        label += formatCurrency(context.parsed);
                                    }
                                    return label;
                                }
                            }
                        }
                    }
                }
            });
        }

        // 2. Inicializar Gráfico de Barras (Tendência Mensal)
        const ctxTrend = document.getElementById('monthlyTrendChart');
        if (ctxTrend) {
            const ctx2d = ctxTrend.getContext('2d');
            
            trendChartInstance = new Chart(ctx2d, {
                type: 'bar',
                data: {
                    labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
                    datasets: [
                        {
                            label: 'Receitas',
                            data: Array(12).fill(0),
                            backgroundColor: 'rgba(16, 185, 129, 0.85)',
                            borderRadius: 6,
                            borderSkipped: false
                        },
                        {
                            label: 'Despesas',
                            data: Array(12).fill(0),
                            backgroundColor: 'rgba(239, 68, 68, 0.85)',
                            borderRadius: 6,
                            borderSkipped: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            align: 'end',
                            labels: {
                                color: colors.textPrimary,
                                usePointStyle: true,
                                pointStyle: 'circle',
                                boxWidth: 8,
                                boxHeight: 8,
                                padding: 15,
                                font: {
                                    weight: 600
                                }
                            }
                        },
                        tooltip: {
                            backgroundColor: colors.tooltipBg,
                            titleColor: colors.textPrimary,
                            bodyColor: colors.textPrimary,
                            borderColor: colors.borderColor,
                            borderWidth: 1,
                            padding: 10,
                            boxPadding: 6,
                            cornerRadius: 8,
                            callbacks: {
                                label: function(context) {
                                    let label = context.dataset.label || '';
                                    if (label) {
                                        label += ': ';
                                    }
                                    if (context.parsed.y !== null) {
                                        label += formatCurrency(context.parsed.y);
                                    }
                                    return label;
                                }
                            }
                        }
                    },
                    scales: {
                        x: {
                            grid: {
                                display: false
                            },
                            ticks: {
                                color: colors.textSecondary
                            }
                        },
                        y: {
                            grid: {
                                color: colors.gridColor
                            },
                            ticks: {
                                color: colors.textSecondary,
                                callback: function(value) {
                                    if (value >= 1000) {
                                        return 'R$ ' + (value / 1000).toFixed(0) + 'k';
                                    }
                                    return 'R$ ' + value;
                                }
                            }
                        }
                    }
                }
            });
        }
    };

    /**
     * Atualiza o gráfico de despesas por categoria
     * @param {Array} categoryData - Lista de objetos com { category, color, value }
     */
    const updateCategoryChart = (categoryData) => {
        if (!categoryChartInstance) return;

        const labels = categoryData.map(item => item.name);
        const data = categoryData.map(item => item.value);
        const colors = categoryData.map(item => item.color);

        categoryChartInstance.data.labels = labels;
        categoryChartInstance.data.datasets[0].data = data;
        categoryChartInstance.data.datasets[0].backgroundColor = colors;
        categoryChartInstance.data.datasets[0].borderColor = getCssVariable('--bg-secondary');
        
        categoryChartInstance.update();

        // Renderizar a legenda HTML customizada e rica na interface
        const legendContainer = document.getElementById('expensesChartLegend');
        const categoriesCountBadge = document.getElementById('chartCategoriesCount');
        
        if (legendContainer) {
            legendContainer.innerHTML = '';
            
            if (categoryData.length === 0) {
                legendContainer.innerHTML = '<p class="text-center" style="grid-column: span 2; font-size: 0.85rem; color: var(--text-muted); margin-top: 1rem;">Nenhuma despesa registrada.</p>';
                if (categoriesCountBadge) categoriesCountBadge.textContent = '0 Categorias';
                return;
            }

            if (categoriesCountBadge) {
                categoriesCountBadge.textContent = `${categoryData.length} Categoria${categoryData.length > 1 ? 's' : ''}`;
            }

            categoryData.forEach(item => {
                const legendItem = document.createElement('div');
                legendItem.className = 'legend-item';
                legendItem.innerHTML = `
                    <span class="legend-color" style="background-color: ${item.color}"></span>
                    <span class="legend-name" title="${item.name}">${item.name}</span>
                    <span class="legend-value">${formatCurrency(item.value)}</span>
                `;
                legendContainer.appendChild(legendItem);
            });
        }
    };

    /**
     * Atualiza o gráfico de fluxo de caixa mensal
     * @param {Object} trendData - Objeto com { income: Array(12), expense: Array(12) }
     */
    const updateTrendChart = (trendData) => {
        if (!trendChartInstance) return;

        trendChartInstance.data.datasets[0].data = trendData.income;
        trendChartInstance.data.datasets[1].data = trendData.expense;

        // Criar gradientes modernos no canvas se possível
        const ctx = document.getElementById('monthlyTrendChart');
        if (ctx) {
            const ctx2d = ctx.getContext('2d');
            const gradientIncome = ctx2d.createLinearGradient(0, 0, 0, 240);
            gradientIncome.addColorStop(0, 'rgba(16, 185, 129, 0.9)');
            gradientIncome.addColorStop(1, 'rgba(16, 185, 129, 0.25)');

            const gradientExpense = ctx2d.createLinearGradient(0, 0, 0, 240);
            gradientExpense.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
            gradientExpense.addColorStop(1, 'rgba(239, 68, 68, 0.25)');

            trendChartInstance.data.datasets[0].backgroundColor = gradientIncome;
            trendChartInstance.data.datasets[1].backgroundColor = gradientExpense;
        }

        trendChartInstance.update();
    };

    /**
     * Ajusta as cores e fontes de ambos os gráficos ao mudar o tema
     */
    const updateTheme = () => {
        const colors = getThemeColors();

        Chart.defaults.color = colors.textSecondary;

        // Atualizar Gráfico de Categoria
        if (categoryChartInstance) {
            categoryChartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
            categoryChartInstance.options.plugins.tooltip.titleColor = colors.textPrimary;
            categoryChartInstance.options.plugins.tooltip.bodyColor = colors.textPrimary;
            categoryChartInstance.options.plugins.tooltip.borderColor = colors.borderColor;
            
            categoryChartInstance.data.datasets[0].borderColor = getCssVariable('--bg-secondary');
            categoryChartInstance.update('none');
        }

        // Atualizar Gráfico de Tendência
        if (trendChartInstance) {
            trendChartInstance.options.plugins.legend.labels.color = colors.textPrimary;
            trendChartInstance.options.plugins.tooltip.backgroundColor = colors.tooltipBg;
            trendChartInstance.options.plugins.tooltip.titleColor = colors.textPrimary;
            trendChartInstance.options.plugins.tooltip.bodyColor = colors.textPrimary;
            trendChartInstance.options.plugins.tooltip.borderColor = colors.borderColor;

            trendChartInstance.options.scales.x.ticks.color = colors.textSecondary;
            trendChartInstance.options.scales.y.ticks.color = colors.textSecondary;
            trendChartInstance.options.scales.y.grid.color = colors.gridColor;

            // Re-aplicar gradientes baseados nas variáveis
            const ctx = document.getElementById('monthlyTrendChart');
            if (ctx) {
                const ctx2d = ctx.getContext('2d');
                const gradientIncome = ctx2d.createLinearGradient(0, 0, 0, 240);
                gradientIncome.addColorStop(0, 'rgba(16, 185, 129, 0.9)');
                gradientIncome.addColorStop(1, 'rgba(16, 185, 129, 0.25)');

                const gradientExpense = ctx2d.createLinearGradient(0, 0, 0, 240);
                gradientExpense.addColorStop(0, 'rgba(239, 68, 68, 0.9)');
                gradientExpense.addColorStop(1, 'rgba(239, 68, 68, 0.25)');

                trendChartInstance.data.datasets[0].backgroundColor = gradientIncome;
                trendChartInstance.data.datasets[1].backgroundColor = gradientExpense;
            }

            trendChartInstance.update('none');
        }
    };

    return {
        init,
        updateCategoryChart,
        updateTrendChart,
        updateTheme
    };
})();
