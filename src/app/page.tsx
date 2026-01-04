"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Briefcase,
  Calendar,
  Clock,
  Target,
  TrendingUp,
  ArrowRight,
  Plus,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  JobApplication,
  Status,
  STATUS_LABELS,
  STATUS_COLORS,
  STATUS_CHART_COLORS,
} from "@/types";
import {
  formatRelativeTime,
  getStartOfToday,
  getEndOfToday,
  getStartOfWeek,
  getEndOfWeek,
  getLast7Days,
  calculatePercentage,
} from "@/lib/utils";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const tooltipStyle = {
  contentStyle: {
    backgroundColor: "hsl(222, 47%, 8%)",
    border: "1px solid hsl(217, 33%, 17%)",
    borderRadius: "8px",
  },
};

export default function DashboardPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const response = await fetch("/api/applications");
      const data = await response.json();
      setApplications(data);
    } catch (error) {
      console.error("Error fetching applications:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate stats
  const todayStart = getStartOfToday();
  const todayEnd = getEndOfToday();
  const weekStart = getStartOfWeek();
  const weekEnd = getEndOfWeek();

  const todayCount = applications.filter((app) => {
    const appDate = new Date(app.appliedAt);
    return appDate >= todayStart && appDate <= todayEnd;
  }).length;

  const weekCount = applications.filter((app) => {
    const appDate = new Date(app.appliedAt);
    return appDate >= weekStart && appDate <= weekEnd;
  }).length;

  const interviewStatuses: Status[] = [
    "INTERVIEW_HR",
    "INTERVIEW_USER",
    "INTERVIEW_FINAL",
  ];
  const interviewCount = applications.filter((app) =>
    interviewStatuses.includes(app.status)
  ).length;

  const acceptedCount = applications.filter(
    (app) => app.status === "ACCEPTED"
  ).length;
  const successRate =
    applications.length > 0
      ? calculatePercentage(acceptedCount, applications.length)
      : 0;

  // Status distribution for pie chart
  const statusDistribution = Object.entries(
    applications.reduce((acc, app) => {
      acc[app.status] = (acc[app.status] || 0) + 1;
      return acc;
    }, {} as Record<Status, number>)
  )
    .map(([status, count]) => ({
      name: STATUS_LABELS[status as Status],
      value: count,
      status: status as Status,
    }))
    .filter((item) => item.value > 0)
    .slice(0, 6);

  // Weekly trend for line chart
  const last7Days = getLast7Days();
  const weeklyTrend = last7Days.map(({ start, end }) => {
    const count = applications.filter((app) => {
      const appDate = new Date(app.appliedAt);
      return appDate >= start && appDate <= end;
    }).length;
    return {
      name: format(start, "EEE", { locale: idLocale }),
      count,
    };
  });

  // Platform distribution for bar chart
  const platformData = Object.entries(
    applications.reduce((acc, app) => {
      acc[app.platform] = (acc[app.platform] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  )
    .map(([platform, count]) => ({ platform, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Today's applications
  const todaysApps = applications
    .filter((app) => {
      const appDate = new Date(app.appliedAt);
      return appDate >= todayStart && appDate <= todayEnd;
    })
    .slice(0, 5);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  // Empty state
  if (applications.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex h-[60vh] flex-col items-center justify-center"
      >
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-primary/10 mb-6">
          <Briefcase className="h-12 w-12 text-primary" />
        </div>
        <h2 className="text-2xl font-bold font-heading mb-2">
          Belum Ada Lamaran
        </h2>
        <p className="text-muted-foreground text-center max-w-md mb-6">
          Mulai track perjalanan karirmu dengan menambahkan lamaran pertama.
        </p>
        <Link href="/add">
          <Button size="lg" className="gap-2">
            <Plus className="h-5 w-5" />
            Tambah Lamaran Pertama
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Stats Cards */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5"
      >
        <Card className="stats-card card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                <Briefcase className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {applications.length}
                </p>
                <p className="text-xs text-muted-foreground">Total Lamaran</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10">
                <Calendar className="h-5 w-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">{todayCount}</p>
                <p className="text-xs text-muted-foreground">Hari Ini</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/10">
                <Clock className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">{weekCount}</p>
                <p className="text-xs text-muted-foreground">Minggu Ini</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card card-hover">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10">
                <Target className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">
                  {interviewCount}
                </p>
                <p className="text-xs text-muted-foreground">Interview</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stats-card card-hover col-span-2 md:col-span-1">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                <TrendingUp className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-2xl font-bold font-heading">{successRate}%</p>
                <p className="text-xs text-muted-foreground">Success Rate</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row 1 */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {/* Status Pie Chart */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            {statusDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={statusDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {statusDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STATUS_CHART_COLORS[entry.status]}
                      />
                    ))}
                  </Pie>
                  <Tooltip {...tooltipStyle} />
                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    formatter={(value) => (
                      <span className="text-xs text-muted-foreground">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[250px] items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Weekly Trend Line Chart */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Weekly Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={weeklyTrend}>
                <XAxis
                  dataKey="name"
                  stroke="hsl(215, 20%, 65%)"
                  fontSize={12}
                />
                <YAxis stroke="hsl(215, 20%, 65%)" fontSize={12} />
                <Tooltip {...tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="hsl(187, 100%, 50%)"
                  strokeWidth={2}
                  dot={{ fill: "hsl(187, 100%, 50%)", strokeWidth: 0 }}
                  activeDot={{ r: 6, fill: "hsl(187, 100%, 50%)" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Charts Row 2 */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        {/* Platform Bar Chart */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Top Platforms</CardTitle>
          </CardHeader>
          <CardContent>
            {platformData.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={platformData} layout="vertical">
                  <XAxis type="number" stroke="hsl(215, 20%, 65%)" fontSize={12} />
                  <YAxis
                    type="category"
                    dataKey="platform"
                    stroke="hsl(215, 20%, 65%)"
                    fontSize={12}
                    width={100}
                  />
                  <Tooltip {...tooltipStyle} />
                  <Bar
                    dataKey="count"
                    fill="hsl(262, 83%, 58%)"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-[250px] items-center justify-center text-muted-foreground">
                No data available
              </div>
            )}
          </CardContent>
        </Card>

        {/* Today's Applications */}
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Lamaran Hari Ini</CardTitle>
            <Link href="/applications">
              <Button variant="ghost" size="sm" className="gap-1">
                Lihat Semua
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            {todaysApps.length > 0 ? (
              <div className="space-y-3">
                {todaysApps.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between rounded-lg bg-secondary/30 p-3"
                  >
                    <div>
                      <p className="font-medium">{app.companyName}</p>
                      <p className="text-sm text-muted-foreground">
                        {app.position}
                      </p>
                    </div>
                    <Badge className={STATUS_COLORS[app.status]}>
                      {STATUS_LABELS[app.status]}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex h-[200px] flex-col items-center justify-center text-muted-foreground">
                <Calendar className="h-10 w-10 mb-2 opacity-50" />
                <p>Belum ada lamaran hari ini</p>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 gap-4 md:grid-cols-4"
      >
        <Link href="/add" className="block">
          <Card className="card-hover cursor-pointer">
            <CardContent className="flex flex-col items-center p-4 text-center">
              <Plus className="h-8 w-8 text-primary mb-2" />
              <p className="font-medium">Tambah Lamaran</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/applications" className="block">
          <Card className="card-hover cursor-pointer">
            <CardContent className="flex flex-col items-center p-4 text-center">
              <Briefcase className="h-8 w-8 text-cyan-400 mb-2" />
              <p className="font-medium">Lihat Semua</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/analytics" className="block">
          <Card className="card-hover cursor-pointer">
            <CardContent className="flex flex-col items-center p-4 text-center">
              <TrendingUp className="h-8 w-8 text-violet-400 mb-2" />
              <p className="font-medium">Analytics</p>
            </CardContent>
          </Card>
        </Link>
        <Link href="/reminders" className="block">
          <Card className="card-hover cursor-pointer">
            <CardContent className="flex flex-col items-center p-4 text-center">
              <Clock className="h-8 w-8 text-amber-400 mb-2" />
              <p className="font-medium">Pengingat</p>
            </CardContent>
          </Card>
        </Link>
      </motion.div>
    </motion.div>
  );
}