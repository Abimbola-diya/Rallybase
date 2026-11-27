import React, { useState } from 'react';
import { RallyIntro } from './components/intro/RallyIntro';
import { WorkspaceApp } from './WorkspaceApp';

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);

  return (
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
  );
};

export default App;
