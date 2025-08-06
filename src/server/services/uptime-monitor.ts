// Uptime monitoring service
import axios from 'axios';
import { db } from '~/server/db';
import { env } from '~/env';

export interface CheckResult {
  status: 'up' | 'down' | 'error';
  responseTime?: number;
  statusCode?: number;
  errorMessage?: string;
}

export class UptimeMonitor {
  async checkSite(url: string, timeout: number = 30000, expectedStatus: number = 200): Promise<CheckResult> {
    const startTime = Date.now();
    
    try {
      console.log(`Checking site: ${url}`);
      
      // Validate URL format
      const urlObj = new URL(url);
      if (!urlObj.protocol || !urlObj.hostname) {
        throw new Error(`Invalid URL format: ${url}`);
      }
      
      const response = await axios.get(url, {
        timeout,
        validateStatus: (status) => status < 600, // Don't throw for any HTTP status
      });
      
      const responseTime = Date.now() - startTime;
      
      if (response.status === expectedStatus) {
        return {
          status: 'up',
          responseTime,
          statusCode: response.status,
        };
      } else {
        return {
          status: 'down',
          responseTime,
          statusCode: response.status,
          errorMessage: `Expected status ${expectedStatus}, got ${response.status}`,
        };
      }
    } catch (error) {
      const responseTime = Date.now() - startTime;
      
      console.error(`Error checking site ${url}:`, error);
      
      if (axios.isAxiosError(error)) {
        // Handle DNS resolution errors specifically
        if (error.code === 'ENOTFOUND') {
          console.error(`DNS resolution failed for ${url}. Domain may not exist.`);
        }
        
        return {
          status: 'error',
          responseTime,
          statusCode: error.response?.status,
          errorMessage: error.message,
        };
      }
      
      return {
        status: 'error',
        responseTime,
        errorMessage: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  async performCheck(siteId: string): Promise<void> {
    try {
      const site = await db.site.findUnique({
        where: { id: siteId },
        include: { createdBy: true },
      });

      if (!site || !site.isActive) {
        return;
      }

      const result = await this.checkSite(site.url, site.timeout * 1000, site.expectedStatus);
      
      // Save check result
      const check = await db.check.create({
        data: {
          siteId: site.id,
          status: result.status,
          responseTime: result.responseTime,
          statusCode: result.statusCode,
          errorMessage: result.errorMessage,
        },
      });

      // Check if we need to send an alert
      if (result.status !== 'up') {
        await this.handleDownSite(site, result);
      }

      // Clean up old checks (keep only last 1000 per site)
      await this.cleanupOldChecks(siteId);
      
    } catch (error) {
      console.error(`Error checking site ${siteId}:`, error);
    }
  }

  private async handleDownSite(site: any, result: CheckResult): Promise<void> {
    // Check if we recently sent an alert to avoid spam
    const recentAlert = await db.alert.findFirst({
      where: {
        siteId: site.id,
        sentAt: {
          gte: new Date(Date.now() - 15 * 60 * 1000), // Last 15 minutes
        },
      },
      orderBy: { sentAt: 'desc' },
    });

    if (recentAlert) {
      return; // Don't send another alert yet
    }

    const message = `🚨 Site Alert: ${site.name} (${site.url}) is ${result.status}. ${result.errorMessage || ''}`;
    
    // Create alert record
    await db.alert.create({
      data: {
        siteId: site.id,
        userId: site.createdById,
        type: 'notification',
        status: 'sent',
        message,
      },
    });

    // Here you could add email notification logic
    console.log(message);
  }

  private async cleanupOldChecks(siteId: string): Promise<void> {
    const checksCount = await db.check.count({
      where: { siteId },
    });

    if (checksCount > 1000) {
      const checksToDelete = await db.check.findMany({
        where: { siteId },
        orderBy: { checkedAt: 'asc' },
        take: checksCount - 1000,
        select: { id: true },
      });

      await db.check.deleteMany({
        where: {
          id: {
            in: checksToDelete.map(c => c.id),
          },
        },
      });
    }
  }
}

export const uptimeMonitor = new UptimeMonitor();
