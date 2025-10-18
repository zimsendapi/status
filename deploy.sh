#!/bin/bash

# Script de déploiement pour le site de statut ZimSend
# Usage: ./deploy-status.sh [environment]

set -e

ENVIRONMENT=${1:-production}
PROJECT_ROOT="/Users/abedzim/Documents/Devs/sms-gateway"
STATUS_DIR="$PROJECT_ROOT/status"
BUILD_DIR="$STATUS_DIR/dist"

echo "🚀 Déploiement du site de statut ZimSend"
echo "Environment: $ENVIRONMENT"
echo "Build directory: $BUILD_DIR"

# Vérifier que nous sommes dans le bon répertoire
if [ ! -d "$STATUS_DIR" ]; then
    echo "❌ Erreur: Répertoire status non trouvé"
    exit 1
fi

cd "$STATUS_DIR"

# Installer les dépendances si nécessaire
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
fi

# Configuration selon l'environnement
case $ENVIRONMENT in
    "development")
        echo "🔧 Configuration pour le développement"
        export VITE_API_URL="http://localhost:5040"
        ;;
    "staging")
        echo "🔧 Configuration pour le staging"
        export VITE_API_URL="https://api-staging.zimsend.com"
        ;;
    "production")
        echo "🔧 Configuration pour la production"
        export VITE_API_URL="https://api.zimsend.com"
        ;;
    *)
        echo "❌ Environment non reconnu: $ENVIRONMENT"
        echo "Usage: $0 [development|staging|production]"
        exit 1
        ;;
esac

# Build du projet
echo "🏗️  Build du projet..."
npm run build

# Vérifier que le build a réussi
if [ ! -d "$BUILD_DIR" ]; then
    echo "❌ Erreur: Build échoué - dossier dist non trouvé"
    exit 1
fi

echo "✅ Build réussi!"

# Afficher les informations de déploiement
echo ""
echo "📊 Informations de déploiement:"
echo "   - Environment: $ENVIRONMENT"
echo "   - API URL: $VITE_API_URL"
echo "   - Build size: $(du -sh $BUILD_DIR | cut -f1)"
echo "   - Files: $(find $BUILD_DIR -type f | wc -l)"

echo ""
echo "🎯 Prochaines étapes:"
echo "   1. Copier le contenu de $BUILD_DIR vers votre serveur web"
echo "   2. Configurer votre serveur web pour servir les fichiers statiques"
echo "   3. Configurer les en-têtes CORS si nécessaire"
echo "   4. Tester l'accès à la page de statut"

echo ""
echo "🌐 URLs de test:"
echo "   - Local: http://localhost:5173"
echo "   - API: $VITE_API_URL/v1/status"

echo ""
echo "✨ Déploiement terminé avec succès!"
