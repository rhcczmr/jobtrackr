import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    let settings = await prisma.settings.findUnique({
      where: { id: "default" },
    });

    if (!settings) {
      settings = await prisma.settings.create({
        data: {
          id: "default",
          dailyGoal: 5,
          reminderDays: 7,
          theme: "dark",
          language: "id",
        },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const settings = await prisma.settings.upsert({
      where: { id: "default" },
      update: {
        dailyGoal: body.dailyGoal,
        reminderDays: body.reminderDays,
        theme: body.theme,
        language: body.language,
      },
      create: {
        id: "default",
        dailyGoal: body.dailyGoal || 5,
        reminderDays: body.reminderDays || 7,
        theme: body.theme || "dark",
        language: body.language || "id",
      },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error updating settings:", error);
    return NextResponse.json(
      { error: "Failed to update settings" },
      { status: 500 }
    );
  }
}