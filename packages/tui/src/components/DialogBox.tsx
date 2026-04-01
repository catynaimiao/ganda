import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';

interface DialogBoxProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
}

export const DialogBox: React.FC<DialogBoxProps> = ({
  text,
  speed = 25,
  onComplete,
}) => {
  const [displayed, setDisplayed] = useState('');

  useEffect(() => {
    setDisplayed('');
    let i = 0;
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayed(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(timer);
        onComplete?.();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed]);

  return (
    <Box borderStyle="round" borderColor="gray" paddingX={1}>
      <Text>
        {displayed}
        <Text dimColor>▌</Text>
      </Text>
    </Box>
  );
};
