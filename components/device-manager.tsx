"use client";

import { useState } from 'react';
import { Plus, Edit, Trash2, Network, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { DeviceForm } from './device-form';
import { DeviceTable } from './device-table';
import { DeleteDialog } from './delete-dialog';
import { PingDialog } from './ping-dialog';
import { useAuth } from './auth-context';

export interface NetworkDevice {
  id: string;
  name: string;
  ip: string;
  mac: string;
  description: string;
  room: string;
  createdAt: Date;
}

interface DeviceManagerProps {
  devices: NetworkDevice[];
  setDevices: React.Dispatch<React.SetStateAction<NetworkDevice[]>>;
}

export function DeviceManager({ devices, setDevices }: DeviceManagerProps) {
  const { user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState<NetworkDevice | null>(null);
  const [deviceToDelete, setDeviceToDelete] = useState<NetworkDevice | null>(null);
  const [deviceToPing, setDeviceToPing] = useState<NetworkDevice | null>(null);

  const filteredDevices = devices.filter(device =>
    device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.ip.includes(searchTerm) ||
    device.mac.toLowerCase().includes(searchTerm.toLowerCase()) ||
    device.room.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const canEdit = user?.role === 'administrator';
  const canDelete = user?.role === 'administrator';

  const handleAddDevice = (deviceData: Omit<NetworkDevice, 'id' | 'createdAt'>) => {
    const newDevice: NetworkDevice = {
      ...deviceData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setDevices(prev => [...prev, newDevice]);
    setIsFormOpen(false);
  };

  const handleEditDevice = (deviceData: Omit<NetworkDevice, 'id' | 'createdAt'>) => {
    if (!editingDevice) return;
    
    setDevices(prev =>
      prev.map(device =>
        device.id === editingDevice.id
          ? { ...device, ...deviceData }
          : device
      )
    );
    setEditingDevice(null);
    setIsFormOpen(false);
  };

  const handleDeleteDevice = () => {
    if (!deviceToDelete) return;
    
    setDevices(prev => prev.filter(device => device.id !== deviceToDelete.id));
    setDeviceToDelete(null);
  };

  const openEditForm = (device: NetworkDevice) => {
    setEditingDevice(device);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingDevice(null);
  };

  return (
    <div className="space-y-6">
      <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Network className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <CardTitle className="text-xl text-slate-900">Device Overview</CardTitle>
                <p className="text-sm text-slate-500 mt-1">
                  {devices.length} devices configured • {user?.role === 'administrator' ? 'Full Access' : 'View & Add Only'}
                </p>
              </div>
            </div>
            <Button 
              onClick={() => setIsFormOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Device
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
            <Input
              placeholder="Search devices by name, IP, MAC, or room..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-slate-200 focus:border-blue-500 focus:ring-blue-500/20"
            />
          </div>

          <DeviceTable 
            devices={filteredDevices}
            onEdit={canEdit ? openEditForm : undefined}
            onDelete={canDelete ? setDeviceToDelete : undefined}
            onPing={setDeviceToPing}
            userRole={user?.role || 'user'}
          />
        </CardContent>
      </Card>

      <DeviceForm
        isOpen={isFormOpen}
        onClose={closeForm}
        onSubmit={editingDevice ? handleEditDevice : handleAddDevice}
        device={editingDevice}
        isEditing={!!editingDevice}
      />

      <DeleteDialog
        isOpen={!!deviceToDelete}
        onClose={() => setDeviceToDelete(null)}
        onConfirm={handleDeleteDevice}
        deviceName={deviceToDelete?.name || ''}
      />

      <PingDialog
        isOpen={!!deviceToPing}
        onClose={() => setDeviceToPing(null)}
        device={deviceToPing}
      />
    </div>
  );
}