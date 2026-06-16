// ==========================================
// Constants & Configuration
// ==========================================
const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Business', 'Investments', 'Gifts', 'Other'];
const EXPENSE_CATEGORIES = ['Food', 'Shopping', 'Transport', 'Bills', 'Entertainment', 'Education', 'Health', 'Travel', 'Subscriptions', 'Other'];

// State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let monthlyBudget = parseFloat(localStorage.getItem('budget')) || 20000;
let chartInstance = null;

// DOM Elements
const form = document.getElementById('transaction-form');
const typeSelect = document.getElementById('type');
const categorySelect = document.getElementById('category');
const searchInput = document.getElementById('search-tx');
const txList = document.getElementById('tx-list');
const emptyState = document.getElementById('empty-state');
const themeToggle = document.getElementById('theme-toggle');

// ==========================================
// Initialization
// ==========================================
function init() {
    loadTheme();
    populateCategories();
    
    // Set default date
    document.getElementById('date').valueAsDate = new Date();
    
    updateDashboard();
    renderTransactions(transactions);
    initEventListeners();
}

// ==========================================
// Theme Management
// ==========================================
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
    
    if (chartInstance) {
        updateChartTheme();
    }
});

function updateThemeIcon(theme) {
    const icon = themeToggle.querySelector('i');
    icon.className = theme === 'light' ? 'ph ph-moon' : 'ph ph-sun';
}

// ==========================================
// Form & Data Logic
// ==========================================
function populateCategories() {
    const type = typeSelect.value;
    const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    
    categorySelect.innerHTML = categories
        .map(cat => `<option value="${cat}"></option>`)
        .join('');
}

typeSelect.addEventListener('change', populateCategories);

form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const transaction = {
        id: crypto.randomUUID(),
        title: document.getElementById('title').value,
        amount: parseFloat(document.getElementById('amount').value),
        type: typeSelect.value,
        category: categorySelect.value,
        date: document.getElementById('date').value,
        timestamp: new Date().getTime()
    };
    
    transactions.unshift(transaction); // Add to beginning
    saveData();
    updateDashboard();
    renderTransactions(transactions);
    
    form.reset();
    document.getElementById('date').valueAsDate = new Date();
    populateCategories();
    
    showToast('Transaction added successfully!', 'success');
});

document.getElementById('clear-btn').addEventListener('click', () => form.reset());

function deleteTransaction(id) {
    if(confirm('Are you sure you want to delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        updateDashboard();
        renderTransactions(transactions);
        showToast('Transaction deleted.', 'error'); // Using error styling for destructive action
    }
}

function saveData() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// ==========================================
// UI Updates & Rendering
// ==========================================
const formatCurrency = (amount) => `₹${amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function updateDashboard() {
    const income = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const balance = income - expense;
    
    const savingsPercent = income > 0 ? Math.round(((income - expense) / income) * 100) : 0;
    
    document.getElementById('total-balance').textContent = formatCurrency(balance);
    document.getElementById('total-income').textContent = formatCurrency(income);
    document.getElementById('total-expense').textContent = formatCurrency(expense);
    document.getElementById('savings-percent').textContent = `%`;
    
    // Budget Update
    document.getElementById('budget-display').textContent = formatCurrency(monthlyBudget);
    const budgetUsedPercent = monthlyBudget > 0 ? (expense / monthlyBudget) * 100 : 0;
    const progressBar = document.getElementById('budget-progress');
    progressBar.style.width = `${Math.min(budgetUsedPercent, 100)}%`;
    
    if (budgetUsedPercent > 90) {
        progressBar.style.backgroundColor = 'var(--danger)';
    } else if (budgetUsedPercent > 70) {
        progressBar.style.backgroundColor = 'var(--warning)';
    } else {
        progressBar.style.backgroundColor = 'var(--success)';
    }
    document.getElementById('budget-status').textContent = `${budgetUsedPercent.toFixed(1)}% used`;

    renderChart(expense);
}

function renderTransactions(data) {
    txList.innerHTML = '';
    
    if (data.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }
    
    emptyState.classList.add('hidden');
    
    data.forEach(tx => {
        const tr = document.createElement('tr');
        const isIncome = tx.type === 'income';
        
        tr.innerHTML = `
            <td>
                <div style="font-weight: 500">${tx.title}</div>
            </td>
            <td>${tx.category}</td>
            <td>${new Date(tx.date).toLocaleDateString('en-IN')}</td>
            <td class="${isIncome ? 'tx-type-income' : 'tx-type-expense'}">
                ${isIncome ? '+' : '-'}${formatCurrency(tx.amount)}
            </td>
            <td>
                <div class="action-btns">
                    <button class="action-btn delete" onclick="deleteTransaction('${tx.id}')">
                        <i class="ph ph-trash"></i>
                    </button>
                </div>
            </td>
        `;
        txList.appendChild(tr);
    });
}

// ==========================================
// Chart.js Integration
// ==========================================
function renderChart(totalExpense) {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Calculate category breakdowns for expenses
    const expenses = transactions.filter(t => t.type === 'expense');
    const categoryTotals = {};
    
    expenses.forEach(t => {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const textColor = isDark ? '#F8FAFC' : '#111827';

    if (chartInstance) chartInstance.destroy();

    if (data.length === 0) {
        // Render Empty Chart State
        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['No Expenses'], datasets: [{ data: [1], backgroundColor: ['#E2E8F0'] }] },
            options: { plugins: { legend: { display: false } } }
        });
        return;
    }

    chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#4F46E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: textColor, padding: 20, font: { family: 'Inter', size: 12 } }
                }
            }
        }
    });
}

function updateChartTheme() {
    updateDashboard(); // Re-renders chart with new theme colors
}

// ==========================================
// Event Listeners & Utilities
// ==========================================
function initEventListeners() {
    // Search Filter
    searchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filtered = transactions.filter(t => 
            t.title.toLowerCase().includes(term) || 
            t.category.toLowerCase().includes(term)
        );
        renderTransactions(filtered);
    });

    // Mobile Menu
    document.getElementById('mobile-menu-btn').addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    // Budget Update
    document.getElementById('set-budget-btn').addEventListener('click', () => {
        const newBudget = prompt('Enter new monthly budget (₹):', monthlyBudget);
        if (newBudget !== null && !isNaN(newBudget) && newBudget > 0) {
            monthlyBudget = parseFloat(newBudget);
            localStorage.setItem('budget', monthlyBudget);
            updateDashboard();
            showToast('Budget updated!', 'success');
        }
    });
}

// Toast Notification System
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast `;
    toast.innerHTML = `<i class="ph ${type === 'success' ? 'ph-check-circle' : 'ph-info'}"></i> `;
    
    container.appendChild(toast);
    
    // Remove after 3 seconds
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Boot the App
document.addEventListener('DOMContentLoaded', init);
