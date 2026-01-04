import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    
    const updateData: Record<string, unknown> = {};
    
    if (body.title !== undefined) updateData.title = body.title;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.remindAt !== undefined) updateData.remindAt = new Date(body.remindAt);
    if (body.isCompleted !== undefined) updateData.isCompleted = body.isCompleted;
    if (body.type !== undefined) updateData.type = body.type;
    if (body.jobApplicationId !== undefined) updateData.jobApplicationId = body.jobApplicationId;

    const reminder = await prisma.reminder.update({
      where: { id: params.id },
      data: updateData,
      include: { jobApplication: true },
    });

    return NextResponse.json(reminder);
  } catch (error) {
    console.error("Error updating reminder:", error);
    return NextResponse.json(
      { error: "Failed to update reminder" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.reminder.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Reminder deleted" });
  } catch (error) {
    console.error("Error deleting reminder:", error);
    return NextResponse.json(
      { error: "Failed to delete reminder" },
      { status: 500 }
    );
  }
}