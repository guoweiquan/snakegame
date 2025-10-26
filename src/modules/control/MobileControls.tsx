import React from 'react';
import { useVirtualButtons } from '../game/useVirtualButtons';

export const MobileControls: React.FC = () => {
  const virtualButtons = useVirtualButtons();
  return <>{virtualButtons}</>;
};
