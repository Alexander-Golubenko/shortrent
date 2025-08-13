# 🚀 Deployment Guide for ShortRent

**Comprehensive deployment instructions for local development and AWS production environments**  
*Docker • Nginx • PostgreSQL • SSL • AWS EC2*

---

## 📦 Overview

This document provides a step-by-step deployment strategy for the **ShortRent** project, both in local and cloud environments.

---

## 🧪 Local Development (Docker)

### 🧰 Prerequisites
- Docker & Docker Compose installed
- `.env` file configured (you can copy from `.env.example`)

### ▶️ Launch in Development Mode
```bash
# Clone the repository
git clone https://github.com/your-username/shortrent.git
cd shortrent

# Copy example environment variables
cp .env.example .env

# Start containers
docker-compose up --build

# Open in browser
http://localhost
```

> 💡 Nginx routes frontend, backend, and admin from the same domain.

### ✅ What’s Included
- Frontend: `http://localhost`
- Admin panel: `http://localhost/admin/`
- Swagger UI: `http://localhost/swagger/`

---

## ☁️ AWS EC2 Production Deployment

A real-world deployment using **Docker Compose**, **Nginx reverse proxy**, and **Let's Encrypt SSL**.

### 🧰 Prerequisites
- AWS EC2 instance (Ubuntu 22.04 recommended)
- Domain name (e.g., `shortrent.site`)
- SSH access to the instance
- Docker and Docker Compose installed on server

### 📁 Folder Structure
```
/opt/shortrent/
├── backend/
├── frontend/
├── .env.production
├── docker-compose.prod.yml
├── nginx/
│   ├── default.conf
│   └── ssl/
├── certbot/
└── deploy-aws.sh
```

### ⚙️ Environment Variables (`.env.production`)
```env
DEBUG=False
ALLOWED_HOSTS=shortrent.site
SESSION_COOKIE_SECURE=True
CSRF_COOKIE_SECURE=True
```

### 🚀 Deployment Steps
```bash
ssh ubuntu@your-ec2-ip
chmod +x deploy-aws.sh
./deploy-aws.sh production
```

> ✅ Your app is now live at `https://shortrent.site`

---

## 🛡 SSL with Let’s Encrypt (Certbot)
```yaml
certbot:
  image: certbot/certbot
  volumes:
    - ./certbot:/etc/letsencrypt
    - ./nginx/ssl:/var/www/certbot
  entrypoint: "/bin/sh -c '
    certbot certonly --webroot \
      --webroot-path=/var/www/certbot \
      --email admin@shortrent.site \
      --agree-tos \
      --no-eff-email \
      -d shortrent.site'"
```

> 📌 Ensure Nginx is preconfigured to serve `/.well-known/acme-challenge` before running Certbot.

---

## 🔗 Access URLs

### Local Development
- [http://localhost](http://localhost)
- [http://localhost/admin/](http://localhost/admin/)
- [http://localhost/swagger/](http://localhost/swagger/)

### AWS Production
- [https://shortrent.site](https://shortrent.site)
- [https://shortrent.site/admin/](https://shortrent.site/admin/)
- [https://shortrent.site/swagger/](https://shortrent.site/swagger/)

---

## 📄 Notes & Best Practices

### 🔐 Security
- Use `DEBUG=False`
- Secure `SECRET_KEY`
- Harden `CORS` and `CSRF`

### 💾 Backups
- Use `pg_dump`
- Sync `/media/` to external storage or S3

### 🧼 Cleanup
```bash
docker-compose -f docker-compose.prod.yml down
docker volume prune
```

---

## ✅ Final Checklist

- [x] Docker containers run properly
- [x] HTTPS via Let's Encrypt works
- [x] Admin panel accessible
- [x] API & Swagger UI available
- [x] EC2 ports (80, 443) open
- [x] Environment variables loaded
- [x] Secure cookies & CSRF enforced

---

## 🎉 ShortRent is now production-ready on AWS!