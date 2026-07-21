// SAMPLE API ROUTE — copy this file into app/api/<your-resource>/route.js
// to create a new service endpoint.
//
// Conventions used across this template's API routes (see
// app/api/auth/signup/route.js for another example):
//   - Validate input first, returning a 400 with a clear `error` message.
//   - Use the shared Prisma client from lib/prisma.js for DB access.
//   - Wrap the handler body in try/catch and return a 500 on unexpected errors.

import { NextResponse } from "next/server";
// import prisma from "@/lib/prisma"; // uncomment once you have a real model

// GET /api/sample
export async function GET() {
  try {
    // Replace with a real query once you've defined your own Prisma model,
    // e.g.: const items = await prisma.sampleItem.findMany();
    const items = [{ id: "1", name: "Sample item" }];
    return NextResponse.json(items);
  } catch (error) {
    console.error("GET /api/sample error:", error);
    return NextResponse.json(
      { error: "An error occurred while fetching sample items" },
      { status: 500 }
    );
  }
}

// POST /api/sample
export async function POST(req) {
  try {
    const { name } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    // Replace with a real write once you've defined your own Prisma model,
    // e.g.: const created = await prisma.sampleItem.create({ data: { name } });
    const created = { id: Date.now().toString(), name };

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error("POST /api/sample error:", error);
    return NextResponse.json(
      { error: "An error occurred while creating the sample item" },
      { status: 500 }
    );
  }
}
