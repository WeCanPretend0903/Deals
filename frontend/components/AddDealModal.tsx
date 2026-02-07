import React, { useState } from 'react';
import { X, Tag, DollarSign, MapPin } from 'lucide-react';
import { translations, Language } from '../i18n';

interface AddDealModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: any;
  userLocation: { latitude: number; longitude: number } | null;
  onSuccess: () => void;
  language: Language;
}

const AddDealModal: React.FC<AddDealModalProps> = ({ 
  isOpen, onClose, currentUser, userLocation, onSuccess, language 
}) => {
  const [description, setDescription] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const t = translations[language];

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userLocation) {
        alert(t.locationError);
        return;
    }
    
    setLoading(true);

    try {
      const response = await fetch(`https://${window.location.hostname}:5001/deals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: currentUser.businessId || currentUser.id, // Handle both cases just in case
          itemDescription: description,
          originalPrice: parseFloat(originalPrice),
          discountedPrice: parseFloat(discountedPrice),
          latitude: userLocation.latitude,
          longitude: userLocation.longitude
        }),
      });

      if (!response.ok) throw new Error('Failed');

      alert(t.dealPosted);
      onSuccess();
      onClose();
      setDescription('');
      setOriginalPrice('');
      setDiscountedPrice('');
    } catch (error) {
      alert(t.dealError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-2xl w-full max-w-sm shadow-xl p-6 animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Tag className="text-indigo-600" />
            {t.addDeal}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              {t.itemDescription}
            </label>
            <input 
              type="text" 
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
              value={description}
              onChange={e => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.originalPrice}
              </label>
              <div className="relative">
                <DollarSign size={16} className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="number" 
                  step="0.01"
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={originalPrice}
                  onChange={e => setOriginalPrice(e.target.value)}
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                {t.discountedPrice}
              </label>
              <div className="relative">
                <DollarSign size={16} className="absolute left-3 top-3 text-slate-400" />
                <input 
                  type="number"
                  step="0.01" 
                  required
                  className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                  value={discountedPrice}
                  onChange={e => setDiscountedPrice(e.target.value)}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-lg shadow-indigo-200 transition-all mt-4"
          >
            {loading ? t.processing : t.postDeal}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddDealModal;
