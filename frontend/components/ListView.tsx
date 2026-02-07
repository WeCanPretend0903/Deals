import React, { useState } from 'react';
import { DealFeatureCollection } from '../types';
import DealCard from './DealCard';
import { Loader2, RefreshCw, MapPin } from 'lucide-react';
import { translations, Language } from '../i18n';

interface ListViewProps {
  data: DealFeatureCollection | null;
  isLoading: boolean;
  onRefresh: () => void;
  locationError: string | null;
  language: Language;
}

const ListView: React.FC<ListViewProps> = ({ data, isLoading, onRefresh, locationError, language }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const t = translations[language];

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  };

  if (locationError) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-500">
        <MapPin size={48} className="mb-4 text-slate-300" />
        <p>{locationError}</p>
        <button 
          onClick={handleManualRefresh}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium"
        >
          {t.tryAgain}
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full overflow-y-auto bg-slate-50 px-4 pt-4 pb-24 no-scrollbar">
      {/* Pull to refresh simulation header */}
      <div className="flex justify-center mb-4">
        <button 
          onClick={handleManualRefresh}
          disabled={isLoading || isRefreshing}
          className="flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full"
        >
          {(isLoading || isRefreshing) ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <RefreshCw size={14} />
          )}
          {isRefreshing ? t.refreshing : t.pullToRefresh}
        </button>
      </div>

      {!data && isLoading && (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 size={32} className="animate-spin text-indigo-500 mb-2" />
          <p className="text-sm text-slate-400">{t.findingDeals}</p>
        </div>
      )}

      <div className="flex flex-col pb-4">
        {data?.features.map((deal) => (
          <DealCard key={deal.properties.id} deal={deal} />
        ))}
      </div>

      {data && data.features.length === 0 && (
        <div className="text-center py-20 text-slate-400">
          {t.noDeals}
        </div>
      )}
    </div>
  );
};

export default ListView;