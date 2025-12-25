
import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Package, 
  ShoppingCart, 
  Tag, 
  Award, 
  Calendar, 
  Users,
  Filter,
  Download,
  Layers,
  Star
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie, 
  Legend 
} from 'recharts';
import { KTM_SALES_DATA } from '../mockData';
import { formatCurrency, formatNumber } from '../utils/formatters';
import { KPICard } from './KPICard';
import { PerformanceLeaderboard } from './PerformanceLeaderboard';
import { SaleRecord } from '../types';

const COLORS = ['#ff6600', '#ff8c40', '#ffb380', '#2a2a2a', '#444444'];
const MONTHS_FR = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const MONTHS_SHORT = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sept', 'Oct', 'Nov', 'Déc'];

const Dashboard: React.FC = () => {
  const [dateRange, setDateRange] = useState('2024');

  const filteredData = useMemo(() => {
    if (dateRange === 'All') return KTM_SALES_DATA;
    return KTM_SALES_DATA.filter(d => d.date_vente.startsWith(dateRange));
  }, [dateRange]);

  // Chart Data: Revenue by Month
  const evolutionData = useMemo(() => {
    if (dateRange !== 'All') {
      return MONTHS_SHORT.map((monthName, index) => {
        const monthNum = (index + 1).toString().padStart(2, '0');
        const monthKey = `${dateRange}-${monthNum}`;
        const ca = filteredData
          .filter(d => d.date_vente.startsWith(monthKey))
          .reduce((sum, curr) => sum + curr.prix_vente_ttc_dh, 0);
        return { month: monthName, fullMonth: MONTHS_FR[index], ca };
      });
    }

    const months: Record<string, number> = {};
    filteredData.forEach(d => {
      const month = d.date_vente.substring(0, 7);
      months[month] = (months[month] || 0) + d.prix_vente_ttc_dh;
    });
    return Object.entries(months)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([month, ca]) => ({ month, fullMonth: month, ca }));
  }, [filteredData, dateRange]);

  // Calculations
  const stats = useMemo(() => {
    const totalCA = filteredData.reduce((acc, curr) => acc + curr.prix_vente_ttc_dh, 0);
    const totalVolume = filteredData.length;
    
    // Top Month
    const bestMonthObj = [...evolutionData].sort((a, b) => b.ca - a.ca)[0];
    const topMonth = bestMonthObj && bestMonthObj.ca > 0 ? bestMonthObj.fullMonth : 'N/A';

    // Top Category
    const catMap: Record<string, number> = {};
    filteredData.forEach(d => catMap[d.categorie] = (catMap[d.categorie] || 0) + 1);
    const topCategory = Object.entries(catMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    // Top Model
    const modelMap: Record<string, number> = {};
    filteredData.forEach(d => modelMap[d.modele] = (modelMap[d.modele] || 0) + 1);
    const topModel = Object.entries(modelMap).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A';

    return { totalCA, totalVolume, topMonth, topCategory, topModel };
  }, [filteredData, evolutionData]);

  // Chart Data: Revenue by Category
  const categoryMixData = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredData.forEach(d => {
      categories[d.categorie] = (categories[d.categorie] || 0) + d.prix_vente_ttc_dh;
    });
    return Object.entries(categories)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // Chart Data: Mix Model
  const modelMixData = useMemo(() => {
    const models: Record<string, number> = {};
    filteredData.forEach(d => {
      models[d.modele] = (models[d.modele] || 0) + d.prix_vente_ttc_dh;
    });
    return Object.entries(models)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // Chart Data: Segmentation B2B vs B2C
  const segmentationData = useMemo(() => {
    const seg: Record<string, number> = { B2C: 0, B2B: 0 };
    filteredData.forEach(d => seg[d.type_client]++);
    return Object.entries(seg).map(([name, value]) => ({ name, value }));
  }, [filteredData]);

  // Leaderboard Data: Clients
  const clientPerformance = useMemo(() => {
    const performance: Record<string, { ca: number, count: number }> = {};
    filteredData.forEach(d => {
      if (!performance[d.type_client]) performance[d.type_client] = { ca: 0, count: 0 };
      performance[d.type_client].ca += d.prix_vente_ttc_dh;
      performance[d.type_client].count += 1;
    });
    return Object.entries(performance)
      .map(([name, stats]) => ({ name, value: stats.ca, count: stats.count }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  // Leaderboard Data: Revendeurs
  const revendeurPerformance = useMemo(() => {
    const performance: Record<string, { ca: number, count: number }> = {};
    filteredData.forEach(d => {
      if (!performance[d.revendeur]) performance[d.revendeur] = { ca: 0, count: 0 };
      performance[d.revendeur].ca += d.prix_vente_ttc_dh;
      performance[d.revendeur].count += 1;
    });
    return Object.entries(performance)
      .map(([name, stats]) => ({ name, value: stats.ca, count: stats.count }))
      .sort((a, b) => b.value - a.value);
  }, [filteredData]);

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-4 md:p-8 text-sm md:text-base">
      {/* Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold flex items-center">
            <span className="bg-[#ff6600] text-black px-2 py-1 rounded mr-3">KTM</span>
            DASHBOARD VENTES
          </h1>
          <p className="text-gray-400 mt-1">Analyse des performances commerciales et BI</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <select 
              className="bg-[#1a1a1a] border border-[#2a2a2a] text-white rounded-lg pl-10 pr-4 py-2 appearance-none focus:outline-none focus:border-[#ff6600]"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
            >
              <option value="2024">Exercice 2024</option>
              <option value="2023">Exercice 2023</option>
              <option value="All">Historique complet</option>
            </select>
          </div>
          <button className="flex items-center space-x-2 bg-[#ff6600] hover:bg-[#e65c00] text-white px-4 py-2 rounded-lg font-semibold transition-colors">
            <Download className="w-4 h-4" />
            <span>Export XLS</span>
          </button>
        </div>
      </header>

      {/* KPI Section */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10">
        <KPICard title="CA Global" value={formatCurrency(stats.totalCA)} icon={TrendingUp} trend={dateRange === '2024' ? "12.5%" : undefined} trendUp={true} />
        <KPICard title="Ventes (Unités)" value={formatNumber(stats.totalVolume)} icon={Package} />
        <KPICard title="Top Mois" value={stats.topMonth} icon={Star} />
        <KPICard title="Top Catégorie" value={stats.topCategory} icon={Tag} />
        <KPICard title="Top Modèle" value={stats.topModel} icon={Award} />
      </section>

      {/* Main Analysis Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Evolution CA Area Chart */}
        <div className="lg:col-span-2 bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 shadow-lg">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-semibold flex items-center">
              <Calendar className="w-5 h-5 mr-2 text-[#ff6600]" />
              Évolution du Chiffre d'Affaires {dateRange !== 'All' ? `(${dateRange})` : ''}
            </h3>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData}>
                <defs>
                  <linearGradient id="colorCa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ff6600" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ff6600" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" vertical={false} />
                <XAxis dataKey="month" stroke="#666" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => val === 0 ? '0' : `${(val / 1000).toFixed(0)}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px' }} 
                  itemStyle={{ color: '#ff6600' }} 
                  formatter={(val: number) => [formatCurrency(val), 'CA']} 
                />
                <Area type="monotone" dataKey="ca" stroke="#ff6600" fillOpacity={1} fill="url(#colorCa)" strokeWidth={3} animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Segmentation Pie Chart */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-8 flex items-center">
            <Users className="w-5 h-5 mr-2 text-[#ff6600]" />
            Segmentation Client
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={segmentationData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={8} dataKey="value" animationDuration={1500}>
                  {segmentationData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px' }} 
                  itemStyle={{ color: '#ff6600' }}
                />
                <Legend iconType="circle" verticalAlign="bottom" wrapperStyle={{ paddingTop: '20px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 p-4 bg-[#0d0d0d] rounded-lg border border-[#2a2a2a]">
            <p className="text-xs text-gray-400 uppercase font-bold tracking-widest mb-1">Observation</p>
            <p className="text-sm text-gray-300">
              {segmentationData.find(d => d.name === 'B2B')?.value > segmentationData.find(d => d.name === 'B2C')?.value 
                ? "B2B : Croissance flottes." : "B2C : Pilier retail."}
            </p>
          </div>
        </div>
      </div>

      {/* Grid for Leaderboards and Category Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Category Analysis (Horizontal Bar Chart) */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-6 flex items-center">
            <Layers className="w-5 h-5 mr-2 text-[#ff6600]" />
            Chiffre d'Affaires par Catégorie
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={categoryMixData} margin={{ left: 20, right: 40, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  stroke="#ccc" 
                  fontSize={12} 
                  axisLine={false} 
                  tickLine={false}
                  width={100}
                />
                <Tooltip 
                  cursor={{ fill: '#2a2a2a' }}
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px' }}
                  itemStyle={{ color: '#ff6600' }}
                  formatter={(val: number) => [formatCurrency(val), 'Revenue']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={1500}>
                  {categoryMixData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Models Analysis */}
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-xl p-6 shadow-lg">
          <h3 className="text-lg font-semibold mb-6 flex items-center">
            <Award className="w-5 h-5 mr-2 text-[#ff6600]" />
            Chiffre d'Affaires par modèle
          </h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={modelMixData} margin={{ left: 20, right: 40, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="name" 
                  stroke="#ccc" 
                  fontSize={12} 
                  axisLine={false} 
                  tickLine={false}
                  width={120}
                />
                <Tooltip 
                  cursor={{ fill: '#2a2a2a' }}
                  contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: '8px' }}
                  itemStyle={{ color: '#ff6600' }}
                  formatter={(val: number) => [formatCurrency(val), 'Revenue']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]} animationDuration={1500}>
                  {modelMixData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[(index + 1) % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Leaderboards Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <PerformanceLeaderboard title="Performance par client" data={clientPerformance} />
        <PerformanceLeaderboard title="Performance par Revendeur" data={revendeurPerformance} />
      </div>
    </div>
  );
};

export default Dashboard;
