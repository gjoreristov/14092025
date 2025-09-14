"use client";

import { AuthProvider, useAuth } from '@/components/auth-context';
import { LoginForm } from '@/components/login-form';
import { Header } from '@/components/header';
import { DeviceManager } from '@/components/device-manager';
import { Dashboard } from '@/components/dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';

function AppContent() {
  const { user, isLoading } = useAuth();
  const [devices, setDevices] = useState([
    {
      id: '1',
      name: 'Main Router',
      ip: '192.168.1.1',
      mac: '00:11:22:33:44:55',
      description: 'Primary network gateway',
      room: 'Server Room',
      createdAt: new Date('2024-01-01')
    },
    {
      id: '2',
      name: 'Office Switch',
      ip: '192.168.1.10',
      mac: 'AA:BB:CC:DD:EE:FF',
      description: '24-port managed switch',
      room: 'Main Office',
      createdAt: new Date('2024-01-02')
    },
    {
      id: '3',
      name: 'Printer HP LaserJet',
      ip: '192.168.1.150',
      mac: '11:22:33:44:55:66',
      description: 'Network printer for office use',
      room: 'Main Office',
      createdAt: new Date('2024-01-03')
    },
    {
      id: '4',
      name: 'WiFi Access Point',
      ip: '192.168.1.20',
      mac: '77:88:99:AA:BB:CC',
      description: 'Wireless access point for guest network',
      room: 'Reception',
      createdAt: new Date('2024-01-04')
    },
    {
      id: '5',
      name: 'File Server',
      ip: '192.168.1.50',
      mac: 'DD:EE:FF:00:11:22',
      description: 'Central file storage server',
      room: 'Server Room',
      createdAt: new Date('2024-01-05')
    }
  ]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 max-w-md">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="devices">Device Manager</TabsTrigger>
          </TabsList>
          
          <TabsContent value="dashboard">
            <Dashboard devices={devices} />
          </TabsContent>
          
          <TabsContent value="devices">
            <DeviceManager devices={devices} setDevices={setDevices} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}