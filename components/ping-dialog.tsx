"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Wifi, 
  WifiOff, 
  Clock, 
  Activity, 
  AlertCircle, 
  CheckCircle,
  Loader2,
  BarChart3
} from 'lucide-react';
import { NetworkDevice } from './device-manager';
import { pingDevice, pingDeviceMultiple, PingResult, PingStats } from '@/lib/ping';

interface PingDialogProps {
  isOpen: boolean;
  onClose: () => void;
  device: NetworkDevice | null;
}

export function PingDialog({ isOpen, onClose, device }: PingDialogProps) {
  const [isPinging, setIsPinging] = useState(false);
  const [currentPing, setCurrentPing] = useState<number>(0);
  const [totalPings, setTotalPings] = useState<number>(4);
  const [results, setResults] = useState<PingResult[]>([]);
  const [stats, setStats] = useState<PingStats | null>(null);

  const handleSinglePing = async () => {
    if (!device) return;
    
    setIsPinging(true);
    setResults([]);
    setStats(null);
    
    try {
      const result = await pingDevice(device.ip);
      setResults([result]);
    } catch (error) {
      console.error('Ping failed:', error);
    } finally {
      setIsPinging(false);
    }
  };

  const handleMultiplePing = async () => {
    if (!device) return;
    
    setIsPinging(true);
    setResults([]);
    setStats(null);
    setCurrentPing(0);
    
    try {
      const { results: pingResults, stats: pingStats } = await pingDeviceMultiple(
        device.ip,
        totalPings,
        (result, current, total) => {
          setCurrentPing(current);
          setResults(prev => [...prev, result]);
        }
      );
      
      setStats(pingStats);
    } catch (error) {
      console.error('Multiple ping failed:', error);
    } finally {
      setIsPinging(false);
      setCurrentPing(0);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'timeout':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'offline':
        return <WifiOff className="h-4 w-4 text-red-600" />;
      default:
        return <AlertCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'online':
        return <Badge className="bg-green-100 text-green-800">Online</Badge>;
      case 'timeout':
        return <Badge className="bg-yellow-100 text-yellow-800">Timeout</Badge>;
      case 'offline':
        return <Badge className="bg-red-100 text-red-800">Offline</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  const handleClose = () => {
    setResults([]);
    setStats(null);
    setCurrentPing(0);
    onClose();
  };

  if (!device) return null;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 flex items-center">
            <Activity className="h-6 w-6 mr-3 text-blue-600" />
            Ping Test - {device.name}
          </DialogTitle>
          <div className="text-sm text-slate-600 mt-2">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <Wifi className="h-4 w-4 mr-1" />
                IP: {device.ip}
              </span>
              <span>MAC: {device.mac}</span>
              <span>Location: {device.room}</span>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Control Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleSinglePing}
              disabled={isPinging}
              className="flex-1 h-12 bg-blue-600 hover:bg-blue-700"
            >
              {isPinging && results.length === 0 ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Pinging...
                </>
              ) : (
                <>
                  <Wifi className="h-4 w-4 mr-2" />
                  Single Ping
                </>
              )}
            </Button>
            <Button
              onClick={handleMultiplePing}
              disabled={isPinging}
              variant="outline"
              className="flex-1 h-12 border-blue-200 text-blue-600 hover:bg-blue-50"
            >
              {isPinging && totalPings > 1 ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Pinging {currentPing}/{totalPings}
                </>
              ) : (
                <>
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Multiple Ping (4x)
                </>
              )}
            </Button>
          </div>

          {/* Progress Bar for Multiple Pings */}
          {isPinging && totalPings > 1 && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-slate-600">
                <span>Progress</span>
                <span>{currentPing}/{totalPings}</span>
              </div>
              <Progress value={(currentPing / totalPings) * 100} className="h-2" />
            </div>
          )}

          {/* Statistics Summary */}
          {stats && (
            <div className="bg-slate-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-blue-600" />
                Ping Statistics
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-slate-900">{stats.sent}</div>
                  <div className="text-sm text-slate-600">Sent</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{stats.received}</div>
                  <div className="text-sm text-slate-600">Received</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-red-600">{stats.lost}</div>
                  <div className="text-sm text-slate-600">Lost</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">{stats.lossPercentage}%</div>
                  <div className="text-sm text-slate-600">Loss</div>
                </div>
              </div>
              
              {stats.received > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-semibold text-slate-900">{stats.minResponseTime}ms</div>
                      <div className="text-xs text-slate-600">Min</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-slate-900">{stats.avgResponseTime}ms</div>
                      <div className="text-xs text-slate-600">Avg</div>
                    </div>
                    <div>
                      <div className="text-lg font-semibold text-slate-900">{stats.maxResponseTime}ms</div>
                      <div className="text-xs text-slate-600">Max</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Results List */}
          {results.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-lg font-semibold text-slate-900 flex items-center">
                <Activity className="h-5 w-5 mr-2 text-green-600" />
                Ping Results
              </h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {results.map((result, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg hover:shadow-sm transition-shadow"
                  >
                    <div className="flex items-center space-x-3">
                      {getStatusIcon(result.status)}
                      <div>
                        <div className="text-sm font-medium text-slate-900">
                          Ping #{index + 1}
                        </div>
                        <div className="text-xs text-slate-500">
                          {result.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      {result.success && (
                        <div className="text-sm text-slate-600">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {result.responseTime}ms
                        </div>
                      )}
                      {getStatusBadge(result.status)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* No Results Message */}
          {!isPinging && results.length === 0 && (
            <div className="text-center py-8">
              <Wifi className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Ready to Test Connectivity</h3>
              <p className="text-slate-500">
                Click "Single Ping" for a quick test or "Multiple Ping" for detailed statistics.
              </p>
            </div>
          )}

          {/* Close Button */}
          <div className="flex justify-end pt-4 border-t border-slate-200">
            <Button
              onClick={handleClose}
              variant="outline"
              className="px-6"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}