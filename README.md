# ZimSend Status Page

Page de statut officielle pour le système ZimSend - Surveillez l'état de nos services SMS en temps réel.

## 🚀 Fonctionnalités

- **Statut en temps réel** : Surveillance continue de tous les services
- **Interface moderne** : Design professionnel avec Tailwind CSS
- **Métriques détaillées** : API, base de données, files SMS, appareils
- **Actualisation automatique** : Mise à jour toutes les 30 secondes
- **Responsive** : Optimisé pour mobile et desktop

## 🛠️ Technologies

- **React 18** avec Vite
- **Tailwind CSS** pour le styling
- **Lucide React** pour les icônes
- **Axios** pour les appels API

## 📦 Installation

```bash
# Installer les dépendances
npm install

# Démarrer en mode développement
npm run dev

# Build pour la production
npm run build
```

## ⚙️ Configuration

Créez un fichier `.env` à la racine du projet :

```env
VITE_API_URL=http://localhost:5040
VITE_APP_NAME=ZimSend Status
VITE_APP_VERSION=1.0.0
```

## 🔗 Endpoints utilisés

- `GET /health` - Statut basique du serveur
- `GET /v1/dashboard/profile` - Statistiques utilisateur (nécessite auth)

## 🎨 Personnalisation

Le design utilise un système de couleurs cohérent :
- **Success** : Vert pour les statuts opérationnels
- **Warning** : Orange pour les statuts dégradés  
- **Danger** : Rouge pour les statuts hors service
- **Primary** : Bleu pour les éléments principaux

## 📱 Responsive Design

La page s'adapte automatiquement à toutes les tailles d'écran :
- Mobile : Layout en colonne unique
- Tablet : Grille 2 colonnes
- Desktop : Grille 3 colonnes

## 🔄 Actualisation

- **Automatique** : Toutes les 30 secondes
- **Manuelle** : Bouton "Actualiser" dans l'en-tête
- **Indicateur visuel** : Animation de chargement pendant les requêtes

## 📊 Métriques affichées

### Services principaux
- **API** : Statut, uptime, version
- **Base de données** : Connexion, type, latence
- **File SMS** : Messages en attente, en cours, livrés
- **Appareils** : Total, connectés, déconnectés
- **Utilisateurs** : Total, actifs, croissance
- **Performance** : Temps de réponse, disponibilité, charge CPU

### Incidents
- Historique des incidents récents
- Statut de résolution
- Timestamps des événements

## 🚀 Déploiement

```bash
# Build de production
npm run build

# Les fichiers sont générés dans le dossier 'dist'
# Déployez le contenu de 'dist' sur votre serveur web
```

## 📄 Licence

MIT License - Voir le fichier LICENSE pour plus de détails.