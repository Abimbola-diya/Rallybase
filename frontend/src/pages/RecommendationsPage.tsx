import React from 'react';
import { useNavigate } from 'react-router-dom';
import { RecommendationsStudio } from '../components/discovery/RecommendationsStudio';

export const RecommendationsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="w-full max-w-5xl mx-auto py-2 sm:py-4">
      <RecommendationsStudio mode="page" onClose={() => navigate('/discover')} />
    </div>
  );
};
