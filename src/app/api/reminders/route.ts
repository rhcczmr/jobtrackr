import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const reminders = await prisma.reminder.findMany({
      orderBy: { remindAt: "asc" },
      include: { jobApplication: true },
    });
    return NextResponse.json(reminders);
  } catch (error) {
    console.error("Error fetching reminders:", error);
    return NextResponse.json(
      { error: "Failed to fetch reminders" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const reminder = await prisma.reminder.create({
      data: {
        title: body.title,
        description: body.description || null,
        remindAt: new Date(body.remindAt),
        isCompleted: body.isCompleted || false,
        type: body.type || "FOLLOW_UP",
        jobApplicationId: body.jobApplicationId || null,
      },
      include: { jobApplication: true },
    });
    return NextResponse.json(reminder, { status: 201 });
  } catch (error) {
    console.error("Error creating reminder:", error);
    return NextResponse.json(
      { error: "Failed to create reminder" },
      { status: 500 }
    );
  }
}