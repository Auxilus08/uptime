'use client';

import { useState } from 'react';
import { Button } from "~/components/ui/button";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { 
  Globe, 
  Play, 
  Settings, 
  Trash2,
  ExternalLink
} from "lucide-react";
import { api } from "~/trpc/react";
import { SiteForm } from './site-form';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";

interface Site {
  id: string;
  name: string;
  url: string;
  isActive: boolean;
  checkInterval: number;
  timeout: number;
  expectedStatus: number;
  createdAt: Date;
  updatedAt: Date;
  checks: Array<{
    id: string;
    status: string;
    responseTime: number | null;
    statusCode: number | null;
    errorMessage: string | null;
    checkedAt: Date;
  }>;
  _count: {
    checks: number;
    alerts: number;
  };
}

interface SiteListProps {
  sites: Site[];
}

export function SiteList({ sites }: SiteListProps) {
  const [editingSite, setEditingSite] = useState<Site | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const utils = api.useUtils();

  const deleteSite = api.site.delete.useMutation({
    onSuccess: () => {
      void utils.site.getAll.invalidate();
      setDeletingId(null);
    },
  });

  const checkNow = api.site.checkNow.useMutation({
    onSuccess: () => {
      void utils.site.getAll.invalidate();
    },
  });

  const getStatusBadge = (site: Site) => {
    const latestCheck = site.checks[0];
    if (!latestCheck) {
      return <Badge variant="secondary">Never checked</Badge>;
    }

    switch (latestCheck.status) {
      case 'up':
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-200">Online</Badge>;
      case 'down':
        return <Badge variant="destructive">Offline</Badge>;
      case 'error':
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200">Error</Badge>;
      default:
        return <Badge variant="secondary">Unknown</Badge>;
    }
  };

  const formatResponseTime = (time: number | null) => {
    return time ? `${time}ms` : 'N/A';
  };

  const formatLastCheck = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  };

  return (
    <>
      <div className="grid gap-4">
        {sites.map((site) => {
          const latestCheck = site.checks[0];
          
          return (
            <Card key={site.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Globe className="h-5 w-5 text-gray-500" />
                      <h3 className="text-lg font-semibold">{site.name}</h3>
                      {getStatusBadge(site)}
                      {!site.isActive && (
                        <Badge variant="secondary">Paused</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2 text-sm text-gray-600 mb-3">
                      <ExternalLink className="h-4 w-4" />
                      <a 
                        href={site.url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="hover:text-blue-600 hover:underline"
                      >
                        {site.url}
                      </a>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Response Time:</span>
                        <div className="font-medium">
                          {formatResponseTime(latestCheck?.responseTime ?? null)}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Status Code:</span>
                        <div className="font-medium">
                          {latestCheck?.statusCode ?? 'N/A'}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-500">Check Interval:</span>
                        <div className="font-medium">{site.checkInterval}m</div>
                      </div>
                      <div>
                        <span className="text-gray-500">Last Check:</span>
                        <div className="font-medium">
                          {latestCheck ? formatLastCheck(new Date(latestCheck.checkedAt)) : 'Never'}
                        </div>
                      </div>
                    </div>

                    {latestCheck?.errorMessage && (
                      <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                        <strong>Error:</strong> {latestCheck.errorMessage}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => checkNow.mutate({ id: site.id })}
                      disabled={checkNow.isPending}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Check Now
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setEditingSite(site)}
                    >
                      <Settings className="h-4 w-4" />
                    </Button>
                    
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setDeletingId(site.id)}
                      disabled={deleteSite.isPending && deletingId === site.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Edit Site Dialog */}
      <Dialog open={!!editingSite} onOpenChange={() => setEditingSite(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Site</DialogTitle>
          </DialogHeader>
          {editingSite && (
            <SiteForm
              initialData={editingSite}
              onSuccess={() => setEditingSite(null)}
              onCancel={() => setEditingSite(null)}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingId} onOpenChange={() => setDeletingId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Site</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>Are you sure you want to delete this site? This action cannot be undone.</p>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setDeletingId(null)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={() => deletingId && deleteSite.mutate({ id: deletingId })}
                disabled={deleteSite.isPending}
              >
                {deleteSite.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
