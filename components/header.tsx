"use client";

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut, Shield, User } from 'lucide-react';
import { useAuth } from './auth-context';

export function Header() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const getRoleBadge = () => {
    if (user.role === 'administrator') {
      return (
        <Badge className="bg-blue-100 text-blue-800 hover:bg-blue-200">
          <Shield className="h-3 w-3 mr-1" />
          Administrator
        </Badge>
      );
    }
    return (
      <Badge className="bg-green-100 text-green-800 hover:bg-green-200">
        <User className="h-3 w-3 mr-1" />
        User
      </Badge>
    );
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Shield className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                Network Device Manager
              </h1>
              <p className="text-sm text-slate-600">
                Manage and monitor your network infrastructure
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <div className="text-sm font-medium text-slate-900">
                Welcome, {user.username}
              </div>
              <div className="flex justify-end mt-1">
                {getRoleBadge()}
              </div>
            </div>
            <Button
              variant="outline"
              onClick={logout}
              className="text-slate-600 border-slate-300 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}