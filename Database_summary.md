# 📘 Database – `tripma` 

## **Entities & Relationships (Detailed Definition)**

```text
User {
    id                 String   PK (uuid, @default(uuid()))
    email              String?  UNIQUE (nullable)
    password           String?  (nullable)
    username           String?  (nullable)
    image              String?  (nullable) // from Google OAuth
    name               String?  (nullable) // from Google OAuth
    emailVerified      DateTime?(nullable) // from Google OAuth
    createdAt          DateTime @default(now())
    updatedAt          DateTime @updatedAt
}
Account {
    id                 String   PK (uuid, @default(uuid()))
    userId             String   FK -> User.id
    providerType       String
    provider           String
    providerAccountId  String
    refreshToken       String?  (nullable)
    accessToken        String?  (nullable)
    accessTokenExpires DateTime?(nullable)
    createdAt          DateTime @default(now())
    updatedAt          DateTime @updatedAt
    
    UNIQUE(provider, providerAccountId)
}
Flight {
    flightId           String   PK (uuid, @default(uuid()))
    fromCity           String
    toCity             String
    type               Boolean  // True = round-trip, False = one-way
    imgPath            String
    subtotalPrice      Float
    taxesAndFees       Float
    baggageFees        Float
    airlineName        String
    duration           String   // Format: "Xh Ymin"
    numberofStops      Int
    stopsInfo          String?  (nullable)
    fromToTime         String   // Format: "7:00AM - 4:15PM"
    Date               DateTime // Departure date/time
}
Seat {
    flightId           String   FK -> Flight.flightId
    seatNumber         String
    type               String   // "Economy" or "Business"
    available          Boolean
    price              Float
    
    PK(flightId, seatNumber) // Composite Primary Key
}
RoutePriceHistory {
    id                 String   PK (uuid, @default(uuid()))
    fromCity           String
    toCity             String
    date               DateTime
    price              Float
    createdAt          DateTime @default(now())
    
    INDEX(fromCity, toCity, date)
}
FlightDeals {
    id                 String   PK (uuid, @default(uuid()))
    placeName          String
    city               String
    imgPath            String
    price              Float
    description        String
}
UniquePlaces {
    id                 String   PK (uuid, @default(uuid()))
    placeName          String
    city               String
    imgPath            String
    price              Float
    description        String
    motivation         String
}
CommentSection {
    id                 String   PK (uuid, @default(uuid()))
    userId             String   FK -> User.id
    date               DateTime
    rate               Int
    description        String
}
Booking {
    id                  String   PK (uuid, @default(uuid()))
    userId              String?  FK -> User.id (nullable, guest checkout allowed)
    departingFlightId   String   FK -> Flight.flightId
    returningFlightId   String?  FK -> Flight.flightId (nullable, no returning flight for one-way)
    baggageFees         Float
    upgradeFees         Float
    total               Float
    confirmationMessage String   // Booking confirmation message
    createdAt           DateTime @default(now())
}
PassengerInfo {
    id                  String   PK (uuid, @default(uuid()))
    firstName           String
    middleName          String?  (nullable)
    lastName            String
    suffix              String?  (nullable)
    dateOfBirth         DateTime
    email               String
    phone               String
    redressNumber       String?  (nullable)
    knownTravelerNumber String?  (nullable)
    checkedBags         Int      @default(0) // Quantity of extra checked bags
    emergencyFirstName  String?  (nullable)
    emergencyLastName   String?  (nullable)
    emergencyEmail      String?  (nullable)
    emergencyPhone      String?  (nullable)
    departingSeat       String   // Tied to the passenger, not the booking
    arrivingSeat        String?  (nullable, no arriving seat for one-way)
    bookingId           String   FK -> Booking.id
}
PaymentInfo {
    id                  String   PK (uuid, @default(uuid()))
    paymentType         String   // e.g. "CREDIT_CARD", "PAYPAL"
    bookingId           String   FK -> Booking.id
    nameOnCard          String?  (nullable for 3rd party methods)
    cardNumber          String?  (nullable)
    ccv                 String?  (nullable)
    date                DateTime @default(now())
    expireDate          DateTime?(nullable)
    billingAddress      String?  (nullable)
    transactionId       String?  (nullable for e-wallets like PayPal)
    providerEmail       String?  (nullable)
    createdAt           DateTime @default(now())
    updatedAt           DateTime @updatedAt
}
SavedPaymentMethod {
    id                  String   PK (uuid, @default(uuid()))
    userId              String   FK -> User.id
    paymentType         String
    nameOnCard          String?  (nullable)
    last4Digits         String?  (nullable)
    expireDate          DateTime?(nullable)
    paymentToken        String?  (nullable)
    billingAddress      String?  (nullable)
    createdAt           DateTime @default(now())
}
ShareItinerary {
    id                  String   PK (uuid, @default(uuid()))
    bookingId           String   FK -> Booking.id
    email               String
    createdAt           DateTime @default(now())
}
```

---

## **Relationships Overview**

```text
User 1—N Account
User 1—N Booking (nullable — guest bookings have no User)
User 1—N CommentSection
User 1—N SavedPaymentMethod

Flight 1—N Seat
Flight 1—N Booking (as DepartingFlight)
Flight 1—N Booking (as ReturningFlight, nullable)

Booking 1—N PassengerInfo
Booking 1—N PaymentInfo
Booking 1—N ShareItinerary

FlightDeals, UniquePlaces, RoutePriceHistory — standalone (no FK), used for homepage and price charts
```

---

## **ERD Compact**

```mermaid
erDiagram
    User ||--o{ Account : "has"
    User ||--o{ CommentSection : "writes"
    User ||--o{ SavedPaymentMethod : "saves"
    User o|--o{ Booking : "makes (optional)"
    Flight ||--o{ Seat : "has"
    Flight ||--o{ Booking : "departing"
    Flight o|--o{ Booking : "returning (optional)"
    Booking ||--o{ PassengerInfo : "contains"
    Booking ||--o{ PaymentInfo : "paid via"
    Booking ||--o{ ShareItinerary : "shared with"
    %% Standalone Tables
    FlightDeals
    UniquePlaces
    RoutePriceHistory
```

---

## **Usage Notes for Code Generators**

* All standalone entity IDs use UUIDs (`@default(uuid())`). `Seat` uses the composite primary key `(flightId, seatNumber)`.

* **Data Types Matter**: Fields like prices and fees are `Float` (not `Int` or `Decimal`). Flags are strictly `Boolean`.

* `Booking.userId` is **nullable** — the app supports guest checkout, so do not assume a session user exists when creating a booking.

* `PassengerInfo.arrivingSeat` is **nullable** — one-way trips have no returning flight or arriving seat.

* `departingSeat` and `arrivingSeat` are linked strictly to the `Passenger` (`PassengerInfo`), **NOT** the `Booking`. This allows multiple passengers in a single booking to be assigned unique seats.

* `PaymentInfo` handles both Credit Card and 3rd-party payments (PayPal, Apple Pay). Because of this, card fields (`cardNumber`, `ccv`, etc.) are nullable. Always validate conditionally based on the `paymentType`.

* `Seat` uses a **composite primary key** `(flightId, seatNumber)`, not a single `id`.

* `Flight.type` and other booleans are plain `Boolean`, not string enums — there are no Prisma `enum` types in this schema.

* No explicit `onDelete` rules are defined. Default Prisma/PostgreSQL behavior depends on whether each relation is optional or required.

* `User.password` is nullable because Google-authenticated users have no local password.