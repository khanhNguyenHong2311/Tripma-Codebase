"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import styles from "./page.module.css";

const filterLabels = ["Max price", "Shops", "Times", "Airlines", "Seat class", "More"];
const priceGridHeaders = ["2/12", "2/13", "2/14", "2/15", "2/16"];
const priceGridRows = [
  ["3/7", "$837", "$592", "$592", "$1,308", "$837"],
  ["3/8", "$837", "$592", "$592", "$837", "$1,308"],
  ["3/9", "$624", "$592", "$624", "$592", "$592"],
  ["3/10", "$1,308", "$624", "$624", "$837", "$837"],
  ["3/11", "$592", "$624", "$1,308", "$837", "$624"],
];

function formatSearchDate(value) {
  if (!value) {
    return "Depart - Return";
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function formatCriteriaDates(searchParameters) {
  const start = formatSearchDate(searchParameters.startDate);

  if (!searchParameters.type || !searchParameters.endDate) {
    return start;
  }

  return `${start} - ${formatSearchDate(searchParameters.endDate)}`;
}

function CriteriaBar({ searchParameters }) {
  const adultLabel = `${searchParameters.adults} ${Number(searchParameters.adults) === 1 ? "adult" : "adults"}`;
  const minorLabel = Number(searchParameters.minors)
    ? `, ${searchParameters.minors} ${Number(searchParameters.minors) === 1 ? "minor" : "minors"}`
    : "";

  return (
    <section className={styles.criteria} aria-label="Current search">
      <div className={styles.criteriaFlexible}>
        <Image src="/departure.svg" alt="" width={32} height={32} />
        <span>{searchParameters.fromCity}</span>
      </div>
      <span className={styles.criteriaDivider} />
      <div className={styles.criteriaFlexible}>
        <Image src="/arrival.svg" alt="" width={32} height={32} />
        <span>{searchParameters.toCity}</span>
      </div>
      <span className={styles.criteriaDivider} />
      <div className={styles.criteriaDates}>
        <Image src="/calendar.svg" alt="" width={32} height={32} />
        <span>{formatCriteriaDates(searchParameters)}</span>
      </div>
      <span className={styles.criteriaDivider} />
      <div className={styles.criteriaFlexible}>
        <Image src="/person.svg" alt="" width={32} height={32} />
        <span>{adultLabel}{minorLabel}</span>
      </div>
      <Link className={styles.criteriaSearch} href="/">Search</Link>
    </section>
  );
}

function FlightRow({ flight }) {
  const stopLabel = flight.stopsNumber === 0
    ? "Nonstop"
    : `${flight.stopsNumber} ${flight.stopsNumber === 1 ? "stop" : "stops"}`;
  const tripLabel = flight.type ? "round trip" : "one way";

  return (
    <article className={styles.flightRow}>
      {flight.imgPath ? (
        <Image
          className={styles.airlineImage}
          src={flight.imgPath}
          alt=""
          width={40}
          height={40}
          unoptimized
        />
      ) : (
        <Image className={styles.airlineImage} src="/flight.svg" alt="" width={40} height={40} />
      )}
      <div className={styles.flightData}>
        <div className={styles.primaryData}>
          <span>{flight.duration}</span>
          <span>{flight.fromToTime}</span>
          <span>{stopLabel}</span>
          <span>${flight.subtotalPrice}</span>
        </div>
        <div className={styles.secondaryData}>
          <span>{flight.airlineName}</span>
          <time dateTime={flight.date}>{formatSearchDate(flight.date?.slice(0, 10))}</time>
          <span>{flight.stopsInfo || `${flight.availableSeats} seats available`}</span>
          <span>{tripLabel} · ${flight.taxesAndFees} fees</span>
        </div>
      </div>
    </article>
  );
}

function FlightSection({ title, flights, showMap = false }) {
  const [showAll, setShowAll] = useState(false);

  return (
    <section className={styles.flightSection}>
      <h2>{title}</h2>
      <div className={`${styles.scrollingTable} ${showAll ? styles.expandedTable : ""}`}>
        {flights.length === 0 ? (
          <p className={styles.emptyList}>No available flights found for this leg.</p>
        ) : (
          <div className={styles.flightTable}>
            {flights.map((flight, index) => (
              <div key={flight.flightId}>
                <FlightRow flight={flight} />
                {index < flights.length - 1 && <div className={styles.rowDivider} />}
              </div>
            ))}
          </div>
        )}
      </div>
      {flights.length > 0 && (
        <button className={styles.showFlightsButton} type="button" onClick={() => setShowAll((current) => !current)}>
          {showAll ? "Show fewer flights" : "Show all flights"}
        </button>
      )}
      {showMap && (
        <Image
          className={styles.routeMap}
          src="/Map.svg"
          alt="Map showing the selected flight route"
          width={872}
          height={171}
        />
      )}
    </section>
  );
}

function PriceInsights() {
  return (
    <aside className={styles.insights} aria-label="Price insights">
      <h2>Price grid (flexible dates)</h2>
      <div className={styles.priceGrid}>
        <span />
        {priceGridHeaders.map((header) => <strong key={header}>{header}</strong>)}
        {priceGridRows.flatMap((row) => row.map((cell, index) => (
          index === 0
            ? <strong key={`${row[0]}-${cell}`}>{cell}</strong>
            : <span key={`${row[0]}-${index}`}>{cell}</span>
        )))}
      </div>

      <h2 className={styles.historyTitle}>Price history</h2>
      <div className={styles.priceHistory}>
        <div className={styles.historyLabels}>
          <span>$1000</span>
          <span>$750</span>
          <span>$500</span>
          <span>$250</span>
        </div>
        <div className={styles.historyLines} />
        <Image className={styles.historyFill} src="/pricehistoryfill.svg" alt="" width={300} height={130} />
        <Image className={styles.historyLine} src="/pricehistoryline.svg" alt="" width={300} height={70} />
      </div>

      <div className={styles.priceRating}>
        <div>
          <h2>Price rating</h2>
          <span>Buy soon</span>
        </div>
        <p>We recommend booking soon. The average cost of this flight is $750, but could rise 18% to $885 in two weeks.</p>
        <small>Tripma analyzes thousands of flights, prices, and trends to ensure you get the best deal.</small>
      </div>
    </aside>
  );
}

export default function FlightsPage() {
  const [searchParameters, setSearchParameters] = useState(null);
  const [departingFlights, setDepartingFlights] = useState([]);
  const [arrivingFlights, setArrivingFlights] = useState([]);
  const [flights, setFlights] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [hasSearchParameters, setHasSearchParameters] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchFlights() {
      setIsLoading(true);
      setError("");

      const storedParameters = localStorage.getItem("searchParams");

      if (!storedParameters) {
        setHasSearchParameters(false);
        setIsLoading(false);
        return;
      }

      let parsedParameters;

      try {
        parsedParameters = JSON.parse(storedParameters);
      } catch {
        setHasSearchParameters(false);
        setIsLoading(false);
        return;
      }

      if (!parsedParameters || typeof parsedParameters !== "object") {
        setHasSearchParameters(false);
        setIsLoading(false);
        return;
      }

      setSearchParameters(parsedParameters);
      setHasSearchParameters(true);

      const query = new URLSearchParams();
      query.set("fromCity", parsedParameters.fromCity ?? "");
      query.set("toCity", parsedParameters.toCity ?? "");
      query.set("startDate", parsedParameters.startDate ?? "");
      query.set("type", String(parsedParameters.type));
      query.set("adults", String(parsedParameters.adults));
      query.set("minors", String(parsedParameters.minors));

      if (parsedParameters.endDate) {
        query.set("endDate", parsedParameters.endDate);
      }

      try {
        const response = await fetch(`/api/flights?${query.toString()}`, {
          signal: controller.signal,
        });
        let result;

        try {
          result = await response.json();
        } catch {
          throw new Error("Unable to read flight results.");
        }

        if (!response.ok) {
          throw new Error(result.message || "Unable to load flights.");
        }

        const nextDepartingFlights = result.departingFlights ?? [];
        const nextArrivingFlights = (
          parsedParameters.type && parsedParameters.endDate
            ? result.arrivingFlights ?? []
            : []
        );

        // UC-01 POST-2: Update every flight collection from the successful response.
        setDepartingFlights(nextDepartingFlights);
        setArrivingFlights(nextArrivingFlights);
        setFlights([...nextDepartingFlights, ...nextArrivingFlights]);
      } catch (requestError) {
        if (requestError.name !== "AbortError") {
          setDepartingFlights([]);
          setArrivingFlights([]);
          setFlights([]);
          setError(requestError.message || "Unable to load flights.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchFlights();
    return () => controller.abort();
  }, []);

  const noResults = !isLoading
    && !error
    && hasSearchParameters
    && flights.length === 0;

  return (
    <main className={styles.page}>
      {searchParameters && <CriteriaBar searchParameters={searchParameters} />}

      {searchParameters && (
        <div className={styles.filters} aria-label="Flight filters">
          {filterLabels.map((label) => (
            <button key={label} type="button">{label}<span /></button>
          ))}
        </div>
      )}

      {isLoading && (
        <div className={styles.state} role="status">
          <div className={styles.spinner} />
          <h1>Searching for flights</h1>
          <p>Comparing the best available options for your trip.</p>
        </div>
      )}

      {!isLoading && !hasSearchParameters && (
        <div className={styles.state}>
          <h1>No search parameters found</h1>
          <p>Return to the home page to start a flight search.</p>
          <Link href="/">Search flights</Link>
        </div>
      )}

      {!isLoading && error && (
        <div className={`${styles.state} ${styles.errorState}`} role="alert">
          <h1>We couldn&apos;t load your flights</h1>
          <p>{error}</p>
        </div>
      )}

      {noResults && (
        <div className={styles.state}>
          <h1>No flights found</h1>
          <p>There are no available flights matching this search.</p>
          <Link href="/">Change search</Link>
        </div>
      )}

      {!isLoading && !error && hasSearchParameters && !noResults && (
        <div className={styles.resultsLayout}>
          <div className={styles.flightResults}>
            <FlightSection title="Choose a departing flight" flights={departingFlights} showMap />
            {searchParameters?.type && searchParameters?.endDate && (
              <FlightSection title="Choose a returning flight" flights={arrivingFlights} showMap />
            )}
          </div>
          <PriceInsights />
        </div>
      )}
    </main>
  );
}
