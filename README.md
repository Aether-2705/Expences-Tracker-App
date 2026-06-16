# ExpenseFlow 💸

A modern, premium SaaS-style finance dashboard and expense tracker built entirely with HTML, CSS, and Vanilla JavaScript. ExpenseFlow offers a beautiful glassmorphism UI, interactive charts, and seamless dark/light mode transitions without the need for a complex backend framework.

![ExpenseFlow Dashboard](https://via.placeholder.com/800x400.png?text=ExpenseFlow+Dashboard+Preview) <!-- Replace with your actual screenshot -->

## ✨ Features

- **Dashboard Overview**: Track total balance, income, expenses, and savings percentages at a glance.
- **Interactive Analytics**: Beautiful doughnut charts for expense breakdowns using `Chart.js`.
- **Transaction Management**: Add, view, search, and delete income or expense records.
- **Monthly Budgeting**: Set a custom budget and track your spending with a dynamic color-coded progress bar.
- **Dark/Light Mode**: Seamless theme toggling that saves your preference.
- **Data Persistence**: All transactions, budgets, and theme settings are saved locally in the browser's `localStorage`.
- **Responsive Design**: Mobile-first glassmorphism UI that looks professional on phones, tablets, and desktops.
- **Auto-Organization**: Includes a Python script (`organize.py`) to automatically sort your project files into the proper folder hierarchy.

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Charting**: Chart.js
- **Icons**: Phosphor Icons
- **Tooling**: Python 3 (for project auto-arrangement)

## 🚀 Getting Started

### Prerequisites

- A modern web browser.
- (Optional) Python 3.x if you wish to run the auto-arrangement script.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/ExpenseFlow.git
   cd ExpenseFlow
   ```

2. **Organize Files (Optional but Recommended):**
   If your files are all in the root directory, you can run the included Python script. It will automatically generate `css/` and `js/` folders and move your files to the correct locations with a beautiful terminal output:
   ```bash
   python organize.py
   ```

3. **Run the App:**
   Since this is a frontend-only application, no build tools are required! Simply open the `index.html` file in your preferred browser, or use an extension like **Live Server** in VS Code for live reloading.

## 📁 Project Structure

```text
ExpenseFlow/
├── css/
│   └── style.css
├── js/
│   └── app.js
├── assets/           # Created by organize.py
├── organize.py
├── index.html
└── README.md
```

## 🚀 Deployment

This project is highly suitable for deployment on **GitHub Pages**, **Vercel**, or **Netlify**. Simply connect your GitHub repository to your preferred platform and set the root directory. No build commands are needed!

## 📝 License

This project is open-source and available under the MIT License.