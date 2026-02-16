
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Clock, Utensils, X, Search, Apple, ChevronRight, Check, AlertCircle, Scale, Box, Droplet } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { FoodItem, Meal } from '../types';
import { SYSTEM_FOODS } from '../foodData';

interface DietProps {
  user: any;
  onUpdateUser?: (newData: any) => void;
}

const Diet: React.FC<DietProps> = ({ user, onUpdateUser }) => {
  const [showMealModal, setShowMealModal] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState<string | null>(null);
  const [newMeal, setNewMeal] = useState({ name: '', time: '08:00' });
  const [foodSearch, setFoodSearch] = useState('');
  const [quantity, setQuantity] = useState<number>(100);
  const [selectedUnit, setSelectedUnit] = useState<'g' | 'un' | 'ml'>('g');
  const [baseFood, setBaseFood] = useState<FoodItem | null>(null);
  const [newFood, setNewFood] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0 });

  const meals = user?.mealHistory || [];
  const userLibrary = user?.foodDatabase || [];
  const allAvailableFoods = useMemo(() => [...SYSTEM_FOODS, ...userLibrary], [userLibrary]);

  const totals = useMemo(() => {
    return meals.reduce((acc: any, meal: Meal) => {
      if (meal.status !== 'completed') return acc;
      return {
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fat: acc.fat + (meal.fat || 0),
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [meals]);

  const updateMealStatus = (mealId: string, status: 'completed' | 'failed' | 'pending') => {
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        return { ...m, status, lastStatusDate: new Date().toISOString() };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
  };

  const addMeal = () => {
    if (!newMeal.name) return;
    const meal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      name: newMeal.name,
      time: newMeal.time,
      calories: 0, protein: 0, carbs: 0, fat: 0,
      status: 'pending',
      items: []
    };
    onUpdateUser?.({ ...user, mealHistory: [...meals, meal] });
    setShowMealModal(false);
  };

  const removeMeal = (id: string) => {
    onUpdateUser?.({ ...user, mealHistory: meals.filter((m: Meal) => m.id !== id) });
  };

  const addFood = (mealId: string) => {
    if (!newFood.name) return;
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        const foodWithQty = { ...newFood, name: `${newFood.name} (${quantity}${selectedUnit})` };
        const items = [...(m.items || []), { ...foodWithQty, id: Math.random().toString() }];
        return {
          ...m,
          items,
          calories: items.reduce((sum: number, i: any) => sum + (i.calories || 0), 0),
          protein: items.reduce((sum: number, i: any) => sum + (i.protein || 0), 0),
          carbs: items.reduce((sum: number, i: any) => sum + (i.carbs || 0), 0),
          fat: items.reduce((sum: number, i: any) => sum + (i.fat || 0), 0),
        };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
    setFoodSearch(''); setBaseFood(null); setShowFoodModal(null);
  };

  const removeFood = (mealId: string, foodId: string) => {
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        const items = (m.items || []).filter((i: any) => i.id !== foodId);
        return {
          ...m,
          items,
          calories: items.reduce((sum: number, i: any) => sum + (i.calories || 0), 0),
          protein: items.reduce((sum: number, i: any) => sum + (i.protein || 0), 0),
          carbs: items.reduce((sum: number, i: any) => sum + (i.carbs || 0), 0),
          fat: items.reduce((sum: number, i: any) => sum + (i.fat || 0), 0),
        };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
  };

  useEffect(() => {
    if (baseFood) {
      let multiplier = (selectedUnit === 'g' || selectedUnit === 'ml') 
        ? quantity / 100 
        : (quantity * (baseFood.gramsPerUnit || 100)) / 100;
      setNewFood({
        name: baseFood.name,
        calories: Math.round(baseFood.calories * multiplier),
        protein: parseFloat((baseFood.protein * multiplier).toFixed(1)),
        carbs: parseFloat((baseFood.carbs * multiplier).toFixed(1)),
        fat: parseFloat((baseFood.fat * multiplier).toFixed(1))
      });
    }
  }, [quantity, selectedUnit, baseFood]);

  const filteredFoods = useMemo(() => {
    if (!foodSearch || baseFood) return [];
    return allAvailableFoods.filter((f: any) => f.name.toLowerCase().includes(foodSearch.toLowerCase())).slice(0, 10);
  }, [foodSearch, baseFood, allAvailableFoods]);

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom duration-500 pb-28">
      <GlassCard className="p-5 bg-gradient-to-br from-blue-900/10 to-transparent border-blue-500/10">
        <h4 className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-4">Consumo Concluído (Check-in)</h4>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div><p className="text-lg font-black">{totals.calories.toFixed(0)}</p><p className="text-[8px] text-gray-500 uppercase font-bold">Kcal</p></div>
          <div><p className="text-lg font-black text-purple-400">{totals.protein.toFixed(0)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Prot</p></div>
          <div><p className="text-lg font-black text-green-400">{totals.carbs.toFixed(0)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Carb</p></div>
          <div><p className="text-lg font-black text-yellow-500">{totals.fat.toFixed(1)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Gord</p></div>
        </div>
      </GlassCard>

      <div className="flex flex-col gap-4">
        {meals.map((m: Meal) => (
          <GlassCard key={m.id} className={`p-0 overflow-hidden border-2 transition-all duration-500 ${m.status === 'completed' ? 'border-green-500/40 bg-green-500/5' : m.status === 'failed' ? 'border-red-500/40 bg-red-500/5' : 'border-white/5'}`}>
            <div className="p-4 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${m.status === 'completed' ? 'bg-green-500/20 text-green-400' : m.status === 'failed' ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                  {m.status === 'completed' ? <Check size={18} /> : m.status === 'failed' ? <AlertCircle size={18} /> : <Utensils size={18} />}
                </div>
                <div className="text-left">
                  <h5 className="font-bold text-sm text-white">{m.name}</h5>
                  <div className="flex items-center gap-1 text-[10px] text-gray-500"><Clock size={10} /> {m.time}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs font-black text-blue-400">{m.calories.toFixed(0)} kcal</span>
                <button onClick={() => removeMeal(m.id)} className="p-2 text-gray-700 hover:text-red-400"><Trash2 size={16} /></button>
              </div>
            </div>
            <div className="px-4 py-3 border-y border-white/[0.03] flex justify-between items-center">
              <p className="text-[8px] text-gray-500 uppercase font-black">Check-in:</p>
              <div className="flex gap-2">
                <button onClick={() => updateMealStatus(m.id, 'completed')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase ${m.status === 'completed' ? 'bg-green-500 text-white' : 'bg-white/5 text-gray-500'}`}>Concluir</button>
                <button onClick={() => updateMealStatus(m.id, 'failed')} className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase ${m.status === 'failed' ? 'bg-red-500 text-white' : 'bg-white/5 text-gray-500'}`}>Falhar</button>
              </div>
            </div>
            <div className="p-4 flex flex-col gap-2">
              {m.items?.map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0 group text-left">
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-gray-300">{item.name}</span>
                    <span className="text-[9px] text-gray-600 uppercase font-bold">{item.calories.toFixed(0)} kcal • {item.protein}g P</span>
                  </div>
                  <button onClick={() => removeFood(m.id, item.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-700 hover:text-red-400"><X size={12} /></button>
                </div>
              ))}
              <button onClick={() => { setShowFoodModal(m.id); setFoodSearch(''); setBaseFood(null); setQuantity(100); }} className="mt-2 w-full py-2 border border-dashed border-white/10 rounded-xl text-[9px] font-bold uppercase text-gray-500 hover:text-blue-400 transition-all flex items-center justify-center gap-2">
                <Plus size={12} /> Adicionar Alimento
              </button>
            </div>
          </GlassCard>
        ))}
        <button onClick={() => setShowMealModal(true)} className="w-full h-20 glass rounded-[28px] border-dashed border-2 border-blue-500/20 flex flex-col items-center justify-center gap-2 text-blue-400 hover:bg-blue-500/5">
          <Plus size={20} /><span className="text-[10px] font-black uppercase tracking-[0.2em]">Nova Refeição</span>
        </button>
      </div>

      {showFoodModal && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6">
          <GlassCard className="w-full max-w-[340px] p-6 border-white/10 shadow-2xl flex flex-col gap-5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2"><Apple size={18} className="text-blue-400" /><h3 className="text-sm font-black uppercase">Adicionar Item</h3></div>
              <button onClick={() => setShowFoodModal(null)} className="p-1 text-gray-500 hover:text-white"><X size={20} /></button>
            </div>
            <div className="flex flex-col gap-4">
              {!baseFood ? (
                <div className="flex flex-col gap-2 relative">
                  <input className="glass rounded-xl px-4 py-3 text-sm focus:outline-none" placeholder="Pesquisar..." value={foodSearch} onChange={e => setFoodSearch(e.target.value)} />
                  {filteredFoods.length > 0 && (
                    <div className="absolute top-full left-0 right-0 z-[110] glass rounded-xl mt-1 border-white/10 max-h-40 overflow-y-auto">
                      {filteredFoods.map((food: any) => (
                        <button key={food.id} onClick={() => { setBaseFood(food); setSelectedUnit(food.unit || 'g'); }} className="w-full p-3 text-left hover:bg-white/5 border-b border-white/5 last:border-0">
                          <span className="text-xs font-bold block">{food.name}</span>
                          <span className="text-[8px] text-gray-500 uppercase">{food.calories} kcal / 100{food.unit}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="animate-in fade-in duration-300 flex flex-col gap-4">
                  <div className="flex items-center justify-between p-3 glass rounded-xl border-blue-500/20">
                     <span className="text-xs font-bold">{baseFood.name}</span>
                     <button onClick={() => setBaseFood(null)} className="text-[8px] font-black uppercase text-blue-400">Trocar</button>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] text-gray-500 uppercase font-black">Quantidade ({selectedUnit})</label>
                    <input type="number" className="glass rounded-2xl p-4 text-xl font-black focus:outline-none" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value) || 0)} />
                  </div>
                  <button onClick={() => addFood(showFoodModal)} className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-[11px] font-black uppercase text-white shadow-xl shadow-blue-500/20">Salvar Item</button>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Diet;
