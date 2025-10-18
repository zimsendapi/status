#!/bin/bash

# Script de test pour vérifier que le site de statut ZimSend fonctionne correctement

echo "🧪 Test du site de statut ZimSend"
echo "================================"

# Test 1: Vérifier que le backend répond
echo "1. Test de l'API backend..."
BACKEND_RESPONSE=$(curl -s -w "%{http_code}" http://localhost:5040/health -o /dev/null)
if [ "$BACKEND_RESPONSE" = "200" ]; then
    echo "   ✅ Backend API: OK (HTTP $BACKEND_RESPONSE)"
else
    echo "   ❌ Backend API: ERREUR (HTTP $BACKEND_RESPONSE)"
    exit 1
fi

# Test 2: Vérifier l'endpoint de statut
echo "2. Test de l'endpoint de statut..."
STATUS_RESPONSE=$(curl -s -w "%{http_code}" http://localhost:5040/v1/status -o /dev/null)
if [ "$STATUS_RESPONSE" = "200" ]; then
    echo "   ✅ Endpoint /v1/status: OK (HTTP $STATUS_RESPONSE)"
else
    echo "   ❌ Endpoint /v1/status: ERREUR (HTTP $STATUS_RESPONSE)"
    exit 1
fi

# Test 3: Vérifier que le frontend répond
echo "3. Test du site de statut frontend..."
FRONTEND_RESPONSE=$(curl -s -w "%{http_code}" http://localhost:5173 -o /dev/null)
if [ "$FRONTEND_RESPONSE" = "200" ]; then
    echo "   ✅ Site de statut: OK (HTTP $FRONTEND_RESPONSE)"
else
    echo "   ❌ Site de statut: ERREUR (HTTP $FRONTEND_RESPONSE)"
    exit 1
fi

# Test 4: Vérifier les données de l'API
echo "4. Test des données de l'API..."
API_DATA=$(curl -s http://localhost:5040/v1/status | jq -r '.status')
if [ "$API_DATA" = "operational" ]; then
    echo "   ✅ Données API: Système opérationnel"
else
    echo "   ⚠️  Données API: Statut = $API_DATA"
fi

echo ""
echo "🎉 Tous les tests sont passés avec succès !"
echo ""
echo "📊 URLs disponibles:"
echo "   - Site de statut: http://localhost:5173"
echo "   - API backend: http://localhost:5040"
echo "   - Endpoint de statut: http://localhost:5040/v1/status"
echo ""
echo "✨ Le site de statut ZimSend est prêt à être utilisé !"
