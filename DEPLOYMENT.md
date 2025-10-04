# GitHub Pages Deployment Guide

## 🚀 Automatic Deployment (Recommended)

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

### Setup Steps:

1. **Push to GitHub:**
   ```bash
   git add .
   git commit -m "Setup GitHub Pages deployment"
   git push origin main
   ```

2. **Enable GitHub Pages:**
   - Go to your repository settings
   - Navigate to "Pages" section
   - Set Source to "GitHub Actions"

3. **Automatic Deployment:**
   - Every push to `main` branch triggers automatic deployment
   - Check the "Actions" tab to monitor deployment progress
   - Your app will be available at: `https://yourusername.github.io/simbiotik/`

## 🔧 Manual Deployment

If you prefer manual deployment:

1. **Build the project:**
   ```bash
   npm run build:gh-pages
   ```

2. **Deploy to gh-pages branch:**
   ```bash
   # Install gh-pages if not already installed
   npm install -g gh-pages
   
   # Deploy
   gh-pages -d dist/simbiotik
   ```

## ✅ What's Configured:

- **Hash Routing:** Configured for GitHub Pages compatibility
- **Base Href:** Set to `/simbiotik/` for proper asset loading
- **404 Handling:** SPA routing support for direct URL access
- **CORS Support:** OpenWeatherMap API calls will work
- **GitHub Actions:** Automated build and deployment workflow

## 🌐 Features That Will Work:

- ✅ **Weather Dashboard:** Real-time weather data and 4-day forecast
- ✅ **Todo Management:** Full CRUD operations with local storage
- ✅ **Routing Map:** Interactive map functionality
- ✅ **Authentication:** Login/logout with route guards
- ✅ **Responsive Design:** Mobile and desktop compatibility

## 🔑 API Key Security:

The OpenWeatherMap API key is currently hardcoded. For production:

1. **GitHub Secrets (Recommended):**
   - Store API key in repository secrets
   - Use environment replacement during build

2. **Environment Variables:**
   - Use Angular environment replacement
   - Configure different keys for dev/prod

## 📱 Access Your App:

Once deployed, your app will be available at:
`https://yourusername.github.io/simbiotik/`

Replace `yourusername` with your actual GitHub username.