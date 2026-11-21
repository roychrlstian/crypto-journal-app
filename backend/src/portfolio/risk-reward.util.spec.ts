import { BadRequestException } from '@nestjs/common';
import { Position } from '../generated/prisma/enums';
import { calculateRiskReward } from './risk-reward.util';

describe('calculateRiskReward', () => {
  it('LONG: entry 100, SL 90, TP 130 -> risk 10, reward 30, ratio 3', () => {
    expect(
      calculateRiskReward({
        position: Position.LONG,
        entry: 100,
        stopLoss: 90,
        takeProfit: 130,
      }),
    ).toEqual({
      risk: 10,
      reward: 30,
      riskRewardRatio: 3,
    });
  });

  it('SHORT: entry 100, SL 115, TP 70 -> risk 15, reward 30, ratio 2', () => {
    expect(
      calculateRiskReward({
        position: Position.SHORT,
        entry: 100,
        stopLoss: 115,
        takeProfit: 70,
      }),
    ).toEqual({
      risk: 15,
      reward: 30,
      riskRewardRatio: 2,
    });
  });

  it('LONG with SL above entry throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: 100,
        stopLoss: 110,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);
  });

  it('LONG with TP below entry throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: 100,
        stopLoss: 90,
        takeProfit: 95,
      }),
    ).toThrow(BadRequestException);
  });

  it('SHORT with SL below entry throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.SHORT,
        entry: 100,
        stopLoss: 95,
        takeProfit: 70,
      }),
    ).toThrow(BadRequestException);
  });

  it('SHORT with TP above entry throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.SHORT,
        entry: 100,
        stopLoss: 115,
        takeProfit: 105,
      }),
    ).toThrow(BadRequestException);
  });

  it('zero or negative price throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: 0,
        stopLoss: 90,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: -100,
        stopLoss: 90,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);
  });

  it('NaN or Infinity throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: Number.NaN,
        stopLoss: 90,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      calculateRiskReward({
        position: Position.LONG,
        entry: 100,
        stopLoss: Number.POSITIVE_INFINITY,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);
  });

  it('invalid position throws exception', () => {
    expect(() =>
      calculateRiskReward({
        position: 'INVALID' as Position,
        entry: 100,
        stopLoss: 90,
        takeProfit: 130,
      }),
    ).toThrow(BadRequestException);
  });
});
