import React from 'react';
import { Box, Text } from 'ink';

interface GameFrameProps {
  children: React.ReactNode;
}

export const GameFrame: React.FC<GameFrameProps> = ({ children }) => {
  return (
    <Box
      flexDirection="column"
      borderStyle="double"
      borderColor="gray"
      width={62}
      minHeight={24}
    >
      {children}
    </Box>
  );
};
