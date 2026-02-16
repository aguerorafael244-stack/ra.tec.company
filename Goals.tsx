
import React, { useState, useMemo } from 'react';
import { GlassCard } from './GlassCard';
import { GoalType } from '../types';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Plus, Target } from 'lucide-react';

interface GoalsProps {
  user: any;
}

const Goals: React.FC<GoalsProps> = ({ user }) => {
  const [selectedGoal, setSelectedGoal] = useState<GoalType>(GoalType.MAINTENANCE);
  const [currentWeight, setCurrentWeight] = useState<number>(user?.weight || 85.5);
  const [targetWeight, setTargetWeight] = useState<number>(78.0);
  const [showInputs, setShowInputs] = useState(false);

  const weightDiff = useMemo(() => Math.abs(currentWeight - targetWeight), [currentWeight, targetWeight]);
  const recommendedPace = useMemo(() => selectedGoal === GoalType.CUTTING ? 0.7 : selectedGoal === GoalType.BULKING ? 0.3 : 0, [selectedGoal]);

  const projectionData = useMemo(() => {
    const data = [];
    for (let i = 0; i <= 8; i++) {
      let projectedWeight = selectedGoal === GoalType.CUTTING ? Math.max(targetWeight, currentWeight - (i * recommendedPace)) : selectedGoal === GoalType.BULKING ? Math.min(targetWeight, currentWeight + (i * recommendedPace)) : currentWeight;
      data.push({ week: `S${i}`, weight: parseFloat(projectedWeight.toFixed(1)) });
    }
    return data;
  }, [currentWeight, targetWeight, selectedGoal, recommendedPace]);

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-right duration-500 pb-24">
      <div className="flex gap-2 p-1 glass rounded-2xl">
        {(Object.values(GoalType) as string[]).map((goal) => (
          <button
            key={goal}
            onClick={() => setSelectedGoal(goal as GoalType)}
            className={`flex-1 py-2 rounded-xl text-[10px] uppercase tracking-widest font-bold transition-all ${selectedGoal === goal ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/20' : 'text-gray-400'}`}
          >
            {goal}
          </button>
        ))}
      </div>

      <GlassCard className="flex flex-col gap-6 text-left">
        <div className="flex items-center gap-2"><Target size={16} className="text-blue-500" /><h4 className="text-[10px] text-gray-500 uppercase font-bold">Parâmetros</h4></div>
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-1"><span className="text-[8px] text-gray-500 uppercase font-bold ml-1">Atual</span><input type="number" value={currentWeight} onChange={e => setCurrentWeight(parseFloat(e.target.value) || 0)} className="glass rounded-xl p-3 font-bold text-sm focus:outline-none" /></div>
          <div className="flex flex-col gap-1"><span className="text-[8px] text-gray-500 uppercase font-bold ml-1">Meta</span><input type="number" value={targetWeight} onChange={e => setTargetWeight(parseFloat(e.target.value) || 0)} className="glass rounded-xl p-3 font-bold text-sm focus:outline-none" /></div>
        </div>
      </GlassCard>

      <GlassCard className="h-72 p-2 flex flex-col min-h-[288px]">
        <div className="px-4 py-2 text-left"><h4 className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Projeção</h4></div>
        <div className="flex-1 w-full min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={projectionData}>
              <Tooltip contentStyle={{ backgroundColor: '#0B1020', border: 'none', borderRadius: '12px' }} />
              <Area type="monotone" dataKey="weight" stroke="#3B82F6" strokeWidth={3} fillOpacity={0.1} fill="#3B82F6" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GlassCard>
    </div>
  );
};

export default Goals;
