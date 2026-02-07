import React from 'react';
import { DealFeature } from '../types';
import { MapPin, Clock, Tag } from 'lucide-react';

interface DealCardProps {
  deal: DealFeature;
}

const DealCard: React.FC<DealCardProps> = ({ deal }) => {
  const { properties } = deal;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mb-4 active:scale-[0.98] transition-transform duration-200">
      <div className="relative h-32 w-full">
        <img 
          src={properties.imageUrl} 
          alt={properties.storeName} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-rose-500 text-white text-xs font-bold px-2 py-1 rounded-full shadow-md">
          {properties.discountPercentage}% OFF
        </div>
      </div>
      
      <div className="p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-lg font-bold text-slate-800">{properties.storeName}</h3>
          <div className="flex flex-col items-end">
             <span className="text-sm text-slate-400 line-through">${properties.originalPrice}</span>
             <span className="text-lg font-bold text-rose-600">${properties.discountedPrice}</span>
          </div>
        </div>
        
        <p className="text-slate-600 text-sm mb-3">{properties.itemDescription}</p>
        
        <div className="flex items-center gap-3 text-xs text-slate-500 border-t border-slate-100 pt-3">
          <div className="flex items-center gap-1">
            <Clock size={14} />
            <span>{properties.expiresIn}</span>
          </div>
          <div className="flex items-center gap-1">
            <Tag size={14} />
            <span className="capitalize">{properties.category}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DealCard;