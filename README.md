# 🎓 University Financial Management Portal

A comprehensive, modern web application for managing university operations including student fees, staff payroll, department budgets, and user administration. Built with Angular 20 and designed for the German International University (GIU).

![Angular](https://img.shields.io/badge/Angular-20.3.0-red?style=flat-square&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## 📁 Project Structure

```
University-Financial-Management-Portal-Angular/
├── frontend/          # Angular application (current implementation)
│   ├── src/          # Source code
│   ├── public/       # Public assets
│   └── README.md     # Frontend documentation
│
└── backend/          # Backend API (to be implemented)
    └── README.md     # Backend documentation
```

## 🚀 Quick Start

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   # or
   ng serve
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200/`

For detailed frontend documentation, see [frontend/README.md](./frontend/README.md)

### Backend Setup

The backend is not yet implemented. See [backend/README.md](./backend/README.md) for future plans.

## ✨ Features

### 🔐 Authentication & User Management
- Secure user authentication with token-based sessions
- Role-based access control (Admin, Accounting Personnel, Student)
- Password hashing using SHA-256
- Profile management with picture upload
- Admin approval workflow for accounting personnel

### 💳 Financial Management
- **Student Fees**: Create and manage invoices (general and student-specific)
- **Payment Tracking**: Track payment status and history
- **Multiple Payment Methods**: Credit cards, bank transfer, cash
- **Invoice Management**: Generate, view, and manage invoices

### 💼 Staff Payroll
- Staff salary management
- Allowances and deductions tracking
- Monthly payroll reports
- Export to PDF, Excel, and JSON formats
- Search and filter functionality

### 📊 Department Budget
- Income and expense tracking
- Interactive charts and visualizations (Chart.js)
- Real-time balance calculations
- Category-based expense management
- Export financial reports

### 👥 Admin Dashboard
- User management (view, edit roles, delete users)
- Accounting personnel approval system
- Comprehensive user administration tools

### 🤖 AI Assistant
- Integrated AI chatbot powered by Groq API
- Context-aware responses
- Helpful guidance for users

## 🛠 Tech Stack

### Frontend
- **Framework**: Angular 20.3.0
- **Language**: TypeScript 5.9.2
- **Charts**: Chart.js 4.5.1
- **PDF Generation**: jsPDF 3.0.4 + jspdf-autotable 5.0.2
- **Excel Export**: xlsx 0.18.5
- **AI Integration**: Groq API
- **Storage**: Browser localStorage/sessionStorage
- **Testing**: Jasmine + Karma

### Backend
- To be implemented in future milestone

## 📦 Prerequisites

- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or **yarn**
- **Angular CLI** (v20.3.8 or higher)

```bash
# Install Angular CLI globally
npm install -g @angular/cli
```

## 👤 User Roles

### 🎓 Student
- View personal invoices
- Make payments
- Manage payment methods
- View payment history
- Update profile

### 💼 Accounting Personnel
- Create invoices (general and student-specific)
- View all invoices
- Manage invoice status
- Access payroll and budget modules
- Requires admin approval

### ⚙️ Admin
- Full system access
- User management (create, edit, delete)
- Approve accounting personnel
- Manage all invoices
- Access all modules

## 🧪 Testing

Run unit tests from the frontend directory:

```bash
cd frontend
npm test
# or
ng test
```

## 📝 Default Test Accounts

| Role | Username | Password | Status |
|------|----------|----------|--------|
| Admin | `admin` | `admin123` | Active |
| Student | `student` | `student123` | Active |
| Accounting | `accounting` | `accounting123` | Requires Approval |

## 🔑 Environment Setup

For AI Assistant configuration, see [frontend/ENV_SETUP.md](./frontend/ENV_SETUP.md)

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Ahmed Fouad**

- Course: ICS 511 - Web Programming
- Institution: German International University (GIU)

## 🙏 Acknowledgments

- Angular team for the excellent framework
- Chart.js for data visualization
- Groq for AI API services
- All open-source contributors

---

**Note**: This is currently a frontend-only application using browser storage. Backend implementation is planned for future milestones.

