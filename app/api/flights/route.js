import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import prisma from "@/lib/prisma";

function parsePassengerCount(value) {
  return Number.parseInt(value ?? "0", 10) || 0;
}

function getDateRange(value) {
  if (!value) {
    return null;
  }

  const rangeStart = new Date(value);

  if (Number.isNaN(rangeStart.getTime())) {
    return null;
  }

  return {
    rangeStart,
    rangeEnd: new Date(rangeStart.getTime() + 24 * 60 * 60 * 1000),
  };
}

async function findFlights({ fromCity, toCity, type, dateRange, totalPassengers }) {
  const conditions = [Prisma.sql`f."type" = ${type}`];

  if (fromCity) {
    conditions.push(Prisma.sql`f."fromCity" = ${fromCity}`);
  }

  if (toCity) {
    conditions.push(Prisma.sql`f."toCity" = ${toCity}`);
  }

  if (dateRange) {
    conditions.push(
      Prisma.sql`f."Date" >= ${dateRange.rangeStart} AND f."Date" < ${dateRange.rangeEnd}`,
    );
  }

  const requiredSeats = Math.max(1, totalPassengers);

  return prisma.$queryRaw`
    SELECT
      f."flightId",
      f."fromCity",
      f."toCity",
      f."type",
      f."imgPath",
      f."subtotalPrice",
      f."taxesAndFees",
      f."airlineName",
      f."duration",
      f."fromToTime",
      f."Date" AS "date",
      COUNT(s."seatNumber")::int AS "availableSeats",
      f."numberofStops" AS "stopsNumber",
      f."stopsInfo"
    FROM "Flight" f
    INNER JOIN "Seat" s
      ON s."flightId" = f."flightId"
      AND s."available" = true
    WHERE ${Prisma.join(conditions, " AND ")}
    GROUP BY
      f."flightId",
      f."fromCity",
      f."toCity",
      f."type",
      f."imgPath",
      f."subtotalPrice",
      f."taxesAndFees",
      f."airlineName",
      f."duration",
      f."fromToTime",
      f."Date",
      f."numberofStops",
      f."stopsInfo"
    -- BR-SEARCH-002: Only return flights with at least one available seat.
    -- BR-SEARCH-003: Available seats must cover all passengers.
    HAVING COUNT(s."seatNumber") >= ${requiredSeats}
    ORDER BY f."Date" ASC
  `;
}

export async function GET(request) {
  try {
    const searchParams = new URL(request.url).searchParams;
    const fromCity = searchParams.get("fromCity");
    const toCity = searchParams.get("toCity");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const type = searchParams.get("type") === "true";
    const adults = parsePassengerCount(searchParams.get("adults"));
    const minors = parsePassengerCount(searchParams.get("minors"));

    // BR-SEARCH-001: Total passengers = adults + minors
    const totalPassengers = adults + minors;

    // BR-SEARCH-008: Preserve the API's optional-query-parameter behavior.
    // BR-SEARCH-004: Search departure within a half-open 24-hour interval.
    const departingFlights = await findFlights({
      fromCity,
      toCity,
      type,
      dateRange: getDateRange(startDate),
      totalPassengers,
    });

    let arrivingFlights = [];

    // BR-SEARCH-006: Query returns only for round-trip searches with endDate.
    if (type && endDate) {
      // BR-SEARCH-005: Search return within a half-open 24-hour interval.
      // BR-SEARCH-007: Reverse origin and destination for the return leg.
      arrivingFlights = await findFlights({
        fromCity: toCity,
        toCity: fromCity,
        type,
        dateRange: getDateRange(endDate),
        totalPassengers,
      });
    }

    return NextResponse.json({ departingFlights, arrivingFlights });
  } catch {
    console.error("Unable to search flights");
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
