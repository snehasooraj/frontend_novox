import React from 'react';
import StatsGrid from './StatsGrid';
import LowerContent from './LowerContent';

const MainContent = ({ activeTab, employees = [], setExternalApprovals }) => {
  const simulateExternalImage = () => {
    if(setExternalApprovals) {
      setExternalApprovals(prev => [...prev, {
        id: 'ext-' + Date.now(),
        url: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        title: 'Location Map Screenshot',
        source: 'Google Maps Integration'
      }]);
    }
  };

  return (
    <div className="p-[24px] flex flex-col gap-[24px] w-full">
      <div className="flex justify-end mb-[-10px]">
        <button 
          onClick={simulateExternalImage} 
          className="text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-200 px-3 py-1.5 rounded-full hover:bg-blue-100 hover:text-blue-800 transition-colors shadow-sm"
          title="Simulate incoming external image (e.g. from Google Maps)"
        >
          + Simulate Incoming Map Image (Dev Tool)
        </button>
      </div>
      <StatsGrid />
      <LowerContent employees={employees} />
    </div>
  );
};

export default MainContent;
