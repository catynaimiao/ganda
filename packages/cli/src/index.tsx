import React from 'react';
import { render } from 'ink';
import { App } from '@ganda/tui';

const { waitUntilExit } = render(React.createElement(App), {
  exitOnCtrlC: true,
  patchConsole: true,
});

waitUntilExit().catch(() => process.exit(1));
