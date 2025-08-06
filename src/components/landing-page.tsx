'use client';

import { Monitor, Shield, Clock, Bell, BarChart3, ArrowRight, Check } from 'lucide-react';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { ShineBorder } from '~/components/ui/shine-border';
import { useAuth } from '~/contexts/auth-context';
import Link from 'next/link';

export function LandingPage() {
  const { user } = useAuth();

  if (user) {
    // User is authenticated, this will be handled by the parent component
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Monitor className="h-8 w-8 text-blue-600" />
            <span className="text-2xl font-bold text-gray-900">UptimeGuard</span>
          </div>
          <div className="hidden md:flex items-center space-x-6">
            <a href="#features" className="text-gray-600 hover:text-gray-900 transition-colors">Features</a>
            <Link href="/sign-in" className="text-gray-600 hover:text-gray-900 transition-colors">Sign In</Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge className="mb-4 bg-blue-100 text-blue-700 hover:bg-blue-200">
            🚀 Monitor your websites 24/7
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Never miss a
            <span className="text-blue-600 block">website outage</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Get instant alerts when your websites go down. Monitor uptime, performance, and get detailed reports 
            to keep your business running smoothly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                Get Started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">99.9%</div>
              <div className="text-gray-600">Uptime Monitoring</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">&lt;30s</div>
              <div className="text-gray-600">Alert Response Time</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">24/7</div>
              <div className="text-gray-600">Continuous Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 bg-white">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to monitor your websites
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features to keep your websites online and your users happy
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <ShineBorder
              borderWidth={1}
              duration={8}
              shineColor={["#3b82f6", "#06b6d4", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-blue-50 to-white rounded-lg border-0">
                <CardHeader>
                  <Shield className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Real-time Monitoring</CardTitle>
                  <CardDescription>
                    Monitor your websites every minute with our global network of servers
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      HTTP/HTTPS monitoring
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Custom response time tracking
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Status code validation
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>

            <ShineBorder
              borderWidth={1}
              duration={10}
              shineColor={["#3b82f6", "#8b5cf6", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-purple-50 to-white rounded-lg border-0">
                <CardHeader>
                  <Bell className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Instant Alerts</CardTitle>
                  <CardDescription>
                    Get notified immediately when your website goes down or comes back up
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Email notifications
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      SMS alerts (coming soon)
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Webhook integrations
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>

            <ShineBorder
              borderWidth={1}
              duration={12}
              shineColor={["#3b82f6", "#10b981", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-green-50 to-white rounded-lg border-0">
                <CardHeader>
                  <BarChart3 className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Detailed Analytics</CardTitle>
                  <CardDescription>
                    Track performance trends and get insights into your website&apos;s health
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Uptime statistics
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Response time graphs
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Historical data
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>

            <ShineBorder
              borderWidth={1}
              duration={9}
              shineColor={["#3b82f6", "#f59e0b", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-yellow-50 to-white rounded-lg border-0">
                <CardHeader>
                  <Clock className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Custom Intervals</CardTitle>
                  <CardDescription>
                    Set monitoring intervals that match your needs and budget
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      1-minute checks
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Flexible timeouts
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Custom retry logic
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>

            <ShineBorder
              borderWidth={1}
              duration={11}
              shineColor={["#3b82f6", "#ec4899", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-pink-50 to-white rounded-lg border-0">
                <CardHeader>
                  <Monitor className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Multi-site Support</CardTitle>
                  <CardDescription>
                    Monitor multiple websites from a single dashboard
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Unlimited websites
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Organized dashboard
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Bulk operations
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>

            <ShineBorder
              borderWidth={1}
              duration={7}
              shineColor={["#3b82f6", "#6366f1", "#3b82f6"]}
              className="rounded-lg"
            >
              <Card className="h-full bg-gradient-to-br from-indigo-50 to-white rounded-lg border-0">
                <CardHeader>
                  <Shield className="h-10 w-10 text-blue-600 mb-2" />
                  <CardTitle>Secure & Reliable</CardTitle>
                  <CardDescription>
                    Built with security and reliability as top priorities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Firebase authentication
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      Encrypted data storage
                    </li>
                    <li className="flex items-center">
                      <Check className="h-4 w-4 text-green-600 mr-2" />
                      99.9% uptime SLA
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </ShineBorder>
          </div>
        </div>
      </section>

      {/* Call to Action Section */}
      <section className="py-20 px-4 bg-blue-600">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to start monitoring your websites?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses that trust UptimeGuard to keep their websites online.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/sign-up">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Start Free Monitoring
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/sign-in">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                Sign In
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="container mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Monitor className="h-8 w-8 text-blue-400" />
            <span className="text-2xl font-bold">UptimeGuard</span>
          </div>
          <p className="text-gray-400 mb-8">
            Reliable website monitoring for modern businesses
          </p>
          <div className="text-sm text-gray-500">
            © 2025 UptimeGuard. Built with Next.js, Firebase, and ❤️
          </div>
        </div>
      </footer>
    </div>
  );
}
