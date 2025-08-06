'use client';

import { useState } from 'react';
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Alert, AlertDescription } from "~/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { api } from "~/trpc/react";

interface SiteFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  initialData?: {
    id: string;
    name: string;
    url: string;
    checkInterval: number;
    timeout: number;
    expectedStatus: number;
  };
}

export function SiteForm({ onSuccess, onCancel, initialData }: SiteFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name ?? '',
    url: initialData?.url ?? '',
    checkInterval: initialData?.checkInterval ?? 5,
    timeout: initialData?.timeout ?? 30,
    expectedStatus: initialData?.expectedStatus ?? 200,
  });
  const [error, setError] = useState<string | null>(null);

  const utils = api.useUtils();
  
  const createSite = api.site.create.useMutation({
    onSuccess: () => {
      utils.site.getAll.invalidate();
      onSuccess();
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const updateSite = api.site.update.useMutation({
    onSuccess: () => {
      utils.site.getAll.invalidate();
      onSuccess();
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate URL format
    try {
      const url = new URL(formData.url);
      if (!url.protocol || !url.hostname) {
        setError('Please enter a valid URL with protocol (http:// or https://)');
        return;
      }
      
      // Check for common invalid domains
      if (url.hostname.includes('temp.') || url.hostname.includes('test.') || url.hostname.includes('example.')) {
        setError('Please enter a real domain name, not a test/temporary domain');
        return;
      }
      
    } catch (urlError) {
      setError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    if (initialData) {
      updateSite.mutate({
        id: initialData.id,
        ...formData,
      });
    } else {
      createSite.mutate(formData);
    }
  };

  const isLoading = createSite.isPending || updateSite.isPending;

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Site Name</Label>
          <Input
            id="name"
            placeholder="My Website"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="url">URL</Label>
          <Input
            id="url"
            type="url"
            placeholder="https://example.com"
            value={formData.url}
            onChange={(e) => setFormData({ ...formData, url: e.target.value })}
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="checkInterval">Check Interval (minutes)</Label>
          <Input
            id="checkInterval"
            type="number"
            min="1"
            max="60"
            value={formData.checkInterval}
            onChange={(e) => setFormData({ ...formData, checkInterval: parseInt(e.target.value) })}
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="timeout">Timeout (seconds)</Label>
          <Input
            id="timeout"
            type="number"
            min="5"
            max="120"
            value={formData.timeout}
            onChange={(e) => setFormData({ ...formData, timeout: parseInt(e.target.value) })}
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="expectedStatus">Expected Status Code</Label>
          <Input
            id="expectedStatus"
            type="number"
            min="100"
            max="599"
            value={formData.expectedStatus}
            onChange={(e) => setFormData({ ...formData, expectedStatus: parseInt(e.target.value) })}
            required
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="flex justify-end space-x-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? 'Saving...' : initialData ? 'Update Site' : 'Add Site'}
        </Button>
      </div>
    </form>
  );
}
