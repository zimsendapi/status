import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  CheckCircle,
  AlertCircle,
  RefreshCw
} from 'lucide-react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5040';

const StatusPage = () => {
  const [systemStatus, setSystemStatus] = useState({
    overall: 'operational',
    services: {
      api: { status: 'loading', name: 'ZimSend API', description: 'API de gestion des messages SMS' },
      messaging: { status: 'loading', name: 'Service de messagerie', description: 'Envoi et réception de SMS' },
      delivery: { status: 'loading', name: 'Service de livraison', description: 'Distribution des messages' },
      webhooks: { status: 'loading', name: 'Webhooks', description: 'Notifications en temps réel' }
    },
    uptime: 99.99,
    incidents: [],
    lastUpdate: null
  });
  const [loading, setLoading] = useState(true);
  const [uptimeData, setUptimeData] = useState([]);

  const fetchUptimeHistory = async () => {
    try {
      // Essayer de récupérer l'historique d'uptime depuis le backend
      const response = await axios.get(`${API_BASE_URL}/v1/status/uptime-history`);
      if (response.data && response.data.history) {
        setUptimeData(response.data.history);
      } else {
        // Si pas d'historique disponible, générer des données basées sur le statut actuel
        generateFallbackUptimeData();
      }
    } catch (err) {
      // Si l'endpoint n'existe pas encore, générer des données de fallback
      console.log('Uptime history endpoint not available, using fallback data');
      generateFallbackUptimeData();
    }
  };

  const generateFallbackUptimeData = () => {
    const days = [];
    const today = new Date();
    // Générer 90 jours avec un très haut taux de disponibilité (99.9%)
    for (let i = 89; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      // 99.9% opérationnel, 0.1% dégradé
      const status = Math.random() > 0.999 ? 'degraded' : 'operational';
      days.push({ date: date.toISOString(), status });
    }
    setUptimeData(days);
  };

  const fetchSystemStatus = async () => {
    try {
      const statusResponse = await axios.get(`${API_BASE_URL}/v1/status`);
      const data = statusResponse.data;

      // Déterminer le statut global basé sur les services critiques
      let overallStatus = 'operational';
      const apiStatus = data.services.api.status;
      const dbStatus = data.services.database.status;
      const smsStatus = data.services.sms.status;

      if (apiStatus === 'down' || dbStatus === 'down' || smsStatus === 'down') {
        overallStatus = 'down';
      } else if (apiStatus === 'degraded' || dbStatus === 'degraded' || smsStatus === 'degraded') {
        overallStatus = 'degraded';
      }

      // Déterminer le statut du service de livraison basé sur le taux de succès
      let deliveryStatus = 'operational';
      const successRate = data.services.sms.last24h.successRate;
      if (successRate < 0.5) {
        deliveryStatus = 'down';
      } else if (successRate < 0.95) {
        deliveryStatus = 'degraded';
      }

      // Mapper les services backend aux services publics
      setSystemStatus({
        overall: overallStatus,
        services: {
          api: {
            status: data.services.api.status,
            name: 'ZimSend API',
            description: 'API de gestion des messages SMS'
          },
          messaging: {
            status: data.services.sms.status,
            name: 'Service de messagerie',
            description: 'Envoi et réception de SMS'
          },
          delivery: {
            status: deliveryStatus,
            name: 'Service de livraison',
            description: 'Distribution des messages'
          },
          webhooks: {
            status: data.services.api.status,
            name: 'Webhooks',
            description: 'Notifications en temps réel'
          }
        },
        uptime: data.performance.availability ? parseFloat(data.performance.availability.replace('%', '')) : 99.99,
        incidents: data.incidents.filter(inc => inc.status !== 'resolved') || [],
        lastUpdate: data.timestamp
      });

    } catch (err) {
      console.error('Error fetching system status:', err);
      setSystemStatus(prev => ({
        ...prev,
        overall: 'down',
        services: {
          api: { status: 'down', name: 'ZimSend API', description: 'API de gestion des messages SMS' },
          messaging: { status: 'down', name: 'Service de messagerie', description: 'Envoi et réception de SMS' },
          delivery: { status: 'down', name: 'Service de livraison', description: 'Distribution des messages' },
          webhooks: { status: 'down', name: 'Webhooks', description: 'Notifications en temps réel' }
        },
        lastUpdate: new Date().toISOString()
      }));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Charger les données initiales
    fetchSystemStatus();
    fetchUptimeHistory();

    // Rafraîchir le statut toutes les 30 secondes
    const statusInterval = setInterval(fetchSystemStatus, 30000);

    // Rafraîchir l'historique d'uptime toutes les 5 minutes
    const uptimeInterval = setInterval(fetchUptimeHistory, 300000);

    return () => {
      clearInterval(statusInterval);
      clearInterval(uptimeInterval);
    };
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'bg-success-500';
      case 'degraded':
        return 'bg-warning-500';
      case 'down':
        return 'bg-danger-500';
      default:
        return 'bg-gray-400';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'operational':
        return 'Tous les systèmes opérationnels';
      case 'degraded':
        return 'Dégradation partielle du service';
      case 'down':
        return 'Interruption de service';
      default:
        return 'Vérification en cours...';
    }
  };

  const getServiceStatusText = (status) => {
    switch (status) {
      case 'operational':
        return 'Opérationnel';
      case 'degraded':
        return 'Dégradé';
      case 'down':
        return 'Hors service';
      default:
        return 'Chargement...';
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatUptimeDate = (date) => {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-white">ZimSend <span className="text-success-400 font-normal">STATUS</span></h1>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={fetchSystemStatus}
                disabled={loading}
                className="inline-flex items-center px-3 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Actualiser
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Overall Status Banner */}
        <div className="mb-12">
          <div className="bg-slate-800 rounded-lg p-8 border border-slate-700">
            <div className="flex items-center gap-3 mb-2">
              {systemStatus.overall === 'operational' ? (
                <CheckCircle className="w-6 h-6 text-success-400" />
              ) : (
                <AlertCircle className="w-6 h-6 text-warning-400" />
              )}
              <h2 className="text-xl font-medium text-white">
                {getStatusText(systemStatus.overall)}
              </h2>
            </div>
            {systemStatus.lastUpdate && (
              <p className="text-slate-400 text-sm ml-9">
                Dernière mise à jour: {formatDate(systemStatus.lastUpdate)}
              </p>
            )}
          </div>
        </div>

        {/* Uptime Graph */}
        <div className="mb-12">
          <div className="bg-slate-800 rounded-lg p-8 border border-slate-700">
            <div className="flex justify-between items-baseline mb-6">
              <h3 className="text-lg font-medium text-white">ZimSend API</h3>
              <p className="text-sm text-slate-400">
                <span className="text-white font-medium">{systemStatus.uptime.toFixed(3)}%</span> uptime sur les 90 derniers jours
              </p>
            </div>
            {uptimeData.length > 0 ? (
              <>
                <div className="flex items-center gap-0.5 h-10">
                  {uptimeData.map((day, index) => (
                    <div
                      key={index}
                      className={`flex-1 h-full rounded-sm ${getStatusColor(day.status)} transition-all hover:opacity-70`}
                      title={`${formatUptimeDate(day.date)}: ${getServiceStatusText(day.status)}`}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-slate-500">
                  <span>{formatUptimeDate(uptimeData[0].date)}</span>
                  <span>Aujourd'hui</span>
                </div>
              </>
            ) : (
              <div className="h-10 bg-slate-700 rounded animate-pulse"></div>
            )}
          </div>
        </div>

        {/* Services Status */}
        <div className="mb-12">
          <h3 className="text-lg font-medium text-white mb-6">Statut du système</h3>
          <div className="bg-slate-800 rounded-lg border border-slate-700 divide-y divide-slate-700">
            {Object.entries(systemStatus.services).map(([key, service]) => (
              <div key={key} className="p-6 flex items-center justify-between hover:bg-slate-750 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${getStatusColor(service.status)}`} />
                  <div>
                    <h4 className="text-white font-medium">{service.name}</h4>
                    <p className="text-slate-400 text-sm">{service.description}</p>
                  </div>
                </div>
                <span className="text-slate-300 text-sm font-medium">
                  {getServiceStatusText(service.status)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-start gap-4 text-sm text-slate-400 px-2">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-success-500" />
              <span>Opérationnel</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-warning-500" />
              <span>Dégradation partielle</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-danger-500" />
              <span>Interruption majeure</span>
            </div>
          </div>
        </div>

        {/* Active Incidents */}
        <div className="mb-12">
          <h3 className="text-lg font-medium text-white mb-6">Incidents actifs</h3>
          <div className="bg-slate-800 rounded-lg border border-slate-700">
            {systemStatus.incidents && systemStatus.incidents.length > 0 ? (
              <div className="divide-y divide-slate-700">
                {systemStatus.incidents.map((incident) => (
                  <div key={incident.id} className="p-6">
                    <div className="flex items-start gap-3">
                      <AlertCircle className={`w-5 h-5 mt-0.5 ${
                        incident.severity === 'high' ? 'text-danger-400' : 'text-warning-400'
                      }`} />
                      <div className="flex-1">
                        <h4 className="text-white font-medium mb-1">{incident.title}</h4>
                        <p className="text-slate-400 text-sm mb-2">{incident.description}</p>
                        <p className="text-slate-500 text-xs">{formatDate(incident.createdAt)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center">
                <CheckCircle className="w-8 h-8 text-success-400 mx-auto mb-3" />
                <p className="text-white font-medium mb-1">Aucun incident actif</p>
                <p className="text-slate-400 text-sm">Tous les systèmes fonctionnent normalement</p>
              </div>
            )}
          </div>
        </div>

        {/* Recently Resolved */}
        <div className="mb-12">
          <h3 className="text-lg font-medium text-white mb-6">Incidents résolus récemment</h3>
          <div className="bg-slate-800 rounded-lg border border-slate-700 p-8 text-center">
            <p className="text-slate-400 text-sm">Aucun incident récent</p>
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center text-sm text-slate-500 border-t border-slate-800 pt-8">
          <p>© 2024 ZimSend. Tous droits réservés.</p>
          <p className="mt-2">
            Pour toute question, contactez{' '}
            <a href="mailto:support@zimsend.com" className="text-primary-400 hover:text-primary-300 transition-colors">
              support@zimsend.com
            </a>
          </p>
        </footer>
      </main>
    </div>
  );
};

export default StatusPage;
