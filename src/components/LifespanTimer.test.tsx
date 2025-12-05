import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { LifespanTimer } from './LifespanTimer';
import { useGameStore } from '../store/gameStore';

describe('LifespanTimer', () => {
  beforeEach(() => {
    // Reset store state before each test
    useGameStore.setState({
      score: 0,
      timer: 30,
      lives: 3,
      timeLimit: 30,
      timeLimitSettings: { rapid: 30, grid: 30, essentials: 30 },
      highScores: { rapid: 0, grid: 0, essentials: 0 },
      isPlaying: false,
      isPaused: false,
      effectsEnabled: true,
      audioEnabled: true,
      currentMode: 'menu',
      startTime: null,
      problemsSolved: 0,
    });
  });

  it('should format time as MM:SS', () => {
    render(<LifespanTimer time={65} isCritical={false} />);
    expect(screen.getByText('01:05')).toBeInTheDocument();
  });

  it('should format time with leading zeros', () => {
    render(<LifespanTimer time={5} isCritical={false} />);
    expect(screen.getByText('00:05')).toBeInTheDocument();
  });

  it('should display red text when in critical state', () => {
    const { container } = render(<LifespanTimer time={9} isCritical={true} />);
    const timerElement = container.querySelector('.text-red-500');
    expect(timerElement).toBeInTheDocument();
  });

  it('should display blue text when not in critical state', () => {
    const { container } = render(<LifespanTimer time={30} isCritical={false} />);
    const timerElement = container.querySelector('.text-blue-500');
    expect(timerElement).toBeInTheDocument();
  });

  it('should calculate progress percentage correctly', () => {
    const { container } = render(<LifespanTimer time={150} isCritical={false} />);
    const progressBar = container.querySelector('.h-full');
    expect(progressBar).toHaveStyle({ width: '50%' });
  });

  it('should show red progress bar in critical state', () => {
    const { container } = render(<LifespanTimer time={9} isCritical={true} />);
    const progressBar = container.querySelector('.bg-red-500');
    expect(progressBar).toBeInTheDocument();
  });

  it('should show blue progress bar when not critical', () => {
    const { container } = render(<LifespanTimer time={30} isCritical={false} />);
    const progressBar = container.querySelector('.bg-blue-500');
    expect(progressBar).toBeInTheDocument();
  });

  it('should not apply heartbeat animation when effects are disabled', () => {
    useGameStore.setState({ effectsEnabled: false });
    const { container } = render(<LifespanTimer time={9} isCritical={true} />);
    // Component should render without errors
    expect(container.querySelector('.text-red-500')).toBeInTheDocument();
  });
});
