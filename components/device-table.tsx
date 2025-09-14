"use client";

import { Edit, Trash2, Monitor, MapPin, Wifi } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { NetworkDevice } from './device-manager';
import { UserRole } from './auth-context';

interface DeviceTableProps {
  devices: NetworkDevice[];
  onEdit?: (device: NetworkDevice) => void;
  onDelete?: (device: NetworkDevice) => void;
  onPing?: (device: NetworkDevice) => void;
  userRole: UserRole;
}

export function DeviceTable({ devices, onEdit, onDelete, onPing, userRole }: DeviceTableProps) {
  if (devices.length === 0) {
    return (
      <div className="text-center py-12">
        <Monitor className="h-12 w-12 text-slate-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No devices found</h3>
        <p className="text-slate-500">
          No devices match your search criteria. Try adjusting your search terms.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="inline-block min-w-full align-middle">
        <div className="overflow-hidden shadow-sm ring-1 ring-black ring-opacity-5 rounded-lg">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Device
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Network Info
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Location
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {devices.map((device) => (
                <tr key={device.id} className="hover:bg-slate-50 transition-colors duration-150">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Monitor className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-slate-900">
                          {device.name}
                        </div>
                        <div className="text-sm text-slate-500">
                          Added {device.createdAt.toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
                      <Badge variant="secondary" className="font-mono text-xs">
                        IP: {device.ip}
                      </Badge>
                      <div className="text-xs text-slate-500 font-mono">
                        MAC: {device.mac}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-slate-900">
                      <MapPin className="h-4 w-4 text-slate-400 mr-2" />
                      {device.room}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-slate-900 max-w-xs truncate">
                      {device.description || (
                        <span className="text-slate-400 italic">No description</span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onPing?.(device)}
                        className="text-green-600 border-green-200 hover:bg-green-50"
                        title="Ping device"
                      >
                        <Wifi className="h-4 w-4" />
                      </Button>
                      {userRole === 'administrator' ? (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit?.(device)}
                            className="text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onDelete?.(device)}
                            className="text-red-600 border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <Badge variant="secondary" className="text-xs">
                          View Only
                        </Badge>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}