import React, { useEffect, useState } from 'react';
import {
  fetchDeviceBrandData,
  fetchDeviceModelData,
  fetchAppStateData,
  fetchLocationData,
  fetchTimeDistributionData,
  fetchSpeedDistributionData
} from './services/api';

import BarChartWidget from './components/charts/BarChartWidget';
import PieChartWidget from './components/charts/PieChartWidget';
import LineChartWidget from './components/charts/LineChartWidget';
import MapWidget from './components/MapWidget';
import AiAssistantWidget from './components/AiAssistantWidget';

function App() {
  const [data, setData] = useState({
    brands: [],
    models: [],
    appStates: [],
    locations: [],
    timeDist: [],
    speedDist: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        const [
          brandsData,
          modelsData,
          statesData,
          locationsData,
          timeDistData,
          speedDistData
        ] = await Promise.all([
          fetchDeviceBrandData(),
          fetchDeviceModelData(),
          fetchAppStateData(),
          fetchLocationData(),
          fetchTimeDistributionData(),
          fetchSpeedDistributionData()
        ]);

        setData({
          brands: brandsData,
          models: modelsData,
          appStates: statesData,
          locations: locationsData,
          timeDist: timeDistData,
          speedDist: speedDistData
        });
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, []);

  return (
    <div className="min-h-screen p-6 md:p-8">
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between border-b border-slate-700 pb-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Telemetry<span className="text-indigo-500">Analytics</span></h1>
          <p className="text-slate-400 mt-1">Real-time overview of 31k+ tracking records</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center gap-4 text-sm font-medium">
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.15)]">System Healthy</span>
        </div>
      </header>

      {loading ? (
        <div className="flex h-[60vh] items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-slate-700 border-t-indigo-500 animate-spin"></div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <AiAssistantWidget />
            </div>
            <div className="lg:col-span-1">
              <PieChartWidget
                title="App State Distribution"
                data={data.appStates}
                colors={['#10b981', '#64748b', '#ef4444']}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <BarChartWidget title="Top Device Brands" data={data.brands} color="#6366f1" />
            <BarChartWidget title="Top Device Models" data={data.models} color="#8b5cf6" />
            <PieChartWidget title="Speed Buckets (mph)" data={data.speedDist} nameKey="range" dataKey="count" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <LineChartWidget title="Events Over Time" data={data.timeDist} color="#ec4899" />
            <MapWidget title="Recent Global Telemetry" locations={data.locations} />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
