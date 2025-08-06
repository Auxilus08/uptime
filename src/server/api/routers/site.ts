import { z } from "zod";
import { TRPCError } from "@trpc/server";
import {
  createTRPCRouter,
  publicProcedure,
} from "~/server/api/trpc";
import { adminAuth } from "~/lib/firebase-admin";
import { uptimeMonitor } from "~/server/services/uptime-monitor";

// Middleware to authenticate Firebase users or allow demo mode
const authenticatedProcedure = publicProcedure.use(async ({ ctx, next }) => {
  // If Firebase Admin is not configured, allow demo mode
  if (!adminAuth) {
    console.warn('Firebase Admin not configured - running in demo mode');
    
    // Create or get demo user
    const demoUser = await ctx.db.user.upsert({
      where: { id: 'demo-user' },
      update: {
        updatedAt: new Date(),
      },
      create: {
        id: 'demo-user',
        email: 'demo@example.com',
        name: 'Demo User',
        photoUrl: null,
      },
    });

    return next({
      ctx: {
        ...ctx,
        user: demoUser,
      },
    });
  }

  const authHeader = ctx.headers.get("authorization");
  
  if (!authHeader?.startsWith("Bearer ")) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  const token = authHeader.split("Bearer ")[1];
  if (!token) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  try {

    const decodedToken = await adminAuth.verifyIdToken(token);
    
    // Sync user with database
    const user = await ctx.db.user.upsert({
      where: { id: decodedToken.uid },
      update: {
        email: decodedToken.email ?? null,
        name: decodedToken.name as string ?? null,
        photoUrl: decodedToken.picture ?? null,
        updatedAt: new Date(),
      },
      create: {
        id: decodedToken.uid,
        email: decodedToken.email ?? null,
        name: decodedToken.name as string ?? null,
        photoUrl: decodedToken.picture ?? null,
      },
    });

    return next({
      ctx: {
        ...ctx,
        user,
      },
    });
  } catch (error) {
    console.error('Firebase token verification failed:', error);
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }
});

export const siteRouter = createTRPCRouter({
  // Get all sites for the authenticated user
  getAll: authenticatedProcedure.query(async ({ ctx }) => {
    return ctx.db.site.findMany({
      where: { createdById: ctx.user.id },
      include: {
        checks: {
          orderBy: { checkedAt: "desc" },
          take: 1,
        },
        _count: {
          select: {
            checks: true,
            alerts: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  // Get a specific site with recent checks
  getById: authenticatedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const site = await ctx.db.site.findFirst({
        where: { 
          id: input.id,
          createdById: ctx.user.id,
        },
        include: {
          checks: {
            orderBy: { checkedAt: "desc" },
            take: 50,
          },
          alerts: {
            orderBy: { sentAt: "desc" },
            take: 10,
          },
        },
      });

      if (!site) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return site;
    }),

  // Create a new site
  create: authenticatedProcedure
    .input(z.object({ 
      name: z.string().min(1).max(100),
      url: z.string().url(),
      checkInterval: z.number().min(1).max(60).default(5),
      timeout: z.number().min(5).max(120).default(30),
      expectedStatus: z.number().min(100).max(599).default(200),
    }))
    .mutation(async ({ ctx, input }) => {
      return ctx.db.site.create({
        data: {
          ...input,
          createdById: ctx.user.id,
        },
      });
    }),

  // Update a site
  update: authenticatedProcedure
    .input(z.object({
      id: z.string(),
      name: z.string().min(1).max(100).optional(),
      url: z.string().url().optional(),
      checkInterval: z.number().min(1).max(60).optional(),
      timeout: z.number().min(5).max(120).optional(),
      expectedStatus: z.number().min(100).max(599).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updateData } = input;
      
      // Verify ownership
      const site = await ctx.db.site.findFirst({
        where: { id, createdById: ctx.user.id },
      });

      if (!site) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.db.site.update({
        where: { id },
        data: updateData,
      });
    }),

  // Delete a site
  delete: authenticatedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const site = await ctx.db.site.findFirst({
        where: { id: input.id, createdById: ctx.user.id },
      });

      if (!site) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      return ctx.db.site.delete({
        where: { id: input.id },
      });
    }),

  // Manually trigger a check
  checkNow: authenticatedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ ctx, input }) => {
      // Verify ownership
      const site = await ctx.db.site.findFirst({
        where: { id: input.id, createdById: ctx.user.id },
      });

      if (!site) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      // Perform the check
      await uptimeMonitor.performCheck(input.id);

      return { success: true };
    }),

  // Get site statistics
  getStats: authenticatedProcedure
    .input(z.object({ 
      id: z.string(),
      days: z.number().min(1).max(90).default(7),
    }))
    .query(async ({ ctx, input }) => {
      // Verify ownership
      const site = await ctx.db.site.findFirst({
        where: { id: input.id, createdById: ctx.user.id },
      });

      if (!site) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      const checks = await ctx.db.check.findMany({
        where: {
          siteId: input.id,
          checkedAt: { gte: startDate },
        },
        orderBy: { checkedAt: "asc" },
      });

      const totalChecks = checks.length;
      const upChecks = checks.filter(check => check.status === "up").length;
      const downChecks = checks.filter(check => check.status === "down").length;
      const errorChecks = checks.filter(check => check.status === "error").length;
      
      const uptime = totalChecks > 0 ? (upChecks / totalChecks) * 100 : 0;
      
      const responseTimes = checks
        .filter(check => check.responseTime !== null)
        .map(check => check.responseTime!);
      
      const avgResponseTime = responseTimes.length > 0 
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length 
        : 0;

      return {
        totalChecks,
        upChecks,
        downChecks,
        errorChecks,
        uptime: Math.round(uptime * 100) / 100,
        avgResponseTime: Math.round(avgResponseTime),
        checks: checks.slice(-24), // Last 24 checks for chart
      };
    }),

  // Get overall statistics for all user sites
  getOverallStats: authenticatedProcedure
    .input(z.object({ 
      days: z.number().min(1).max(90).default(30),
    }))
    .query(async ({ ctx, input }) => {
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - input.days);

      // Get all sites for the user
      const userSites = await ctx.db.site.findMany({
        where: { createdById: ctx.user.id },
        select: { id: true },
      });

      if (userSites.length === 0) {
        return {
          averageUptime: 0,
          totalChecks: 0,
          totalUpChecks: 0,
        };
      }

      // Get all checks for all user sites
      const checks = await ctx.db.check.findMany({
        where: {
          siteId: { in: userSites.map(site => site.id) },
          checkedAt: { gte: startDate },
        },
      });

      const totalChecks = checks.length;
      const upChecks = checks.filter(check => check.status === "up").length;
      
      const averageUptime = totalChecks > 0 ? (upChecks / totalChecks) * 100 : 0;

      return {
        averageUptime: Math.round(averageUptime * 100) / 100,
        totalChecks,
        totalUpChecks: upChecks,
      };
    }),
});
