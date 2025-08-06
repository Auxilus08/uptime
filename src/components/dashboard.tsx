'use client';

import { useState } from 'react';
import { useAuth } from '~/contexts/auth-context';
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { 
  Plus, 
  Globe, 
  Activity, 
  AlertTriangle, 
  Clock, 
  LogOut,
  Settings
} from "lucide-react";
import { api } from "~/trpc/react";
import { SiteForm } from './site-form';
import { SiteList } from './site-list';

export function Dashboard() {
  const { user, signOut } = useAuth();
  const [showAddSite, setShowAddSite] = useState(false);
  
  const { data: sites, isLoading, error } = api.site.getAll.useQuery(undefined, {
    refetchInterval: 30000, // Refetch every 30 seconds
    enabled: true, // Always try to fetch, even in demo mode
  });

  const { data: overallStats } = api.site.getOverallStats.useQuery(
    { days: 30 },
    {
      refetchInterval: 60000, // Refetch every minute
      enabled: true,
    }
  );

  // Handle errors gracefully
  if (error) {
    console.error('Error fetching sites:', error);
  }

  const totalSites = sites?.length ?? 0;
  const activeSites = sites?.filter(site => site.isActive).length ?? 0;
  const upSites = sites?.filter(site => 
    site.checks[0]?.status === 'up'
  ).length ?? 0;
  const downSites = sites?.filter(site => 
    site.checks[0]?.status === 'down' || site.checks[0]?.status === 'error'
  ).length ?? 0;
  
  const averageUptime = overallStats?.averageUptime ?? 0;

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Activity className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Uptime Monitor</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                Welcome, {user?.email}
              </span>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sites</CardTitle>
              <Globe className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalSites}</div>
              <p className="text-xs text-muted-foreground">
                {activeSites} active
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sites Up</CardTitle>
              <Activity className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{upSites}</div>
              <p className="text-xs text-muted-foreground">
                Currently online
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sites Down</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{downSites}</div>
              <p className="text-xs text-muted-foreground">
                Need attention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Uptime</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalSites === 0 ? '0%' : `${averageUptime.toFixed(1)}%`}
              </div>
              <p className="text-xs text-muted-foreground">
                Last 30 days
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Sites Section */}
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Your Sites</h2>
            <Button onClick={() => setShowAddSite(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Add Site
            </Button>
          </div>

          {showAddSite && (
            <Card>
              <CardHeader>
                <CardTitle>Add New Site</CardTitle>
              </CardHeader>
              <CardContent>
                <SiteForm 
                  onSuccess={() => setShowAddSite(false)}
                  onCancel={() => setShowAddSite(false)}
                />
              </CardContent>
            </Card>
          )}

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : sites && sites.length > 0 ? (
            <SiteList sites={sites} />
          ) : (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Globe className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No sites yet
                </h3>
                <p className="text-gray-500 text-center mb-4">
                  Get started by adding your first website to monitor
                </p>
                <Button onClick={() => setShowAddSite(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Site
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
