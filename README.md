# 🏠 ShortRent

<div align="center">

**Professional Short-Term Rental Platform**  
*Full-Stack Django + React Application with Docker Deployment*

[![Django](https://img.shields.io/badge/Django-5.0.7-092E20?style=for-the-badge&logo=django&logoColor=white)](https://djangoproject.com/)
[![React](https://img.shields.io/badge/React-19.1.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)](LICENSE)

*A modern, scalable platform for short-term property rentals built with enterprise-grade architecture*

[🚀 Quick Start](#-quick-start) • [📖 Documentation](#-documentation) • [🏗 Architecture](#-architecture) • [🛠 Development](#-development-setup)

</div>

---

## ✨ Overview

**ShortRent** is a comprehensive short-term rental platform similar to Airbnb, designed as a showcase of modern full-stack development practices. Built with Django REST Framework and React, it demonstrates enterprise-level architecture, security, and scalability patterns.

### 🎯 Key Highlights

- **🔐 Secure Authentication** - JWT tokens with HttpOnly cookies
- **👥 Role-Based Access** - Tenant, Landlord, and Admin roles with granular permissions  
- **🏠 Property Management** - Advanced address system with verification
- **📅 Smart Booking** - Real-time availability with 24-hour confirmation system
- **⭐ Review System** - Comprehensive rating and feedback mechanism
- **📊 Analytics Dashboard** - Search tracking and popularity metrics
- **🐳 Production Ready** - Full Docker deployment with Nginx
- **🔍 API Documentation** - Complete OpenAPI/Swagger integration

---

## 🛠 Technology Stack

<div align="center">

### Backend
[![Django REST Framework](https://img.shields.io/badge/DRF-3.15.2-ff1709?style=flat-square&logo=django)](https://www.django-rest-framework.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=flat-square&logo=postgresql)](https://postgresql.org/)
[![JWT](https://img.shields.io/badge/JWT-Authentication-000000?style=flat-square&logo=jsonwebtokens)](https://jwt.io/)
[![Gunicorn](https://img.shields.io/badge/Gunicorn-WSGI-499848?style=flat-square&logo=gunicorn)](https://gunicorn.org/)

### Frontend  
[![React](https://img.shields.io/badge/React-19.1.0-61DAFB?style=flat-square&logo=react)](https://reactjs.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.1-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-7.0.4-646CFF?style=flat-square&logo=vite)](https://vitejs.dev/)
[![React Router](https://img.shields.io/badge/React_Router-7.7.1-CA4245?style=flat-square&logo=react-router)](https://reactrouter.com/)

### DevOps & Infrastructure
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://docker.com/)
[![Nginx](https://img.shields.io/badge/Nginx-Reverse_Proxy-009639?style=flat-square&logo=nginx)](https://nginx.org/)
[![GitHub Actions](https://img.shields.io/badge/GitHub-Actions-2088FF?style=flat-square&logo=github-actions)](https://github.com/features/actions)

</div>

---

## 🚀 Quick Start

Get ShortRent running locally in under 2 minutes:

```bash
# Clone the repository
git clone https://github.com/your-username/shortrent.git
cd shortrent

# Launch with Docker (includes database, backend, and frontend)
chmod +x deploy.sh
./deploy.sh

# 🎉 That's it! Open http://localhost
```

**What you get:**
- ✅ Full application running on http://localhost
- ✅ API documentation at http://localhost/swagger/
- ✅ Admin panel at http://localhost/admin/
- ✅ Sample data pre-loaded with demo listings and users

### Test Accounts
```
👤 Admin:     admin01@example.com     / Password123!
🏠 Landlord:  landlord01@example.com  / Password123!  
👥 Tenant:    tenant01@example.com    / Password123!
```

---

## 🏗 Architecture

<div align="center">

## 🏗 Architecture

<div align="center">

![ShortRent Architecture](docs/screenshots/architecture.png)

*Modern full-stack architecture with Docker containerization*

</div>

### Core Components

| Component | Technology | Purpose |
|-----------|------------|---------|
| **Frontend** | React 19 + Tailwind CSS | Responsive UI with modern design |
| **Backend API** | Django REST Framework | RESTful API with OpenAPI docs |
| **Authentication** | JWT + HttpOnly Cookies | Secure, stateless authentication |
| **Database** | PostgreSQL 16 | Relational data with ACID compliance |
| **Web Server** | Nginx | Static files + reverse proxy |
| **App Server** | Gunicorn | WSGI application server |
| **Orchestration** | Docker Compose | Multi-container deployment |

---

## ⚡ Features

### 👥 User Management
- **Multi-Role System**: Tenant, Landlord, Admin with specific permissions
- **Secure Authentication**: JWT tokens with automatic refresh
- **Email Verification**: Registration confirmation system
- **Profile Management**: Avatar upload and personal information

### 🏠 Property Management  
- **Address Verification**: Comprehensive address claiming system
- **Property Listings**: Rich media uploads with image galleries
- **Dynamic Pricing**: Daily and monthly pricing options
- **Availability Management**: Real-time booking calendar

### 📅 Booking System
- **Smart Reservations**: Conflict detection and date validation
- **Confirmation Flow**: 24-hour confirmation with email codes
- **Status Tracking**: Complete booking lifecycle management
- **Cancellation Policies**: Time-based cancellation rules

### ⭐ Reviews & Analytics
- **Rating System**: 5-star reviews with detailed comments
- **Search Analytics**: Query tracking and popularity metrics
- **Performance Insights**: Listing views and booking conversion

### 🔧 Developer Experience
- **API Documentation**: Complete OpenAPI/Swagger specifications
- **Type Safety**: Comprehensive serializer validation
- **Testing Suite**: Unit and integration tests with pytest
- **Development Tools**: Hot reload, debugging, and profiling

---

## 📖 Documentation

### API Reference
- 📘 **[Swagger UI](http://localhost/swagger/)** - Interactive API explorer
- 📙 **[ReDoc](http://localhost/redoc/)** - Clean API documentation  
- 📗 **[ER-diagram of Django models](docs/screenshots/ER_diagram.png)** - Integration examples and best practices

### Deployment Guides
- 🐳 **[Docker Setup](docs/DOCKER.md)** - Complete containerization guide
- ☁️ **[Deployment Guide](DEPLOYMENT.md)** – Local & AWS instructions
- 🔧 **[Configuration](docs/CONFIG.md)** - Environment variables and settings

### Development
- 💻 **[Development Setup](docs/DEVELOPMENT.md)** - Local development environment
- 🧪 **[Testing Guide](docs/TESTING.md)** - Running and writing tests
- 🎨 **[UI Components](docs/COMPONENTS.md)** - Frontend component library

---

## 🛠 Development Setup

### Prerequisites
- **Python 3.11+** with pip and virtualenv
- **Node.js 18+** with npm
- **PostgreSQL 12+** database server
- **Git** for version control

### Backend Development
```bash
# Create virtual environment
python -m venv .venv
source .venv/bin/activate  # or .venv\Scripts\activate on Windows

# Install dependencies
pip install -r requirements.txt

# Setup database
createdb shortrent
python manage.py migrate
python manage.py loaddata initial_demo_data.json

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver
```

### Frontend Development
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server with hot reload
npm run dev

# Build for production
npm run build
```

### Environment Configuration
```bash
# Copy example environment file
cp .env.example .env

# Edit configuration (see docs/CONFIG.md for details)
nano .env
```

---

## 📸 Screenshots

### Property Listings
![Listings Page](docs/screenshots/listings.png)
*Browse properties with advanced filtering and search*

### Booking Flow
![Booking Modal](docs/screenshots/booking.png)  
*Intuitive booking process with calendar integration*

### Admin Dashboard
![Admin Panel](docs/screenshots/admin.png)
*Comprehensive admin interface for platform management*

### API Documentation
![Swagger UI](docs/screenshots/swagger.png)
*Interactive API documentation with live testing*

---

## 🐳 Deployment

### Docker Compose (Recommended)
```bash
# Production deployment
docker-compose -f docker-compose.prod.yml up -d

# Development environment  
docker-compose up -d

# View logs
docker-compose logs -f

# Scale services
docker-compose up -d --scale backend=3
```

### AWS Deployment
```bash
# Deploy to AWS EC2 with automated script
./deploy-aws.sh production

# Or follow manual deployment guide
# See docs/AWS.md for detailed instructions
```

### Environment Variables
Key configuration options:

| Variable | Description | Default |
|----------|-------------|---------|
| `DEBUG` | Enable debug mode | `False` |
| `SECRET_KEY` | Django secret key | *Required* |
| `DB_NAME` | Database name | `shortrent` |
| `DB_HOST` | Database host | `localhost` |
| `ALLOWED_HOSTS` | Allowed hostnames | `localhost` |
| `FRONTEND_URLS` | CORS allowed origins | `http://localhost:3000` |

---

## 🧪 Testing

### Testing
- 🧪 **[Manual E2E Tests](docs/MANUAL_TESTS.md)** - Complete end-to-end testing (35 scenarios passed)
- 📋 **[API Testing](http://localhost/swagger/)** - Interactive API testing via Swagger

### Backend Tests
```bash
# Run all tests
pytest

# Run specific test categories
pytest apps/analytics/tests/
pytest apps/bookings/tests/
pytest apps/listings/tests/
pytest apps/reviews/tests/
pytest apps/reference/tests/
pytest apps/verification/tests/
pytest apps/users/tests/

# Coverage report
pytest --cov=apps --cov-report=html
```


---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards
- **Backend**: Follow PEP 8, use type hints, write docstrings
- **Frontend**: Use ESLint configuration, write component tests
- **Commits**: Use conventional commit format
- **Tests**: Maintain >90% code coverage

---

## 📊 Project Stats

<div align="center">

![Lines of Code](https://img.shields.io/tokei/lines/github/your-username/shortrent?style=flat-square)
![GitHub repo size](https://img.shields.io/github/repo-size/your-username/shortrent?style=flat-square)
![GitHub last commit](https://img.shields.io/github/last-commit/your-username/shortrent?style=flat-square)
![GitHub issues](https://img.shields.io/github/issues/your-username/shortrent?style=flat-square)
![GitHub pull requests](https://img.shields.io/github/issues-pr/your-username/shortrent?style=flat-square)

</div>

---

## 🌟 Roadmap

### Version 2.0 (Q4 2025)
- [ ] **Real-time Chat** - WebSocket-based messaging between users
- [ ] **Payment Integration** - Stripe/PayPal payment processing
- [ ] **Mobile App** - React Native mobile application  
- [ ] **Map Integration** - Interactive property location maps
- [ ] **Advanced Analytics** - Revenue tracking and insights

### Version 2.1 (Q1 2026)
- [ ] **Multi-language** - Internationalization support
- [ ] **Push Notifications** - Real-time booking updates
- [ ] **Calendar Sync** - Integration with external calendars
- [ ] **Social Features** - User profiles and social sharing

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Django REST Framework** - Powerful toolkit for building Web APIs
- **React Team** - Revolutionary frontend library
- **PostgreSQL** - Advanced open source database
- **Docker** - Containerization platform
- **Tailwind CSS** - Utility-first CSS framework

---

<div align="center">

**Made with ❤️ for the developer community**

[⭐ Star this repo](https://github.com/your-username/shortrent) • [🐛 Report Bug](https://github.com/your-username/shortrent/issues) • [💡 Request Feature](https://github.com/your-username/shortrent/issues)

---

*If this project helped you, please consider giving it a ⭐ star on GitHub!*

</div>