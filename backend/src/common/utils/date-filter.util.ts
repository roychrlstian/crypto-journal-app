import { BadRequestException } from '@nestjs/common';

export function buildDateFilter(startDate?: string, endDate?: string) {
    if (!startDate && !endDate) {
        return {};
    }

    let start: Date | undefined;
    let end: Date | undefined;

    if (startDate) {
        start = new Date(`${startDate}T00:00:00Z`);
        if (Number.isNaN(start.getTime())) {
            throw new BadRequestException('Invalid start date.');
        }
    }

    if (endDate) {
        end = new Date(`${endDate}T00:00:00Z`);
        if (Number.isNaN(end.getTime())) {
            throw new BadRequestException('Invalid end date.');
        }
    }

    if (start && end && start.getTime() > end.getTime()) {
        throw new BadRequestException('startDate must be before or equal to endDate.');
    }

    const filter: { gte?: Date; lt?: Date } = {};

    if (start) {
        filter.gte = start;
    }

    if (end) {
        end.setUTCDate(end.getUTCDate() + 1);
        filter.lt = end;
    }

    return filter;
}