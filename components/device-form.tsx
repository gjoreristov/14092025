"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { NetworkDevice } from './device-manager';
import { validateIP, validateMAC } from '@/lib/validation';
import { suggestDeviceDescription, getMACManufacturer } from '@/lib/openai';
import { Sparkles, Loader2 } from 'lucide-react';

interface DeviceFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (device: Omit<NetworkDevice, 'id' | 'createdAt'>) => void;
  device?: NetworkDevice | null;
  isEditing?: boolean;
}

export function DeviceForm({ isOpen, onClose, onSubmit, device, isEditing = false }: DeviceFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    ip: '',
    mac: '',
    description: '',
    room: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingSuggestion, setIsGeneratingSuggestion] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    description: string;
    deviceType: string;
    confidence: number;
  } | null>(null);

  useEffect(() => {
    if (device && isEditing) {
      setFormData({
        name: device.name,
        ip: device.ip,
        mac: device.mac,
        description: device.description,
        room: device.room
      });
    } else {
      setFormData({
        name: '',
        ip: '',
        mac: '',
        description: '',
        room: ''
      });
    }
    setErrors({});
  }, [device, isEditing, isOpen]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Required fields
    if (!formData.name.trim()) {
      newErrors.name = 'Device name is required';
    }

    if (!formData.ip.trim()) {
      newErrors.ip = 'IP address is required';
    } else if (!validateIP(formData.ip)) {
      newErrors.ip = 'Please enter a valid IP address (e.g., 192.168.1.1)';
    }

    if (!formData.mac.trim()) {
      newErrors.mac = 'MAC address is required';
    } else if (!validateMAC(formData.mac)) {
      newErrors.mac = 'Please enter a valid MAC address (e.g., 00:11:22:33:44:55)';
    }

    if (!formData.room.trim()) {
      newErrors.room = 'Room location is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    onSubmit(formData);
    setIsSubmitting(false);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: '',
      ip: '',
      mac: '',
      description: '',
      room: ''
    });
    setErrors({});
    setIsSubmitting(false);
    setSuggestion(null);
    onClose();
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleGenerateSuggestion = async () => {
    if (!formData.ip || !formData.mac) {
      setErrors(prev => ({
        ...prev,
        suggestion: 'Please enter IP and MAC address first'
      }));
      return;
    }

    if (!validateIP(formData.ip) || !validateMAC(formData.mac)) {
      setErrors(prev => ({
        ...prev,
        suggestion: 'Please enter valid IP and MAC addresses'
      }));
      return;
    }

    setIsGeneratingSuggestion(true);
    setErrors(prev => ({ ...prev, suggestion: '' }));

    try {
      const result = await suggestDeviceDescription(
        formData.ip,
        formData.mac,
        formData.name || undefined
      );
      
      setSuggestion(result);
      
      // Auto-fill description if it's empty
      if (!formData.description.trim()) {
        setFormData(prev => ({
          ...prev,
          description: result.description
        }));
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        suggestion: 'Failed to generate suggestion. Please try again.'
      }));
    } finally {
      setIsGeneratingSuggestion(false);
    }
  };

  const applySuggestion = () => {
    if (suggestion) {
      setFormData(prev => ({
        ...prev,
        description: suggestion.description
      }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-900 mb-2">
            {isEditing ? 'Edit Device' : 'Add New Device'}
          </DialogTitle>
          <p className="text-slate-600 text-sm">
            {isEditing ? 'Update device information below' : 'Fill in the details to add a new network device'}
          </p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          {/* Device Name - Full Width */}
          <div className="space-y-3">
            <Label htmlFor="name" className="text-sm font-semibold text-slate-700 flex items-center">
              Device Name
              <span className="text-red-500 ml-1">*</span>
            </Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="Enter device name"
              className={`h-12 text-base transition-all duration-200 ${
                errors.name 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                  : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
              }`}
            />
            {errors.name && (
              <p className="text-sm text-red-600 flex items-center mt-1">
                <span className="inline-block w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                {errors.name}
              </p>
            )}
          </div>

          {/* Network Information Section */}
          <div className="bg-slate-50 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-3"></div>
              Network Information
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="ip" className="text-sm font-semibold text-slate-700 flex items-center">
                  IP Address
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="ip"
                  value={formData.ip}
                  onChange={(e) => handleInputChange('ip', e.target.value)}
                  placeholder="192.168.1.1"
                  className={`h-12 text-base font-mono transition-all duration-200 ${
                    errors.ip 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                      : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                />
                {errors.ip && (
                  <p className="text-sm text-red-600 flex items-center mt-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    {errors.ip}
                  </p>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="mac" className="text-sm font-semibold text-slate-700 flex items-center">
                  MAC Address
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                <Input
                  id="mac"
                  value={formData.mac}
                  onChange={(e) => handleInputChange('mac', e.target.value.toUpperCase())}
                  placeholder="00:11:22:33:44:55"
                  className={`h-12 text-base font-mono transition-all duration-200 ${
                    errors.mac 
                      ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                      : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                />
                {errors.mac && (
                  <p className="text-sm text-red-600 flex items-center mt-1">
                    <span className="inline-block w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                    {errors.mac}
                  </p>
                )}
              </div>
              
              {/* MAC Manufacturer Info */}
              {formData.mac && validateMAC(formData.mac) && (
                <div className="text-xs text-slate-500 bg-slate-50 p-2 rounded">
                  <strong>Manufacturer:</strong> {getMACManufacturer(formData.mac)}
                </div>
              )}
            </div>
          </div>

          {/* Location Information Section */}
          <div className="bg-green-50 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-3"></div>
              Location Information
            </h3>
            
            <div className="space-y-3">
              <Label htmlFor="room" className="text-sm font-semibold text-slate-700 flex items-center">
                Room Location
                <span className="text-red-500 ml-1">*</span>
              </Label>
              <Input
                id="room"
                value={formData.room}
                onChange={(e) => handleInputChange('room', e.target.value)}
                placeholder="Enter room location (e.g., Server Room, Office 101)"
                className={`h-12 text-base transition-all duration-200 ${
                  errors.room 
                    ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-slate-300 focus:border-blue-500 focus:ring-blue-500/20'
                }`}
              />
              {errors.room && (
                <p className="text-sm text-red-600 flex items-center mt-1">
                  <span className="inline-block w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                  {errors.room}
                </p>
              )}
            </div>
          </div>

          {/* Additional Information Section */}
          <div className="bg-purple-50 rounded-xl p-6 space-y-4">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <div className="w-2 h-2 bg-purple-500 rounded-full mr-3"></div>
              Additional Information
            </h3>
            
            {/* AI Suggestion Section */}
            <div className="bg-white rounded-lg p-4 border border-purple-200">
              <div className="flex items-center justify-between mb-3">
                <Label className="text-sm font-semibold text-slate-700 flex items-center">
                  <Sparkles className="h-4 w-4 mr-2 text-purple-600" />
                  AI-Powered Description Suggestion
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleGenerateSuggestion}
                  disabled={isGeneratingSuggestion || !formData.ip || !formData.mac}
                  className="text-purple-600 border-purple-200 hover:bg-purple-50"
                >
                  {isGeneratingSuggestion ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3 w-3 mr-1" />
                      Generate
                    </>
                  )}
                </Button>
              </div>
              
              {suggestion && (
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-3 rounded-lg border border-purple-100">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-slate-800 mb-1">
                        Suggested Device Type: <span className="text-purple-700">{suggestion.deviceType}</span>
                      </div>
                      <div className="text-sm text-slate-600 mb-2">
                        {suggestion.description}
                      </div>
                      <div className="flex items-center text-xs text-slate-500">
                        <div className="flex items-center mr-3">
                          <div className={`w-2 h-2 rounded-full mr-1 ${
                            suggestion.confidence >= 7 ? 'bg-green-500' :
                            suggestion.confidence >= 4 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}></div>
                          Confidence: {suggestion.confidence}/10
                        </div>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={applySuggestion}
                      className="ml-2 text-xs"
                    >
                      Apply
                    </Button>
                  </div>
                </div>
              )}
              
              {errors.suggestion && (
                <p className="text-sm text-red-600 flex items-center mt-2">
                  <span className="inline-block w-1 h-1 bg-red-500 rounded-full mr-2"></span>
                  {errors.suggestion}
                </p>
              )}
              
              <p className="text-xs text-slate-500 mt-2">
                AI analyzes IP patterns and MAC manufacturer to suggest device descriptions.
              </p>
            </div>
            <div className="space-y-3">
              <Label htmlFor="description" className="text-sm font-semibold text-slate-700">
                Description
                <span className="text-slate-500 ml-1 font-normal">(Optional)</span>
              </Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Enter device description, notes, or additional details..."
                className="min-h-[100px] text-base resize-none transition-all duration-200 border-slate-300 focus:border-blue-500 focus:ring-blue-500/20"
                rows={4}
              />
              <p className="text-xs text-slate-500 mt-1">
                Provide any additional details about this device that might be helpful for identification or maintenance.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3 pt-6 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isSubmitting}
              className="h-12 px-6 text-base font-medium border-slate-300 hover:bg-slate-50 transition-all duration-200"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-12 px-8 text-base font-medium bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02]"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </div>
              ) : (
                isEditing ? 'Update Device' : 'Add Device'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}