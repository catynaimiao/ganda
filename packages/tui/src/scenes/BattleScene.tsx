import React from 'react';
import { Box, Text, useInput } from 'ink';
import { useBattleStore } from '../store/battle-store.js';
import { useGameStore } from '../store/game-store.js';
import { useUIStore } from '../store/ui-store.js';
import { ProgressBar } from '../components/ProgressBar.js';
import { calculateBattleReward } from '@ganda/core';

export const BattleScene: React.FC = () => {
  const battle = useBattleStore((s) => s.battle);
  const menuIndex = useBattleStore((s) => s.menuIndex);
  const selectedMoveIndex = useBattleStore((s) => s.selectedMoveIndex);
  const setMenuIndex = useBattleStore((s) => s.setMenuIndex);
  const setSelectedMoveIndex = useBattleStore((s) => s.setSelectedMoveIndex);
  const executePlayerAction = useBattleStore((s) => s.executePlayerAction);
  const clearBattle = useBattleStore((s) => s.clearBattle);

  const addExp = useGameStore((s) => s.addExp);
  const addLogEntry = useGameStore((s) => s.addLogEntry);
  const updatePetHp = useGameStore((s) => s.updatePetHp);
  const incrementBattlesWon = useGameStore((s) => s.incrementBattlesWon);
  const incrementBattlesLost = useGameStore((s) => s.incrementBattlesLost);
  const setScene = useUIStore((s) => s.setScene);

  const [showingMoves, setShowingMoves] = React.useState(false);

  useInput((input, key) => {
    if (!battle) return;

    if (battle.isOver) {
      if (key.return) {
        // Apply results
        if (battle.winner === 'player') {
          const reward = calculateBattleReward(battle.enemyPet.level, battle.playerPet.level);
          addExp(reward);
          incrementBattlesWon();
          addLogEntry(`战斗胜利！`);
        } else if (battle.winner === 'enemy') {
          incrementBattlesLost();
          addLogEntry('战斗失败...');
        } else {
          addLogEntry('成功逃离了战斗。');
        }
        updatePetHp(battle.playerPet.currentHp);
        clearBattle();
        setScene('home');
      }
      return;
    }

    if (showingMoves) {
      const moveCount = battle.playerPet.moves.length;
      if (key.upArrow)
        setSelectedMoveIndex(Math.max(0, selectedMoveIndex - 1));
      if (key.downArrow)
        setSelectedMoveIndex(Math.min(moveCount - 1, selectedMoveIndex + 1));
      if (key.escape) setShowingMoves(false);
      if (key.return) {
        executePlayerAction({ type: 'attack', moveIndex: selectedMoveIndex });
        setShowingMoves(false);
      }
      // Number shortcuts
      if (input >= '1' && input <= '4') {
        const idx = parseInt(input) - 1;
        if (idx < moveCount) {
          executePlayerAction({ type: 'attack', moveIndex: idx });
          setShowingMoves(false);
        }
      }
      return;
    }

    // Main battle menu
    const menuItems = ['attack', 'defend', 'bag', 'flee'];
    if (key.upArrow) setMenuIndex(Math.max(0, menuIndex - 1));
    if (key.downArrow) setMenuIndex(Math.min(menuItems.length - 1, menuIndex + 1));
    if (key.return) {
      const action = menuItems[menuIndex];
      if (action === 'attack') {
        setShowingMoves(true);
        setSelectedMoveIndex(0);
      } else if (action === 'defend') {
        executePlayerAction({ type: 'defend' });
      } else if (action === 'flee') {
        executePlayerAction({ type: 'flee' });
      }
    }
  });

  if (!battle) {
    return <Text>加载战斗中...</Text>;
  }

  const { playerPet, enemyPet, log } = battle;
  const playerHpPct = Math.round((playerPet.currentHp / playerPet.maxHp) * 100);
  const enemyHpPct = Math.round((enemyPet.currentHp / enemyPet.maxHp) * 100);
  const recentLog = log.slice(-5);

  return (
    <Box flexDirection="column">
      {/* Enemy info */}
      <Box paddingX={1}>
        <Text color="red">[野生] </Text>
        <Text bold>{enemyPet.name}</Text>
        <Text> Lv.{enemyPet.level}  </Text>
        <ProgressBar label="HP" value={enemyHpPct} maxWidth={12} />
      </Box>

      <Box borderStyle="single" borderColor="gray" height={1} />

      {/* Battle stage */}
      <Box height={6} justifyContent="center" alignItems="center">
        <Text>
          {'    '}
          {enemyPet.name}{'     '}VS{'     '}{playerPet.name}
        </Text>
      </Box>

      {/* Player info */}
      <Box paddingX={1}>
        <Text color="cyan" bold>
          {playerPet.name}
        </Text>
        <Text> Lv.{playerPet.level}  </Text>
        <ProgressBar label="HP" value={playerHpPct} maxWidth={12} />
      </Box>

      <Box borderStyle="single" borderColor="gray" height={1} />

      {/* Log + Actions */}
      <Box flexDirection="row" height={7}>
        {/* Battle log */}
        <Box flexDirection="column" width="55%" paddingX={1}>
          {recentLog.map((msg, i) => (
            <Text key={i} dimColor={i < recentLog.length - 1} wrap="truncate">
              {'> '}
              {msg}
            </Text>
          ))}
          {battle.isOver && (
            <Text color="yellow" bold>
              {'> '}
              {battle.winner === 'player'
                ? '你赢了！按 Enter 继续'
                : battle.winner === 'enemy'
                  ? '你输了... 按 Enter 继续'
                  : '成功逃跑！按 Enter 继续'}
            </Text>
          )}
        </Box>

        {/* Actions */}
        <Box flexDirection="column" width="45%" paddingX={1}>
          {!battle.isOver &&
            (showingMoves ? (
              // Move selection
              playerPet.moves.map((move, i) => (
                <Text
                  key={move.id}
                  inverse={i === selectedMoveIndex}
                  wrap="truncate"
                >
                  {i === selectedMoveIndex ? '▸' : ' '} {move.name}{' '}
                  <Text dimColor>
                    威力:{move.power} PP:{move.currentPp}/{move.pp}
                  </Text>
                </Text>
              ))
            ) : (
              // Main actions
              <>
                {[
                  { label: '攻击', icon: '⚔️' },
                  { label: '防御', icon: '🛡️' },
                  { label: '背包', icon: '🎒' },
                  { label: '逃跑', icon: '🏃' },
                ].map((item, i) => (
                  <Text key={i} inverse={i === menuIndex}>
                    {i === menuIndex ? '▸' : ' '} {item.icon} {item.label}
                  </Text>
                ))}
              </>
            ))}
        </Box>
      </Box>
    </Box>
  );
};
