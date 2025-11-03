"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Briefcase, UserCircle, Search, Clock, Shield, TrendingUp, CheckCircle, Users } from "lucide-react";
import { useRouter } from "next/navigation";
export default function Home() {
  const router = useRouter();
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center space-y-8">
            <Badge className="bg-blue-600 text-white px-4 py-2 text-sm">
              Powered by Oracle Database
            </Badge>
            
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
              Backup Workforce
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                Management System
              </span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Connect employers with skilled temporary workers instantly. 
              Post jobs, find opportunities, and manage your workforce with ease.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button onClick={() => router.push("/auth/signup")} className="w-full sm:w-auto px-8 py-6">
                Get Started Free
              </Button>

              <Button onClick={() => router.push("/auth/login")} variant="outline" className="w-full sm:w-auto px-8 py-6">
                Sign In
              </Button>
            </div>
            {/* Navigation to key sections */}
          </div>
        </div>
      </section>

      {/* Role Selection Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Choose Your Path
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Select the option that best describes you
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Employer Card */}
          <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-green-500 group">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Briefcase className="h-10 w-10 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-2xl">I'm an Employer</CardTitle>
              <CardDescription className="text-base">
                Post temporary jobs and find qualified workers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Post unlimited temporary job openings
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Access to skilled workers instantly
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Track applicants and manage job status
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-green-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Real-time job management dashboard
                  </span>
                </li>
              </ul>
              
              <Link href="/auth/signup" className="block">
                <Button className="w-full bg-green-600 hover:bg-green-700 mt-4">
                  Sign Up as Employer
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Worker Card */}
          <Card className="hover:shadow-2xl transition-all duration-300 border-2 hover:border-blue-500 group">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <UserCircle className="h-10 w-10 text-blue-600 dark:text-blue-400" />
              </div>
              <CardTitle className="text-2xl">I'm a Worker</CardTitle>
              <CardDescription className="text-base">
                Find temporary jobs that match your skills
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Browse hundreds of temporary jobs
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Search by skill, location, and pay rate
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Apply to jobs with one click
                  </span>
                </li>
                <li className="flex items-start">
                  <CheckCircle className="h-5 w-5 text-blue-600 mr-2 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600 dark:text-gray-300">
                    Track your applications in real-time
                  </span>
                </li>
              </ul>
              
              <Link href="/auth/signup" className="block">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 mt-4">
                  Sign Up as Worker
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white dark:bg-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Our Platform?
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Built with cutting-edge technology for reliability and performance
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 bg-purple-100 dark:bg-purple-900/30 rounded-full flex items-center justify-center">
                <Search className="h-8 w-8 text-purple-600 dark:text-purple-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Smart Search
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Advanced filtering by skill, location, and availability
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                <Clock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Real-Time Updates
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Instant notifications on job status and applications
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <Shield className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Secure & Reliable
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Enterprise-grade Oracle database with audit logging
              </p>
            </div>

            <div className="text-center space-y-3">
              <div className="mx-auto w-16 h-16 bg-orange-100 dark:bg-orange-900/30 rounded-full flex items-center justify-center">
                <TrendingUp className="h-8 w-8 text-orange-600 dark:text-orange-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                Easy Management
              </h3>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Intuitive dashboards for effortless job management
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Stack Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Built with Modern Technology
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Leveraging industry-leading technologies for optimal performance
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="text-center p-6 rounded-lg bg-white dark:bg-gray-800 shadow-md">
            <div className="text-2xl font-bold text-blue-600 mb-2">React</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Frontend</p>
          </div>
          <div className="text-center p-6 rounded-lg bg-white dark:bg-gray-800 shadow-md">
            <div className="text-2xl font-bold text-green-600 mb-2">Node.js</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Backend</p>
          </div>
          <div className="text-center p-6 rounded-lg bg-white dark:bg-gray-800 shadow-md">
            <div className="text-2xl font-bold text-red-600 mb-2">Oracle DB</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Database</p>
          </div>
          <div className="text-center p-6 rounded-lg bg-white dark:bg-gray-800 shadow-md">
            <div className="text-2xl font-bold text-purple-600 mb-2">Express</div>
            <p className="text-sm text-gray-600 dark:text-gray-400">API</p>
          </div>
        </div>

        <div className="mt-12 p-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-white text-center">
          <h3 className="text-2xl font-bold mb-4">
            DBMS Concepts Implemented
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
            <div className="bg-white/20 rounded-lg p-3">
              <Shield className="h-6 w-6 mx-auto mb-2" />
              <div>Triggers</div>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <Users className="h-6 w-6 mx-auto mb-2" />
              <div>Cursors</div>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <TrendingUp className="h-6 w-6 mx-auto mb-2" />
              <div>Sequences</div>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <Search className="h-6 w-6 mx-auto mb-2" />
              <div>Views</div>
            </div>
            <div className="bg-white/20 rounded-lg p-3">
              <CheckCircle className="h-6 w-6 mx-auto mb-2" />
              <div>Transactions</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-gray-900 dark:bg-black py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
            Join thousands of employers and workers using our platform to connect and collaborate.
          </p>
          <Link href="/auth/signup">
            <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-100 text-lg px-8 py-6">
              Create Your Free Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p className="mb-2">
              © 2024 Backup Workforce Management System. All rights reserved.
            </p>
            <p className="text-sm">
              Powered by Oracle Database | Built with Next.js & React
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}