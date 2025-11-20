# 🎓 University Management System

A comprehensive, modern web application for managing university operations including student fees, staff payroll, department budgets, and user administration. Built with Angular 20 and designed for the German International University (GIU).

![Angular](https://img.shields.io/badge/Angular-20.3.0-red?style=flat-square&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-blue?style=flat-square&logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Usage](#-usage)
- [Project Structure](#-project-structure)
- [User Roles](#-user-roles)
- [Key Features](#-key-features)
- [Testing](#-testing)
- [Building for Production](#-building-for-production)
- [Contributing](#-contributing)
- [License](#-license)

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

### 📱 Modern UI/UX
- Responsive design for all devices
- Dark theme with blue accents
- Glassmorphism design elements
- Smooth animations and transitions
- Collapsible sidebar navigation

## 🛠 Tech Stack

- **Framework**: Angular 20.3.0
- **Language**: TypeScript 5.9.2
- **Charts**: Chart.js 4.5.1
- **PDF Generation**: jsPDF 3.0.4 + jspdf-autotable 5.0.2
- **Excel Export**: xlsx 0.18.5
- **AI Integration**: Groq API
- **Storage**: Browser localStorage/sessionStorage
- **Testing**: Jasmine + Karma

## 📦 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or **yarn**
- **Angular CLI** (v20.3.8 or higher)

```bash
# Install Angular CLI globally
npm install -g @angular/cli
```

## 🚀 Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/university-management-system.git
   cd university-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   # or
   ng serve
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200/`

5. **Configure AI Assistant (Optional)**
   To use the AI Assistant feature, you'll need to add your Groq API key:
   - Get a free API key from [Groq Console](https://console.groq.com/)
   - Open `src/app/pages/chat/chat.ts`
   - Replace the empty `apiKey` variable with your API key:
     ```typescript
     const apiKey = 'your-groq-api-key-here';
     ```
   - Or use environment variables for production deployments

The application will automatically reload when you modify source files.

## 💻 Usage

### Default Test Accounts

For testing purposes, the following accounts are pre-configured:

| Role | Username | Password | Status |
|------|----------|----------|--------|
| Admin | `admin` | `admin123` | Active |
| Student | `student` | `student123` | Active |
| Accounting | `accounting` | `accounting123` | Requires Approval |

> **Note**: Accounting personnel accounts require admin approval before login.

### User Registration

1. Navigate to the **Signup** page
2. Fill in your details:
   - Full Name (username auto-generated)
   - Email (must be Gmail, Outlook, or @student.giu.edu.eg)
   - Password (minimum 8 characters)
   - Select role (Student or Accounting Personnel)
3. Upload profile picture (optional)
4. Submit the form

### Student Features

- View and pay invoices
- Track payment history
- Manage payment methods
- Update profile information
- Access AI assistant

### Accounting Personnel Features

- Create and manage invoices
- View student payment status
- Access payroll management
- View department budgets
- Toggle invoice status

### Admin Features

- Full user management
- Approve/reject accounting personnel
- Create and remove invoices
- Access all financial modules
- System administration

## 📁 Project Structure

```
project-2/
├── src/
│   ├── app/
│   │   ├── layout/           # Layout components (navbar, sidebar)
│   │   ├── pages/            # Page components
│   │   │   ├── admin/        # Admin dashboard
│   │   │   ├── budget/       # Budget management
│   │   │   ├── chat/         # AI assistant
│   │   │   ├── home/         # Homepage
│   │   │   ├── login/        # Login page
│   │   │   ├── payroll/      # Payroll management
│   │   │   ├── profile/      # User profile
│   │   │   ├── signup/       # Registration
│   │   │   └── student-fees/ # Student fees
│   │   ├── services/         # Services and guards
│   │   │   ├── auth.ts       # Authentication service
│   │   │   ├── storage.ts    # Storage service
│   │   │   ├── password.service.ts
│   │   │   └── guards/      # Route guards
│   │   └── app.routes.ts     # Application routes
│   ├── assets/               # Static assets
│   └── index.html           # Main HTML file
├── public/                  # Public assets
├── angular.json             # Angular configuration
├── package.json             # Dependencies
└── README.md               # This file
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

## 🔑 Key Features

### Security
- Token-based authentication
- Password hashing (SHA-256)
- Role-based access control
- Route guards for protected pages
- Secure session management

### Data Management
- Browser-based storage (localStorage)
- Data persistence across sessions
- Export capabilities (PDF, Excel, JSON)
- Real-time data updates

### User Experience
- Responsive design
- Modern UI with dark theme
- Smooth animations
- Intuitive navigation
- Accessible interface

## 🧪 Testing

Run unit tests using Karma and Jasmine:

```bash
# Run tests in watch mode
npm test
# or
ng test

# Run tests once
ng test --watch=false

# Generate coverage report
ng test --code-coverage
```

Coverage report will be available in `coverage/project-2/index.html`

For detailed testing information, see [TESTING_GUIDE.md](./TESTING_GUIDE.md)

## 🏗 Building for Production

Build the project for production:

```bash
ng build
```

The build artifacts will be stored in the `dist/` directory. The production build optimizes the application for performance and speed.

For production deployment:

```bash
ng build --configuration production
```

## 📝 Code Scaffolding

Generate new components, services, and more:

```bash
# Generate a component
ng generate component component-name

# Generate a service
ng generate service service-name

# See all available schematics
ng generate --help
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Ahmed Fouad**

- Course: ICS 511 - Web Programming
- Institution: German International University (GIU)

## 🙏 Acknowledgments

- Angular team for the excellent framework
- Chart.js for data visualization
- Groq for AI API services
- All open-source contributors

## 📞 Support

For issues, questions, or contributions, please open an issue on the GitHub repository.

---

**Note**: This is a frontend-only application using browser storage. For production use, integrate with a backend API for data persistence and enhanced security.
