import React, { useState, useEffect, useCallback } from 'react';
import { ViewMode, LocationState, DealFeatureCollection } from './types';
import { fetchDeals } from './services/mockDataService';
import ListView from './components/ListView';
import MapView from './components/MapView';
import AuthModal from './components/AuthModal';
import { Map, List, Navigation, UserCircle, LogOut, Settings, User, Plus, Globe, Tag } from 'lucide-react';
import { translations, Language } from './i18n';
import AddDealModal from './components/AddDealModal';

const App: React.FC = () => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isAddDealOpen, setIsAddDealOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null); // Ideally use a proper User type
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [deals, setDeals] = useState<DealFeatureCollection | null>(null);
  const [loadingDeals, setLoadingDeals] = useState(false);
  const [language, setLanguage] = useState<Language>('en');
  
  const t = translations[language];

  const [location, setLocation] = useState<LocationState>({
    coords: null,
    error: null,
    loading: true,
  });

  // Request location on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation(prev => ({ ...prev, error: t.geolocationError, loading: false }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          error: null,
          loading: false,
        });
      },
      (error) => {
        let errorMessage = t.unableRetrieve;
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage = t.permissionDenied;
        }
        setLocation({ coords: null, error: errorMessage, loading: false });
      }
    );
  }, [language]); // Re-run if language changes to update error messages

  // Fetch deals when location is available
  const loadDeals = useCallback(async () => {
    if (!location.coords) return;
    
    setLoadingDeals(true);
    try {
      const data = await fetchDeals(location.coords.latitude, location.coords.longitude);
      setDeals(data);
    } catch (err) {
      console.error("Failed to load deals", err);
    } finally {
      setLoadingDeals(false);
    }
  }, [location.coords]);


  useEffect(() => {
    if (location.coords) {
      loadDeals();
    }
  }, [location.coords, loadDeals]);

  const handleLogout = () => {
    setCurrentUser(null);
    setIsProfileMenuOpen(false);
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-50 relative overflow-hidden">
      
      {/* Header */}
      <header className="px-4 py-3 bg-white shadow-sm z-20 flex justify-between items-center">
        <div className="flex items-center gap-2 text-indigo-600">
          <Tag size={20} className="fill-current -rotate-45" />
          <h1 className="text-xl font-extrabold tracking-tight">{t.appTitle}</h1>
        </div>

        <div className="flex items-center gap-2">
          {/* Language Toggle */}
          <button 
            onClick={() => setLanguage(l => l === 'en' ? 'zh' : 'en')}
            className="p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors flex items-center gap-1 text-xs font-bold"
            title={t.language}
          >
            <Globe size={18} />
            {language.toUpperCase()}
          </button>

          {/* Business Add Deal (Desktop/Tablet) */}
          {currentUser && (
             <button 
               onClick={() => setIsAddDealOpen(true)}
               className="hidden md:flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-full text-sm font-medium transition-colors"
             >
               <Plus size={16} />
               {t.addDeal}
             </button>
          )}

          {/* Toggle Switch - Mobile Only */}
          <div className="bg-slate-100 p-1 rounded-lg flex items-center relative md:hidden">
             {/* Animated Background Indicator */}
             <div 
               className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white rounded-md shadow-sm transition-transform duration-300 ease-out ${
                 viewMode === 'map' ? 'translate-x-[calc(100%+4px)]' : 'translate-x-1'
               }`}
             />
             
             <button
               onClick={() => setViewMode('list')}
               className={`relative z-10 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                 viewMode === 'list' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               <List size={16} />
             </button>
             
             <button
               onClick={() => setViewMode('map')}
               className={`relative z-10 flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                 viewMode === 'map' ? 'text-indigo-600' : 'text-slate-500 hover:text-slate-700'
               }`}
             >
               <Map size={16} />
             </button>
          </div>

          {/* Business Login Button */}
          <div className="relative">
            <button 
              onClick={() => !currentUser ? setIsAuthOpen(true) : setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="ml-2 p-2 hover:bg-slate-100 rounded-full text-slate-600 transition-colors"
              title={currentUser ? t.accountInfo : t.businessLogin}
            >
               {currentUser ? (
                 <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                   {currentUser.storeName[0].toUpperCase()}
                 </div>
               ) : (
                 <UserCircle size={24} />
               )}
            </button>

            {/* Dropdown Menu */}
            {isProfileMenuOpen && currentUser && (
              <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-100 py-1 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-sm font-bold text-slate-800 truncate">{currentUser.storeName}</p>
                  <p className="text-xs text-slate-500">{t.businessPortal}</p>
                </div>
                
                <button 
                  onClick={() => { setIsAddDealOpen(true); setIsProfileMenuOpen(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-indigo-600 hover:bg-slate-50 flex items-center gap-2 md:hidden"
                >
                  <Plus size={16} />
                  <span>{t.addDeal}</span>
                </button>
                
                <button 
                  onClick={() => alert("Account Info - Coming Soon")}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <User size={16} />
                  <span>{t.accountInfo}</span>
                </button>
                
                <button 
                  onClick={() => alert("Settings - Coming Soon")}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-2"
                >
                  <Settings size={16} />
                  <span>{t.settings}</span>
                </button>
                
                <div className="border-t border-slate-100 my-1"></div>
                
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                >
                  <LogOut size={16} />
                  <span>{t.logout}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area - Split View on Tablet/Desktop, Layered on Mobile */}
      <main className="flex-1 relative md:flex md:flex-row overflow-hidden">
        {/* ListView: Full screen on mobile (if active), Sidebar on tablet */}
        <div className={`
          absolute inset-0 transition-opacity duration-300 bg-slate-50
          md:static md:w-[400px] md:border-r md:border-slate-200 md:opacity-100 md:pointer-events-auto md:z-auto
          ${viewMode === 'list' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}
        `}>
          <ListView 
            data={deals} 
            isLoading={loadingDeals || location.loading} 
            onRefresh={loadDeals}
            locationError={location.error}
            language={language}
          />
        </div>
        
        {/* MapView: Full screen on mobile (if active), Main content on tablet */}
        <div className={`
          absolute inset-0 transition-opacity duration-300
          md:static md:flex-1 md:opacity-100 md:pointer-events-auto md:z-auto
          ${viewMode === 'map' ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}
        `}>
          <MapView 
            data={deals} 
            userLocation={location.coords} 
            language={language}
          />
        </div>
      </main>

      {/* Permission Warning Overlay (if no error but still loading slow or denied initially) */}
      {!location.coords && !location.loading && location.error && (
        <div className="absolute inset-x-0 bottom-0 bg-rose-50 border-t border-rose-200 p-4 z-50">
          <p className="text-sm text-rose-700 text-center font-medium">
            {location.error}
          </p>
        </div>
      )}

      {/* Auth Modal */}
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => setCurrentUser(user)}
      />

      <AddDealModal 
        isOpen={isAddDealOpen}
        onClose={() => setIsAddDealOpen(false)}
        currentUser={currentUser}
        userLocation={location.coords}
        onSuccess={loadDeals}
        language={language}
      />
    </div>
  );
};

export default App;