/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Fuel, 
  Settings, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Wrench, 
  Bell, 
  MapPin,
  ChevronRight,
  Plus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { format, differenceInDays, addMonths, parseISO } from 'date-fns';
import { VehicleType, DrivingCondition, VehicleSettings, FuelLog, MaintenanceItem, MaintenanceStatus } from './types';
import { getInterval, MAINTENANCE_INTERVALS } from './constants';
import { cn } from './lib/utils';

// --- Dashboard Component ---
export default function App() {
  const [vehicle, setVehicle] = useState<VehicleSettings>({
    type: 'gasoline',
    condition: 'normal',
    currentMileage: 50000,
  });

  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([
    { id: '1', date: '2026-04-01', amount: 45, price: 72000, mileage: 49500 },
    { id: '2', date: '2026-04-15', amount: 42, price: 68000, mileage: 49950 },
  ]);

  const [maintenanceHistory, setMaintenanceHistory] = useState<Record<string, { date: string; mileage: number }>>({
    'Engine Oil': { date: '2025-10-01', mileage: 42000 },
    'Air Filter': { date: '2026-01-15', mileage: 46000 },
  });

  const [activeTab, setActiveTab] = useState<'home' | 'fuel' | 'maintenance' | 'settings'>('home');

  // Logic: Calculate Maintenance Status
  const maintenanceStatuses = useMemo(() => {
    return Object.keys(MAINTENANCE_INTERVALS).map(name => {
      const history = maintenanceHistory[name];
      const interval = getInterval(name, vehicle.type, vehicle.condition);
      
      if (!interval) return null;

      const lastMileage = history?.mileage || 0;
      const lastDate = history?.date || '2020-01-01';
      
      const targetMileage = lastMileage + interval.mileage;
      const targetDate = addMonths(parseISO(lastDate), interval.months);
      
      const remainingMileage = targetMileage - vehicle.currentMileage;
      const remainingDays = differenceInDays(targetDate, new Date());
      
      let status: 'good' | 'warning' | 'critical' = 'good';
      if (remainingMileage < 500 || remainingDays < 14) status = 'critical';
      else if (remainingMileage < 1500 || remainingDays < 30) status = 'warning';

      return {
        item: { name, lastServiceMileage: lastMileage, lastServiceDate: lastDate, intervalMileage: interval.mileage, intervalMonths: interval.months, id: name },
        remainingMileage,
        remainingDays,
        status
      } as MaintenanceStatus;
    }).filter(Boolean) as MaintenanceStatus[];
  }, [vehicle, maintenanceHistory]);

  const nearestMaintenance = useMemo(() => {
    return [...maintenanceStatuses].sort((a, b) => a.remainingMileage - b.remainingMileage)[0];
  }, [maintenanceStatuses]);

  // UI Sections
  const renderHome = () => (
    <div className="space-y-6">
      {/* Vehicle Summary Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-6 rounded-[2rem] shadow-[0_20px_50px_rgba(0,0,0,0.04)] border border-white"
      >
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em]">Vehicle Profile</h2>
            <p className="text-2xl font-black text-gray-900 mt-1">
              My {vehicle.type.charAt(0).toUpperCase() + vehicle.type.slice(1)}
            </p>
          </div>
          <div className={cn(
            "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider shadow-sm",
            nearestMaintenance?.status === 'critical' ? "bg-red-500 text-white" :
            nearestMaintenance?.status === 'warning' ? "bg-amber-400 text-white" :
            "bg-emerald-500 text-white"
          )}>
            {nearestMaintenance?.status === 'good' ? 'Perfect' : nearestMaintenance?.status === 'warning' ? 'Attention' : 'Urgent'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100/50">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Total Distance</p>
            <p className="text-xl font-black tabular-nums">{vehicle.currentMileage.toLocaleString()} <small className="text-xs font-bold text-gray-400">km</small></p>
          </div>
          <div className="bg-gray-50/50 p-4 rounded-2xl border border-gray-100/50">
            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">Drive Habit</p>
            <p className="text-xl font-black capitalize">{vehicle.condition === 'severe' ? 'Severe 🔥' : 'Normal 🍃'}</p>
          </div>
        </div>
      </motion.div>

      {/* Stats Section */}
      <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
        <motion.div 
          whileTap={{ scale: 0.98 }}
          className="bg-indigo-600 min-w-[280px] p-6 rounded-3xl text-white relative overflow-hidden flex-shrink-0"
        >
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-indigo-200 text-[10px] font-black uppercase tracking-widest">Next Due Service</h3>
              <p className="text-2xl font-black mt-1 leading-tight">{nearestMaintenance?.item.name}</p>
            </div>
            <div className="mt-8">
              <div className="flex items-end gap-1">
                <span className="text-5xl font-black tabular-nums">{Math.max(0, nearestMaintenance?.remainingMileage || 0)}</span>
                <span className="mb-2 text-indigo-200 font-bold">km to go</span>
              </div>
              <p className="text-xs text-indigo-300 font-medium mt-1">Or by {nearestMaintenance ? format(addMonths(parseISO(nearestMaintenance.item.lastServiceDate), nearestMaintenance.item.intervalMonths), 'MMM dd, yyyy') : 'N/A'}</p>
            </div>
          </div>
          <Wrench className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 opacity-40 rotate-12" />
        </motion.div>

        <motion.div 
          whileTap={{ scale: 0.98 }}
          className="bg-zinc-900 min-w-[280px] p-6 rounded-3xl text-white relative overflow-hidden flex-shrink-0"
        >
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div>
              <h3 className="text-zinc-500 text-[10px] font-black uppercase tracking-widest">Efficiency</h3>
              <p className="text-2xl font-black mt-1">Fuel Economy</p>
            </div>
            <div className="mt-8">
              <div className="flex items-end gap-1">
                <span className="text-5xl font-black tabular-nums">12.5</span>
                <span className="mb-2 text-zinc-500 font-bold">km/L</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 rounded-md text-[10px] font-black">+1.2%</div>
                <span className="text-xs text-zinc-500">since last month</span>
              </div>
            </div>
          </div>
          <Fuel className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 opacity-40 -rotate-12" />
        </motion.div>
      </div>

      {/* Activity Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-sm font-black uppercase tracking-widest text-gray-500">Critical Checks</h3>
          <button onClick={() => setActiveTab('maintenance')} className="text-xs font-black text-indigo-600 uppercase tracking-wider">Expand History</button>
        </div>
        <div className="bg-white rounded-3xl p-2 shadow-sm border border-gray-100">
          {maintenanceStatuses.slice(0, 3).map((ms) => (
            <motion.div 
              key={ms.item.id} 
              className="p-4 flex items-center justify-between border-b last:border-0 border-gray-50"
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center transition-colors",
                  ms.status === 'critical' ? "bg-red-50 text-red-600" :
                  ms.status === 'warning' ? "bg-amber-50 text-amber-600" :
                  "bg-indigo-50 text-indigo-600"
                )}>
                  <Wrench className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-gray-900 leading-none">{ms.item.name}</p>
                  <p className="text-[10px] font-bold text-gray-400 mt-1.5 uppercase tracking-wider">
                    {ms.remainingMileage > 0 ? `${ms.remainingMileage.toLocaleString()} km left` : 'Overdue'}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className={cn(
                  "text-[10px] font-black px-2 py-1 rounded-lg uppercase tracking-tighter",
                  ms.status === 'critical' ? "bg-red-100 text-red-600" :
                  ms.status === 'warning' ? "bg-amber-100 text-amber-600" :
                  "bg-gray-100 text-gray-500"
                )}>
                  {ms.status}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderFuel = () => (
    <div className="space-y-6 pb-12">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-black">Fuel Analytics</h2>
          <button className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <Plus className="w-6 h-6" />
          </button>
        </div>

        <div className="h-64 w-full mb-8">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={fuelLogs.map(log => ({ ...log, efficiency: 12 + Math.random() * 2 }))}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 700, fill: '#999' }}
                dy={10}
              />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
              />
              <Line 
                type="monotone" 
                dataKey="efficiency" 
                stroke="#4F46E5" 
                strokeWidth={4} 
                dot={{ r: 6, fill: '#4F46E5', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest px-2 mb-2">History</h3>
          {fuelLogs.map(log => (
            <div key={log.id} className="flex items-center justify-between p-4 bg-gray-50/50 rounded-2xl border border-gray-100">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                  <Fuel className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="font-bold text-sm">{format(parseISO(log.date), 'MMM dd, yyyy')}</p>
                  <p className="text-[10px] font-bold text-gray-400 uppercase">{log.amount} Liters</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-black text-gray-900">${(log.price / 1000).toLocaleString()}k</p>
                <p className="text-[10px] font-bold text-emerald-500">{(log.mileage / 1000).toFixed(1)}k km</p>
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-3xl flex items-center gap-4">
        <MapPin className="w-8 h-8 text-indigo-600 flex-shrink-0" />
        <div>
          <p className="text-sm font-black text-indigo-900">Nearby Cheapest Fuel</p>
          <p className="text-xs font-bold text-indigo-600 mt-0.5">S-Oil Station • 1.2km • $1.52/L</p>
        </div>
        <ChevronRight className="ml-auto w-5 h-5 text-indigo-400" />
      </div>
    </div>
  );

  const renderMaintenance = () => (
    <div className="space-y-6 pb-12">
      <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100">
        <h2 className="text-2xl font-black mb-6">Service Tracker</h2>
        <div className="space-y-4">
          {maintenanceStatuses.map(ms => (
            <div key={ms.item.id} className="group flex flex-col p-6 rounded-3xl bg-gray-50/50 hover:bg-white hover:shadow-xl hover:shadow-indigo-500/5 transition-all border border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                   <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    ms.status === 'critical' ? "bg-red-500 text-white" :
                    ms.status === 'warning' ? "bg-amber-400 text-white" :
                    "bg-indigo-600 text-white"
                  )}>
                    <Wrench className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg leading-none">{ms.item.name}</h3>
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mt-2">Every {ms.item.intervalMileage.toLocaleString()}km</p>
                  </div>
                </div>
                <div className={cn(
                  "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider",
                  ms.status === 'critical' ? "bg-red-100 text-red-600" :
                  ms.status === 'warning' ? "bg-amber-100 text-amber-600" :
                  "bg-emerald-100 text-emerald-600"
                )}>
                  {ms.status}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Remaining Dis.</p>
                   <p className={cn(
                     "text-xl font-black tabular-nums",
                     ms.remainingMileage < 0 ? "text-red-600" : "text-gray-900"
                   )}>
                     {Math.abs(ms.remainingMileage).toLocaleString()} <small className="text-xs">{ms.remainingMileage < 0 ? 'overdue' : 'km'}</small>
                   </p>
                </div>
                <div>
                   <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Time to Service</p>
                   <p className={cn(
                     "text-xl font-black tabular-nums",
                     ms.remainingDays < 0 ? "text-red-500" : "text-gray-900"
                   )}>
                     {Math.abs(ms.remainingDays)} <small className="text-xs">{ms.remainingDays < 0 ? 'days late' : 'days'}</small>
                   </p>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t border-gray-100/50 flex justify-between items-center">
                <p className="text-[10px] font-bold text-gray-400 uppercase">Last Service: {format(parseISO(ms.item.lastServiceDate), 'MMM yyyy')}</p>
                <button className="text-xs font-black text-indigo-600 uppercase tracking-widest flex items-center gap-1">
                  Log Service <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100"
      >
        <h2 className="text-2xl font-black mb-8">Vehicle & Driver Profile</h2>
        
        <div className="space-y-10">
          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Model Type</label>
              <span className="text-[10px] font-black text-indigo-600 uppercase">Energy Strategy</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['gasoline', 'diesel', 'ev'] as VehicleType[]).map((t) => (
                <button
                  key={t}
                  onClick={() => setVehicle({ ...vehicle, type: t })}
                  className={cn(
                    "py-4 rounded-3xl text-sm font-black tracking-tight transition-all relative overflow-hidden",
                    vehicle.type === t 
                      ? "bg-zinc-900 text-white shadow-2xl shadow-indigo-200" 
                      : "bg-gray-50 text-gray-500 border border-gray-100"
                  )}
                >
                  <span className="relative z-10">{t === 'gasoline' ? 'Gasoline' : t === 'diesel' ? 'Diesel' : 'Electric'}</span>
                  {vehicle.type === t && (
                    <motion.div layoutId="setting-bg-type" className="absolute inset-0 bg-zinc-900" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
             <div className="flex justify-between items-center mb-4">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Driving Habitat</label>
              <span className="text-[10px] font-black text-indigo-600 uppercase">Cycle Multiplier</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {(['normal', 'severe'] as DrivingCondition[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setVehicle({ ...vehicle, condition: c })}
                  className={cn(
                    "p-6 rounded-[2rem] text-left transition-all border-2",
                    vehicle.condition === c 
                      ? "bg-indigo-50 border-indigo-600" 
                      : "bg-gray-50 border-transparent text-gray-400"
                  )}
                >
                  <p className={cn("text-lg font-black", vehicle.condition === c ? "text-indigo-900" : "text-gray-400")}>
                    {c === 'normal' ? 'Normal' : 'Severe'}
                  </p>
                  <p className="text-[10px] font-bold mt-1 uppercase tracking-tighter opacity-60">
                    {c === 'normal' ? 'Standard Highway/City' : 'Mountain/Heavy Traffic'}
                  </p>
                </button>
              ))}
            </div>
            <AnimatePresence>
              {vehicle.condition === 'severe' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-4 bg-amber-50 rounded-2xl border border-amber-100 overflow-hidden"
                >
                  <p className="text-xs text-amber-700 font-bold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    Severe duty detected. Intervals reduced by 30%.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-3 block">Odometer Reading</label>
            <div className="relative">
              <input 
                type="number"
                value={vehicle.currentMileage}
                onChange={(e) => setVehicle({ ...vehicle, currentMileage: Number(e.target.value) })}
                className="w-full bg-zinc-900 border-none rounded-3xl py-6 px-8 text-3xl font-black text-white focus:ring-4 focus:ring-indigo-500/20 transition-all outline-none tabular-nums"
              />
              <span className="absolute right-8 top-1/2 -translate-y-1/2 text-zinc-500 font-black text-xl">KM</span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FD] text-gray-900 font-sans pb-24 selection:bg-indigo-100">
      {/* Header */}
      <header className="p-6 flex justify-between items-center sticky top-0 bg-[#F8F9FD]/80 backdrop-blur-xl z-50 transition-all duration-300">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-zinc-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-zinc-200">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-gray-900">Car-Care</h1>
            <p className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.3em]">Smart Vehicle Ops</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="relative w-12 h-12 flex items-center justify-center bg-white rounded-2xl border border-gray-100 shadow-sm transition-transform active:scale-90">
            <Bell className="w-5 h-5 text-gray-700" />
            {nearestMaintenance?.status !== 'good' && (
              <span className="absolute top-3 right-3 w-3 h-3 bg-red-500 rounded-full border-[3px] border-white animate-pulse" />
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-xl mx-auto px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'home' && renderHome()}
            {activeTab === 'fuel' && renderFuel()}
            {activeTab === 'maintenance' && renderMaintenance()}
            {activeTab === 'settings' && renderSettings()}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center z-50 max-w-xl mx-auto rounded-t-[3rem] shadow-[0_-20px_60px_rgba(0,0,0,0.06)] border-x">
        <NavButton active={activeTab === 'home'} onClick={() => setActiveTab('home')} icon={<TrendingUp />} label="Home" />
        <NavButton active={activeTab === 'fuel'} onClick={() => setActiveTab('fuel')} icon={<Fuel />} label="Fuel" />
        <NavButton active={activeTab === 'maintenance'} onClick={() => setActiveTab('maintenance')} icon={<Wrench />} label="Service" />
        <NavButton active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} icon={<Settings />} label="Setup" />
      </nav>

      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
function NavButton({ active, icon, label, onClick }: { active: boolean; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn(
      "flex flex-col items-center gap-1 transition-all px-4",
      active ? "text-indigo-600" : "text-gray-400"
    )}>
      <div className={cn(
        "p-2 rounded-2xl transition-all",
        active ? "bg-indigo-50" : "bg-transparent"
      )}>
        {React.cloneElement(icon as React.ReactElement, { className: "w-6 h-6" })}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-tighter">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-indigo-600 rounded-full mt-1" />}
    </button>
  );
}
