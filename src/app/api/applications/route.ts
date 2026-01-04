import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const applications = await prisma.jobApplication.findMany({
      orderBy: { appliedAt: "desc" },
    });
    return NextResponse.json(applications);
  } catch (error) {
    console.error("Error fetching applications:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const application = await prisma.jobApplication.create({
      data: {
        companyName: body.companyName,
        position: body.position,
        jobType: body.jobType || "WFO",
        location: body.location || null,
        jobDescription: body.jobDescription || null,
        platform: body.platform,
        applicationUrl: body.applicationUrl || null,
        cvFileUrl: body.cvFileUrl || null,
        cvFileName: body.cvFileName || null,
        accountUsed: body.accountUsed || null,
        status: body.status || "APPLIED",
        appliedAt: body.appliedAt ? new Date(body.appliedAt) : new Date(),
        proofFileUrl: body.proofFileUrl || null,
        proofFileName: body.proofFileName || null,
        notes: body.notes || null,
        salary: body.salary || null,
      },
    });
    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Error creating application:", error);
    return NextResponse.json(
      { error: "Failed to create application" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    await prisma.jobApplication.deleteMany();
    return NextResponse.json({ message: "All applications deleted" });
  } catch (error) {
    console.error("Error deleting all applications:", error);
    return NextResponse.json(
      { error: "Failed to delete applications" },
      { status: 500 }
    );
  }
}