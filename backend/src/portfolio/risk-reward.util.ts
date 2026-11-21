import { BadRequestException } from "@nestjs/common";
import { Position } from "../generated/prisma/enums";

interface RiskReward {
    position: Position,
    entry: number,
    stopLoss: number,
    takeProfit: number,
}

export function calculateRiskReward(riskRewardInput: RiskReward) {
    let risk: number;
    let reward: number;
    let riskRewardRatio: number;

    const prices = [riskRewardInput.entry, riskRewardInput.stopLoss, riskRewardInput.takeProfit];

    for (const price of prices) {
        if (!Number.isFinite(price) || price <= 0) {
            throw new BadRequestException(
                "Invalid price value. Must be a finite positive number."
            );
        }
    }

    if (riskRewardInput.position === Position.LONG) {
        if (riskRewardInput.stopLoss >= riskRewardInput.entry || riskRewardInput.takeProfit <= riskRewardInput.entry) {
            throw new BadRequestException("Invalid LONG trade price levels.");
        }
        risk = riskRewardInput.entry - riskRewardInput.stopLoss;
        reward = riskRewardInput.takeProfit - riskRewardInput.entry;
        riskRewardRatio = reward / risk;
    } else if (riskRewardInput.position === Position.SHORT) {
        if (riskRewardInput.stopLoss <= riskRewardInput.entry || riskRewardInput.takeProfit >= riskRewardInput.entry) {
            throw new BadRequestException("Invalid SHORT trade price levels.");
        }
        risk = riskRewardInput.stopLoss - riskRewardInput.entry;
        reward = riskRewardInput.entry - riskRewardInput.takeProfit;
        riskRewardRatio = reward / risk;
    }else {
        throw new BadRequestException("Invalid position type. Must be 'LONG' or 'SHORT'.");
    }

    return {
        risk,
        reward,
        riskRewardRatio,
    }
}