import React from 'react';
import { BrandLogoProvider } from './components/intro/BrandBallLogo';
import { WorkspaceApp } from './WorkspaceApp';

export const App: React.FC = () => {
  return (
    <BrandLogoProvider introCompleted={true}>
      <div className="relative w-full min-h-screen">
        <WorkspaceApp />
      </div>
    </BrandLogoProvider>
  );
};

export default App;
