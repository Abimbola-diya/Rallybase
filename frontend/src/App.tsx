import React, { useState } from 'react';
import { RallyIntro } from './components/intro/RallyIntro';
import { BrandLogoProvider } from './components/intro/BrandBallLogo';
import { WorkspaceApp } from './WorkspaceApp';

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(false);

  return (
    <BrandLogoProvider introCompleted={!showIntro}>
      <div className="relative w-full min-h-screen">
        {/* Intro Motion Layer */}
        {showIntro && (
          <RallyIntro
            autoStart={true}
            defaultSoundEnabled={true}
            showControls={false}
            loop={false}
            onComplete={() => setShowIntro(false)}
          />
        )}

        {/* Integrated HackWorkspace Frontend Application */}
        <WorkspaceApp />
      </div>
    </BrandLogoProvider>
  );
};

export default App;
