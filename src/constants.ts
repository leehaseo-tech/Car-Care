import { VehicleType, DrivingCondition } from './types';

export const MAINTENANCE_INTERVALS: Record<string, { mileage: number; months: number; applicableTo: VehicleType[] }> = {
  'Engine Oil': { mileage: 15000, months: 12, applicableTo: ['gasoline', 'diesel'] },
  'Air Filter': { mileage: 10000, months: 6, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Wiper Blades': { mileage: 10000, months: 12, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Brake Pads': { mileage: 40000, months: 24, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Brake Fluid': { mileage: 40000, months: 24, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Tire Rotation': { mileage: 10000, months: 12, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Coolant': { mileage: 40000, months: 24, applicableTo: ['gasoline', 'diesel', 'ev'] },
  'Battery': { mileage: 60000, months: 36, applicableTo: ['gasoline', 'diesel'] }, // EV battery is different
};

export const SEVERE_CONDITION_DISCOUNT = 0.7; // 30% reduction

export const getInterval = (
  itemName: string,
  type: VehicleType,
  condition: DrivingCondition
) => {
  const base = MAINTENANCE_INTERVALS[itemName];
  if (!base || !base.applicableTo.includes(type)) return null;

  const multiplier = condition === 'severe' ? SEVERE_CONDITION_DISCOUNT : 1;
  return {
    mileage: Math.round(base.mileage * multiplier),
    months: Math.round(base.months * multiplier),
  };
};
