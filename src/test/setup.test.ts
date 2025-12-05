import { describe, it, expect } from 'vitest';
import fc from 'fast-check';

describe('Test Setup', () => {
  it('should run basic tests', () => {
    expect(true).toBe(true);
  });

  it('should have access to fast-check', () => {
    expect(fc).toBeDefined();
    expect(fc.assert).toBeDefined();
  });

  it('should run property-based tests with fast-check', () => {
    fc.assert(
      fc.property(fc.integer(), (n) => {
        return n + 0 === n;
      }),
      { numRuns: 100 }
    );
  });

  it('should have access to React Testing Library', async () => {
    const { render } = await import('@testing-library/react');
    expect(render).toBeDefined();
  });

  it('should have access to Framer Motion', async () => {
    const { motion } = await import('framer-motion');
    expect(motion).toBeDefined();
  });

  it('should have access to Zustand', async () => {
    const { create } = await import('zustand');
    expect(create).toBeDefined();
  });

  it('should have access to Lucide React', async () => {
    const { Skull } = await import('lucide-react');
    expect(Skull).toBeDefined();
  });
});
