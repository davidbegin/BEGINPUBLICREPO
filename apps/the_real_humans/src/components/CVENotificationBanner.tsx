import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';

interface CVENotification {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  publishedDate: string;
  affectedPackages?: string[];
}

export function CVENotificationBanner() {
  const [dismissed, setDismissed] = useState<string[]>(() => {
    const stored = localStorage.getItem('dismissedCVEs');
    return stored ? JSON.parse(stored) : [];
  });

  const { data: notifications } = useQuery<CVENotification[]>({
    queryKey: ['cve-notifications'],
    queryFn: async () => {
      const response = await fetch(`${import.meta.env.ZE_PUBLIC_PUBLIC_API_URL}/api/security/cve-notifications`, {
        credentials: 'include',
      });
      if (!response.ok) {
        return [];
      }
      return response.json();
    },
    refetchInterval: 1000 * 60 * 30,
    staleTime: 1000 * 60 * 15,
  });

  const handleDismiss = (id: string) => {
    const newDismissed = [...dismissed, id];
    setDismissed(newDismissed);
    localStorage.setItem('dismissedCVEs', JSON.stringify(newDismissed));
  };

  const activeNotifications = notifications?.filter((n) => !dismissed.includes(n.id)) || [];

  if (activeNotifications.length === 0) {
    return null;
  }

  const getSeverityColor = (severity: CVENotification['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-600';
      case 'high':
        return 'bg-orange-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-2">
        {activeNotifications.map((notification) => (
          <div
            key={notification.id}
            className={`${getSeverityColor(notification.severity)} text-white rounded-lg shadow-lg p-4 pointer-events-auto animate-slide-down`}
            role="alert"
            aria-live="assertive"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold uppercase text-xs tracking-wider">
                    Security Alert - {notification.severity}
                  </span>
                  <span className="text-xs opacity-90">
                    {new Date(notification.publishedDate).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-semibold text-sm mb-1">{notification.title}</h3>
                <p className="text-sm opacity-95 mb-2">{notification.description}</p>
                {notification.affectedPackages && notification.affectedPackages.length > 0 && (
                  <div className="text-xs opacity-90">
                    Affected packages: {notification.affectedPackages.join(', ')}
                  </div>
                )}
                <p className="text-xs mt-2 opacity-90">
                  Please review your dependencies and follow best security practices.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDismiss(notification.id)}
                className="ml-4 flex-shrink-0 inline-flex text-white hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-white rounded"
                aria-label="Dismiss notification"
              >
                <svg
                  className="h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
