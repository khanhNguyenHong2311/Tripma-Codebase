
---

# 📘 **Database – `tripma`** (PostgreSQL, via Prisma — see `prisma/schema.prisma`)

## **Entities & Relationships (Concise Definition)**

```
User {
    id PK (uuid)
    email UNIQUE (nullable)
    password (nullable)
    username (nullable)
    image (nullable)          // from Google OAuth
    name (nullable)           // from Google OAuth
    emailVerified (nullable)  // from Google OAuth
    createdAt
    updatedAt
}

Account {
    id PK (uuid)
    userId FK -> User.id
    providerType
    provider
    providerAccountId
    refreshToken (nullable)
    accessToken (nullable)
    accessTokenExpires (nullable)
    createdAt
    updatedAt
    UNIQUE(provider, providerAccountId)
}

Flight {
    flightId PK (uuid)
    fromCity
    toCity
    type BOOLEAN            // true = round-trip, false = one-way
    imgPath
    subtotalPrice
    taxesAndFees
    baggageFees
    airlineName
    duration                // format "Xh Ymin"
    numberofStops
    stopsInfo (nullable)
    fromToTime              // format "7:00AM - 4:15PM"
    Date                    // departure date/time
}

Seat {
    flightId FK -> Flight.flightId
    seatNumber
    type                    // "Economy" or "Business"
    available BOOLEAN
    price
    PK(flightId, seatNumber)
}

FlightDeals {
    id PK (uuid)
    placeName
    city
    imgPath
    price
    description
}

UniquePlaces {
    id PK (uuid)
    placeName
    city
    imgPath
    price
    description
    motivation
}

CommentSection {
    id PK (uuid)
    userId FK -> User.id
    date
    rate INT
    description
}

Booking {
    id PK (uuid)
    userId FK -> User.id (nullable, guest checkout allowed)
    departingFlightId FK -> Flight.flightId
    returningFlightId FK -> Flight.flightId (nullable)
    departingSeat
    arrivingSeat (nullable)
    baggageFees
    upgradeFees
    total
    confirmationMessage      // unique human-readable code
    createdAt
}

PassengerInfo {
    id PK (uuid)
    bookingId FK -> Booking.id
    firstName
    middleName (nullable)
    lastName
    suffix (nullable)
    dateOfBirth
    email
    phone
    redressNumber (nullable)
    knownTravelerNumber (nullable)
}

PaymentInfo {
    id PK (uuid)
    bookingId FK -> Booking.id
    paymentType
    nameOnCard
    cardNumber
    ccv
    date
    expireDate
    createdAt
    updatedAt
}

ShareItinerary {
    id PK (uuid)
    bookingId FK -> Booking.id
    email
    createdAt
}
```

---

## **Relationships Overview**

```
User 1—N Account
User 1—N Booking (nullable — guest bookings have no User)
User 1—N CommentSection

Flight 1—N Seat
Flight 1—N Booking (as DepartingFlight)
Flight 1—N Booking (as ReturningFlight, nullable)

Booking 1—N PassengerInfo
Booking 1—N PaymentInfo
Booking 1—N ShareItinerary

FlightDeals, UniquePlaces — standalone (no FK), used for homepage content
```

---

## **ERD Compact**

```
User
 ├── Account
 ├── CommentSection
 └── Booking ─┬── PassengerInfo
              ├── PaymentInfo
              └── ShareItinerary

Flight
 ├── Seat
 └── Booking (DepartingFlight / ReturningFlight)

FlightDeals, UniquePlaces (standalone)
```

---

## **Usage Notes for Code Generators**

* All PK fields are `uuid` (`@default(uuid())`), not auto-increment
  integers.
* `Booking.userId` is **nullable** — the app supports guest checkout, so
  do not assume a session user exists when creating a booking.
* `Booking.returningFlightId` / `arrivingSeat` are **nullable** — one-way
  trips have no returning flight or arriving seat.
* `Seat` uses a **composite primary key** `(flightId, seatNumber)`, not a
  single `id`.
* `Flight.type` and other booleans are plain `Boolean`, not string enums —
  there are no Prisma `enum` types in this schema.
* No cascade delete rules are defined → default Prisma/Postgres behavior
  applies (deletes will fail on referenced rows unless handled in code).
* `User.password` is nullable because Google-authenticated users have no
  local password.
