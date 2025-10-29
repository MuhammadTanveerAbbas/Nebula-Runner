// Example test file - demonstrates testing approach
// Run with: npm test (after setting up Jest)

import { checkCollision, calculateComboMultiplier, formatScore, createRockShape } from '../utils';
import { GAME_CONFIG } from '../constants';

describe('Game Utils', () => {
  describe('checkCollision', () => {
    it('should detect collision when objects overlap', () => {
      expect(checkCollision(0, 0, 10, 5, 5, 10)).toBe(true);
    });

    it('should not detect collision when objects are apart', () => {
      expect(checkCollision(0, 0, 10, 100, 100, 10)).toBe(false);
    });

    it('should detect collision at exact boundary', () => {
      expect(checkCollision(0, 0, 10, 20, 0, 10)).toBe(true);
    });
  });

  describe('calculateComboMultiplier', () => {
    it('should return 1 for combo of 0', () => {
      expect(calculateComboMultiplier(0)).toBe(1);
    });

    it('should increase multiplier by 0.5 per combo', () => {
      expect(calculateComboMultiplier(1)).toBe(1.5);
      expect(calculateComboMultiplier(2)).toBe(2);
      expect(calculateComboMultiplier(4)).toBe(3);
    });

    it('should cap at max multiplier', () => {
      expect(calculateComboMultiplier(100)).toBe(GAME_CONFIG.COMBO.MAX_MULTIPLIER);
    });
  });

  describe('formatScore', () => {
    it('should pad score with zeros', () => {
      expect(formatScore(0)).toBe('000000');
      expect(formatScore(123)).toBe('000123');
      expect(formatScore(999999)).toBe('999999');
    });

    it('should handle large scores', () => {
      expect(formatScore(1234567)).toBe('1234567');
    });
  });

  describe('createRockShape', () => {
    it('should create array of points', () => {
      const shape = createRockShape(10);
      expect(Array.isArray(shape)).toBe(true);
      expect(shape.length).toBeGreaterThanOrEqual(8);
      expect(shape.length).toBeLessThanOrEqual(13);
    });

    it('should create points with x and y coordinates', () => {
      const shape = createRockShape(10);
      shape.forEach(point => {
        expect(point).toHaveProperty('x');
        expect(point).toHaveProperty('y');
        expect(typeof point.x).toBe('number');
        expect(typeof point.y).toBe('number');
      });
    });
  });
});
