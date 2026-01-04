import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const application = await prisma.jobApplication.findUnique({
      where: { id: params.id },
    });

    if (!application) {
      return NextResponse.json(
        { error: "Application not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error fetching application:", error);
    return NextResponse.json(
      { error: "Failed to fetch application" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    
    const updateData: Record<string, unknown> = {};
    
    if (body.companyName !== undefined) updateData.companyName = body.companyName;
    if (body.position !== undefined) updateData.position = body.position;
    if (body.jobType !== undefined) updateData.jobType = body.jobType;
    if (body.location !== undefined) updateData.location = body.location;
    if (body.jobDescription !== undefined) updateData.jobDescription = body.jobDescription;
    if (body.platform !== undefined) updateData.platform = body.platform;
    if (body.applicationUrl !== undefined) updateData.applicationUrl = body.applicationUrl;
    if (body.cvFileUrl !== undefined) updateData.cvFileUrl = body.cvFileUrl;
    if (body.cvFileName !== undefined) updateData.cvFileName = body.cvFileName;
    if (body.accountUsed !== undefined) updateData.accountUsed = body.accountUsed;
    if (body.status !== undefined) updateData.status = body.status;
    if (body.appliedAt !== undefined) updateData.appliedAt = new Date(body.appliedAt);
    if (body.proofFileUrl !== undefined) updateData.proofFileUrl = body.proofFileUrl;
    if (body.proofFileName !== undefined) updateData.proofFileName = body.proofFileName;
    if (body.notes !== undefined) updateData.notes = body.notes;
    if (body.salary !== undefined) updateData.salary = body.salary;

    const application = await prisma.jobApplication.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(application);
  } catch (error) {
    console.error("Error updating application:", error);
    return NextResponse.json(
      { error: "Failed to update application" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.jobApplication.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Application deleted" });
  } catch (error) {
    console.error("Error deleting application:", error);
    return NextResponse.json(
      { error: "Failed to delete application" },
      { status: 500 }
    );
  }
}