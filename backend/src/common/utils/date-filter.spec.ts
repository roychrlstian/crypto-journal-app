import { buildDateFilter } from './date-filter.util';

describe('buildDateFilter', () => {
    it('returns an empty object when no dates are provided', () => {
        const result = buildDateFilter();
        expect(result).toEqual({});
    });

    it('returns a filter with gte when only startDate is provided', () => {
        const result = buildDateFilter('2023-01-01');
        expect(result).toEqual({ gte: new Date('2023-01-01T00:00:00.000Z') });
    });

    it('returns a filter with lt when only endDate is provided', () => {
        const result = buildDateFilter(undefined, '2023-01-31');
        expect(result).toEqual({ lt: new Date('2023-02-01T00:00:00.000Z') });
    });

    it('returns a filter with gte and lt when both dates are provided', () => {
        const result = buildDateFilter('2023-01-01', '2023-01-31');
        expect(result).toEqual({ gte: new Date('2023-01-01T00:00:00.000Z'), lt: new Date('2023-02-01T00:00:00.000Z') });
    });

    it('throws an error when startDate is after endDate', () => {
        const result = () => buildDateFilter('2023-02-01', '2023-01-31');
        expect(result).toThrow('startDate must be before or equal to endDate.');
    });

    it('throws an error when startDate is invalid', () => {
        const result = () => buildDateFilter('invalid-date', '2023-01-31');
        expect(result).toThrow('Invalid start date.');
    });

    it('throws an error when endDate is invalid', () => {
        const result = () => buildDateFilter('2023-01-01', 'invalid-date');
        expect(result).toThrow('Invalid end date.');
    });
});