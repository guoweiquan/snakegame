import React from 'react';
import { GameLayout } from '../layout/GameLayout';
import { GameProvider } from '../game/GameContext';
import { GameCanvas } from '../game/GameCanvas';
import { GameAudio } from '../game/GameAudio';
import { ControlPanel } from '../control/ControlPanel';
import { MobileControls } from '../control/MobileControls';
import { SettingsPanel } from '../settings/SettingsPanel';
import { ScoreBoard } from '../score/ScoreBoard';

export const App: React.FC = () => {
  return (
    <GameProvider>
      <GameLayout
        canvas={
          <>
            <GameCanvas />
            <GameAudio />
          </>
        }
        sidebarLeft={<ScoreBoard />}
        sidebarRight={<SettingsPanel />}
        footer={<ControlPanel />}
        mobileControls={<MobileControls />}
      />
    </GameProvider>
  );
};
