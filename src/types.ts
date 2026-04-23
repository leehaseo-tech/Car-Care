export type VehicleType = 'gasoline' | 'diesel' | 'ev';
export type DrivingCondition = 'normal' | 'severe';

export interface VehicleSettings {
  type: VehicleType;
  condition: DrivingCondition;
  currentMileage: number;
}

export interface FuelLog {
  id: string;
  date: string;
  amount: number;
  price: number;
  mileage: number;
}

export interface MaintenanceItem {
  id: string;
  name: string;
  lastServiceMileage: number;
  lastServiceDate: string;
  intervalMileage: number;
  intervalMonths: number;
}

export interface MaintenanceStatus {
  item: MaintenanceItem;
  remainingMileage: number;
  remainingDays: number;
  status: 'good' | 'warning' | 'critical';
}
