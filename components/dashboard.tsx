"use client";

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';
import { 
  Network, 
  Monitor, 
  MapPin, 
  Activity, 
  TrendingUp, 
  Shield,
  Wifi,
  Server,
  Printer,
  Router,
  Smartphone
} from 'lucide-react';
import { NetworkDevice } from './device-manager';

interface DashboardProps {
  devices: NetworkDevice[];
}

export function Dashboard({ devices }: DashboardProps) {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');

  // Calculate dashboard statistics
  const stats = useMemo(() => {
    const totalDevices = devices.length;
    const roomCounts = devices.reduce((acc, device) => {
      acc[device.room] = (acc[device.room] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const deviceTypes = devices.reduce((acc, device) => {
      // Simple device type detection based on IP and name
      let type = 'Unknown';
      const name = device.name.toLowerCase();
      const ip = device.ip;
      const lastOctet = parseInt(ip.split('.')[3]);

      if (name.includes('router') || name.includes('gateway') || lastOctet === 1) {
        type = 'Router';
      } else if (name.includes('switch') || name.includes('hub')) {
        type = 'Switch';
      } else if (name.includes('printer') || name.includes('print')) {
        type = 'Printer';
      } else if (name.includes('server') || (lastOctet >= 10 && lastOctet <= 50)) {
        type = 'Server';
      } else if (name.includes('access point') || name.includes('ap') || name.includes('wifi')) {
        type = 'Access Point';
      } else if (lastOctet > 100) {
        type = 'End Device';
      }

      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Generate mock network activity data
    const networkActivity = Array.from({ length: 24 }, (_, i) => ({
      hour: `${i.toString().padStart(2, '0')}:00`,
      traffic: Math.floor(Math.random() * 100) + 20,
      devices: Math.floor(Math.random() * totalDevices) + 1
    }));

    // Generate device addition timeline
    const deviceTimeline = devices
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .reduce((acc, device, index) => {
        const date = device.createdAt.toLocaleDateString();
        const existing = acc.find(item => item.date === date);
        if (existing) {
          existing.count += 1;
        } else {
          acc.push({ date, count: 1, total: index + 1 });
        }
        return acc;
      }, [] as Array<{ date: string; count: number; total: number }>);

    return {
      totalDevices,
      roomCounts,
      deviceTypes,
      networkActivity,
      deviceTimeline,
      activeDevices: Math.floor(totalDevices * 0.85), // Mock active devices
      networkHealth: 98, // Mock network health percentage
    };
  }, [devices]);

  const roomData = Object.entries(stats.roomCounts).map(([room, count]) => ({
    room,
    count,
    percentage: Math.round((count / stats.totalDevices) * 100)
  }));

  const deviceTypeData = Object.entries(stats.deviceTypes).map(([type, count]) => ({
    type,
    count,
    percentage: Math.round((count / stats.totalDevices) * 100)
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  const getDeviceIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'router': return <Router className="h-4 w-4" />;
      case 'switch': return <Network className="h-4 w-4" />;
      case 'printer': return <Printer className="h-4 w-4" />;
      case 'server': return <Server className="h-4 w-4" />;
      case 'access point': return <Wifi className="h-4 w-4" />;
      case 'end device': return <Smartphone className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Network Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Monitor your network infrastructure and device analytics
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className="bg-green-100 text-green-800">
            <Activity className="h-3 w-3 mr-1" />
            Network Healthy
          </Badge>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600">Total Devices</p>
                <p className="text-3xl font-bold text-blue-900">{stats.totalDevices}</p>
                <p className="text-xs text-blue-600 mt-1">
                  <TrendingUp className="h-3 w-3 inline mr-1" />
                  +2 this week
                </p>
              </div>
              <div className="p-3 bg-blue-200 rounded-full">
                <Monitor className="h-6 w-6 text-blue-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600">Active Devices</p>
                <p className="text-3xl font-bold text-green-900">{stats.activeDevices}</p>
                <p className="text-xs text-green-600 mt-1">
                  {Math.round((stats.activeDevices / stats.totalDevices) * 100)}% online
                </p>
              </div>
              <div className="p-3 bg-green-200 rounded-full">
                <Activity className="h-6 w-6 text-green-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-purple-600">Locations</p>
                <p className="text-3xl font-bold text-purple-900">{Object.keys(stats.roomCounts).length}</p>
                <p className="text-xs text-purple-600 mt-1">
                  Across building
                </p>
              </div>
              <div className="p-3 bg-purple-200 rounded-full">
                <MapPin className="h-6 w-6 text-purple-700" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-orange-600">Network Health</p>
                <p className="text-3xl font-bold text-orange-900">{stats.networkHealth}%</p>
                <p className="text-xs text-orange-600 mt-1">
                  <Shield className="h-3 w-3 inline mr-1" />
                  Excellent
                </p>
              </div>
              <div className="p-3 bg-orange-200 rounded-full">
                <Shield className="h-6 w-6 text-orange-700" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts and Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="devices">Device Types</TabsTrigger>
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="activity">Activity</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Device Types Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Network className="h-5 w-5 mr-2 text-blue-600" />
                  Device Types Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={deviceTypeData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ type, percentage }) => `${type} (${percentage}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {deviceTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Room Distribution */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2 text-green-600" />
                  Devices by Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={roomData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="room" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="devices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Device Type Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deviceTypeData.map((item, index) => (
                  <div key={item.type} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="p-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] + '20' }}>
                        {getDeviceIcon(item.type)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900">{item.type}</p>
                        <p className="text-sm text-slate-500">{item.count} devices</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-slate-900">{item.percentage}%</p>
                      <div className="w-20 h-2 bg-slate-200 rounded-full mt-1">
                        <div 
                          className="h-2 rounded-full" 
                          style={{ 
                            width: `${item.percentage}%`, 
                            backgroundColor: COLORS[index % COLORS.length] 
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="locations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Location Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {roomData.map((room, index) => (
                  <div key={room.room} className="p-4 border border-slate-200 rounded-lg hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium text-slate-900">{room.room}</h3>
                      <Badge variant="secondary">{room.count}</Badge>
                    </div>
                    <div className="w-full h-2 bg-slate-200 rounded-full">
                      <div 
                        className="h-2 bg-blue-500 rounded-full transition-all duration-300" 
                        style={{ width: `${room.percentage}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-slate-500 mt-2">{room.percentage}% of total devices</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="activity" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Network Traffic */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2 text-purple-600" />
                  Network Traffic (24h)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.networkActivity}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="hour" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="traffic" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Device Addition Timeline */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2 text-blue-600" />
                  Device Addition Timeline
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={stats.deviceTimeline}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="total" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}