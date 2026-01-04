"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Trophy, Lock, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  JobApplication,
  Achievement,
  ACHIEVEMENTS,
  Status,
} from "@/types";
import { calculatePercentage } from "@/lib/utils";
import { startOfDay, subDays, isAfter } from "date-fns";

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

export default function AchievementsPage() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [unlockedAchievements, setUnlockedAchievements] = useState<
    Achievement[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [appsRes, achievementsRes] = await Promise.all([
        fetch("/api/applications"),
        fetch("/api/achievements"),
      ]);
      const [appsData, achievementsData] = await Promise.all([
        appsRes.json(),
        achievementsRes.json(),
      ]);
      setApplications(appsData);
      setUnlockedAchievements(achievementsData);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Calculate achievement conditions
  const achievementStatus = useMemo(() => {
    const total = applications.length;
    const interviewStatuses: Status[] = [
      "INTERVIEW_HR",
      "INTERVIEW_USER",
      "INTERVIEW_FINAL",
    ];
    const interviews = applications.filter((app) =>
      interviewStatuses.includes(app.status)
    ).length;
    const offers = applications.filter(
      (app) => app.status === "OFFERING" || app.status === "ACCEPTED"
    ).length;
    const accepted = applications.filter(
      (app) => app.status === "ACCEPTED"
    ).length;

    // Calculate unique platforms
    const platforms = new Set(applications.map((app) => app.platform)).size;

    // Calculate success rate
    const successRate = total > 0 ? calculatePercentage(accepted, total) : 0;

    // Calculate streak (consecutive days with applications)
    let streak = 0;
    if (applications.length > 0) {
      const today = startOfDay(new Date());
      let currentDate = today;
      let hasAppToday = false;

      // Check for streak starting from today
      for (let i = 0; i < 30; i++) {
        const dayStart = subDays(today, i);
        const dayEnd = subDays(today, i - 1);
        const hasApp = applications.some((app) => {
          const appDate = new Date(app.appliedAt);
          return isAfter(appDate, dayStart) && !isAfter(appDate, dayEnd);
        });

        if (hasApp) {
          if (i === 0) hasAppToday = true;
          if (hasAppToday || i > 0) streak++;
        } else if (hasAppToday || streak > 0) {
          break;
        }
      }
    }

    const conditions: Record<string, boolean> = {
      FIRST_APP: total >= 1,
      TEN_APPS: total >= 10,
      FIFTY_APPS: total >= 50,
      HUNDRED_APPS: total >= 100,
      FIRST_INTERVIEW: interviews >= 1,
      FIRST_OFFER: offers >= 1,
      FIRST_ACCEPTED: accepted >= 1,
      WEEK_STREAK: streak >= 7,
      MULTI_PLATFORM: platforms >= 5,
      HIGH_SUCCESS: successRate > 20 && total >= 5,
    };

    return conditions;
  }, [applications]);

  // Check and unlock achievements
  useEffect(() => {
    const checkAndUnlockAchievements = async () => {
      const unlockedCodes = unlockedAchievements.map((a) => a.code);

      for (const achievement of ACHIEVEMENTS) {
        if (
          achievementStatus[achievement.code] &&
          !unlockedCodes.includes(achievement.code)
        ) {
          try {
            const response = await fetch("/api/achievements", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ code: achievement.code }),
            });

            if (response.ok) {
              const newAchievement = await response.json();
              setUnlockedAchievements((prev) => [...prev, newAchievement]);
            }
          } catch (error) {
            console.error("Error unlocking achievement:", error);
          }
        }
      }
    };

    if (!loading && applications.length > 0) {
      checkAndUnlockAchievements();
    }
  }, [achievementStatus, unlockedAchievements, loading, applications.length]);

  const unlockedCodes = useMemo(
    () => unlockedAchievements.map((a) => a.code),
    [unlockedAchievements]
  );

  const unlockedCount = unlockedCodes.length;
  const totalCount = ACHIEVEMENTS.length;
  const percentage = calculatePercentage(unlockedCount, totalCount);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        variants={itemVariants}
        className="flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", duration: 0.5 }}
          className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-4"
        >
          <Trophy className="h-10 w-10 text-primary" />
        </motion.div>
        <h1 className="text-2xl font-bold font-heading mb-2">Achievement</h1>
        <p className="text-muted-foreground">
          {unlockedCount} dari {totalCount} achievement terbuka
        </p>

        {/* Progress Bar */}
        <div className="w-full max-w-md mt-4">
          <div className="h-3 rounded-full bg-secondary overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${percentage}%` }}
              transition={{ duration: 1, delay: 0.3 }}
              className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
            />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            {percentage}% Complete
          </p>
        </div>
      </motion.div>

      {/* Achievement Grid */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {ACHIEVEMENTS.map((achievement) => {
          const isUnlocked = unlockedCodes.includes(achievement.code);

          return (
            <motion.div
              key={achievement.code}
              variants={itemVariants}
              whileHover={{ scale: 1.02 }}
              transition={{ duration: 0.2 }}
            >
              <Card
                className={`transition-all duration-300 ${
                  isUnlocked
                    ? "border-primary/50 bg-primary/5 card-hover"
                    : "opacity-60"
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Icon */}
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl text-2xl ${
                        isUnlocked ? "bg-primary/20" : "bg-secondary"
                      }`}
                    >
                      {isUnlocked ? (
                        achievement.icon
                      ) : (
                        <Lock className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold font-heading">
                          {achievement.title}
                        </h3>
                        {isUnlocked && (
                          <Sparkles className="h-4 w-4 text-primary" />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {achievement.description}
                      </p>
                      {isUnlocked && (
                        <Badge className="mt-2 bg-primary/20 text-primary border-primary/30">
                          Unlocked
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}