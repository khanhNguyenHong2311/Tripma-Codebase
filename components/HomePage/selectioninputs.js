"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./selectioninputs.module.css";

const cityOptions = ["Los Angeles", "New York", "Chicago"];
const weekDays = ["S", "M", "T", "W", "T", "F", "S"];
const initialErrors = {
  fromCity: "",
  toCity: "",
  startDate: "",
  adults: "",
};

function toDateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateValue(value) {
  if (!value) {
    return null;
  }

  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function getCalendarDays(monthDate) {
  const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const gridStart = new Date(firstDay);
  gridStart.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + index);
    return day;
  });
}

function formatMonth(monthDate) {
  return monthDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function formatSchedule(selectedDates, tripType) {
  const start = parseDateValue(selectedDates.startDate);
  const end = parseDateValue(selectedDates.endDate);

  if (!start) {
    return tripType ? "Depart - Return" : "Depart";
  }

  const startLabel = start.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });

  if (!tripType || !end) {
    return startLabel;
  }

  const endLabel = end.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `${startLabel} - ${endLabel}`;
}

function CalendarMonth({ monthDate, selectedDates, onSelect }) {
  const startDate = parseDateValue(selectedDates.startDate);
  const endDate = parseDateValue(selectedDates.endDate);
  const rangeStart = startDate && endDate
    ? Math.min(startDate.getTime(), endDate.getTime())
    : null;
  const rangeEnd = startDate && endDate
    ? Math.max(startDate.getTime(), endDate.getTime())
    : null;

  return (
    <div className={styles.calendarMonth}>
      <strong>{formatMonth(monthDate)}</strong>
      <div className={styles.calendarGrid}>
        {weekDays.map((day, index) => (
          <span className={styles.weekDay} key={`${day}-${index}`}>{day}</span>
        ))}
        {getCalendarDays(monthDate).map((day) => {
          const value = toDateValue(day);
          const selected = value === selectedDates.startDate || value === selectedDates.endDate;
          const inRange = rangeStart !== null
            && day.getTime() >= rangeStart
            && day.getTime() <= rangeEnd;
          const outsideMonth = day.getMonth() !== monthDate.getMonth();

          return (
            <button
              className={`${styles.calendarDay} ${outsideMonth ? styles.outsideMonth : ""} ${inRange ? styles.inRange : ""} ${selected ? styles.selectedDay : ""}`}
              key={value}
              type="button"
              onClick={() => onSelect(value)}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DatePicker({ selectedDates, setSelectedDates, tripType, setTripType, onDone }) {
  const initialMonth = parseDateValue(selectedDates.startDate) || new Date();
  const [visibleMonth, setVisibleMonth] = useState(
    new Date(initialMonth.getFullYear(), initialMonth.getMonth(), 1),
  );
  const nextMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);

  function selectDate(value) {
    if (!tripType) {
      setSelectedDates({ startDate: value, endDate: "" });
      return;
    }

    setSelectedDates((current) => {
      if (!current.startDate || current.endDate) {
        return { startDate: value, endDate: "" };
      }

      return { ...current, endDate: value };
    });
  }

  return (
    <div className={styles.datePicker}>
      <div className={styles.datePickerHeader}>
        <div className={styles.radioGroup} aria-label="Trip type">
          <button type="button" onClick={() => setTripType(true)}>
            <span className={tripType ? styles.radioActive : styles.radio} />
            Round trip
          </button>
          <button
            type="button"
            onClick={() => {
              setTripType(false);
              setSelectedDates((current) => ({ ...current, endDate: "" }));
            }}
          >
            <span className={!tripType ? styles.radioActive : styles.radio} />
            One way
          </button>
        </div>
        <div className={styles.dateFieldPreview}>
          <Image src="/calendar.svg" alt="" width={32} height={32} />
          <span>{formatSchedule(selectedDates, tripType)}</span>
        </div>
        <button className={styles.doneButton} type="button" onClick={onDone}>Done</button>
      </div>

      <div className={styles.calendars}>
        <button
          className={styles.monthArrow}
          type="button"
          aria-label="Previous month"
          onClick={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() - 1, 1))}
        >
          ‹
        </button>
        <CalendarMonth monthDate={visibleMonth} selectedDates={selectedDates} onSelect={selectDate} />
        <CalendarMonth monthDate={nextMonth} selectedDates={selectedDates} onSelect={selectDate} />
        <button
          className={styles.monthArrow}
          type="button"
          aria-label="Next month"
          onClick={() => setVisibleMonth((current) => new Date(current.getFullYear(), current.getMonth() + 1, 1))}
        >
          ›
        </button>
      </div>
    </div>
  );
}

export default function SelectionInputs() {
  const router = useRouter();
  const searchRef = useRef(null);
  const [selectedCityFrom, setSelectedCityFrom] = useState("");
  const [selectedCityTo, setSelectedCityTo] = useState("");
  const [selectedDates, setSelectedDates] = useState({ startDate: "", endDate: "" });
  const [adultsCount, setAdultsCount] = useState(1);
  const [minorsCount, setMinorsCount] = useState(0);
  const [tripType, setTripType] = useState(true);
  const [openPopover, setOpenPopover] = useState("");
  const [errors, setErrors] = useState(initialErrors);

  useEffect(() => {
    function closeOnOutsideClick(event) {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setOpenPopover("");
      }
    }

    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => document.removeEventListener("pointerdown", closeOnOutsideClick);
  }, []);

  function handleSearch() {
    const nextErrors = {
      fromCity: selectedCityFrom.trim() ? "" : "Enter a departure city.",
      toCity: selectedCityTo.trim() ? "" : "Enter an arrival city.",
      startDate: selectedDates.startDate ? "" : "Select a departure date.",
      adults: adultsCount > 0 ? "" : "Add at least one adult.",
    };

    setErrors(nextErrors);

    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    const searchParameters = {
      fromCity: selectedCityFrom,
      toCity: selectedCityTo,
      startDate: selectedDates.startDate,
      endDate: selectedDates.endDate,
      adults: adultsCount,
      minors: minorsCount,
      type: tripType,
    };

    // UC-01 POST-1: Persist valid search parameters before navigating.
    localStorage.setItem("searchParams", JSON.stringify(searchParameters));
    router.push("/flights");
  }

  const passengerLabel = `${adultsCount} ${adultsCount === 1 ? "adult" : "adults"}${
    minorsCount ? `, ${minorsCount} ${minorsCount === 1 ? "minor" : "minors"}` : ""
  }`;

  return (
    <section className={styles.hero} aria-labelledby="search-heading">
      <Image className={styles.heroMap} src="/hero.png" alt="" fill priority />
      <h1 id="search-heading" className={styles.heroTitle}>
        <Image src="/heroText.svg" alt="It's more than just a trip" width={756} height={265} priority />
      </h1>

      <div className={styles.controls} ref={searchRef}>
        <div className={`${styles.flexField} ${openPopover === "from" ? styles.activeField : ""} ${errors.fromCity ? styles.invalidField : ""}`}>
          <div className={styles.inputShell}>
            <Image src="/departure.svg" alt="" width={32} height={32} />
            <input
              aria-label="Departure city"
              aria-invalid={Boolean(errors.fromCity)}
              value={selectedCityFrom}
              onFocus={() => setOpenPopover("from")}
              onChange={(event) => {
                setSelectedCityFrom(event.target.value);
                setErrors((current) => ({ ...current, fromCity: "" }));
              }}
              placeholder="From where?"
            />
          </div>
          {errors.fromCity && <small>{errors.fromCity}</small>}
          {openPopover === "from" && (
            <div className={styles.cityPopover}>
              <div className={styles.cityOptions}>
                {cityOptions.map((city, index) => (
                  <button
                    className={index === 0 ? styles.highlightedOption : ""}
                    key={city}
                    type="button"
                    onClick={() => {
                      setSelectedCityFrom(city);
                      setErrors((current) => ({ ...current, fromCity: "" }));
                      setOpenPopover("");
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className={styles.divider} />

        <div className={`${styles.flexField} ${openPopover === "to" ? styles.activeField : ""} ${errors.toCity ? styles.invalidField : ""}`}>
          <div className={styles.inputShell}>
            <Image src="/arrival.svg" alt="" width={32} height={32} />
            <input
              aria-label="Arrival city"
              aria-invalid={Boolean(errors.toCity)}
              value={selectedCityTo}
              onFocus={() => setOpenPopover("to")}
              onChange={(event) => {
                setSelectedCityTo(event.target.value);
                setErrors((current) => ({ ...current, toCity: "" }));
              }}
              placeholder="Where to?"
            />
          </div>
          {errors.toCity && <small>{errors.toCity}</small>}
          {openPopover === "to" && (
            <div className={styles.cityPopover}>
              <div className={styles.cityOptions}>
                {["New York", "Los Angeles", "Chicago"].map((city, index) => (
                  <button
                    className={index === 0 ? styles.highlightedOption : ""}
                    key={city}
                    type="button"
                    onClick={() => {
                      setSelectedCityTo(city);
                      setErrors((current) => ({ ...current, toCity: "" }));
                      setOpenPopover("");
                    }}
                  >
                    {city}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <span className={styles.divider} />

        <div className={`${styles.scheduleField} ${openPopover === "dates" ? styles.activeField : ""} ${errors.startDate ? styles.invalidField : ""}`}>
          <button
            className={styles.fieldButton}
            type="button"
            aria-expanded={openPopover === "dates"}
            onClick={() => setOpenPopover((current) => current === "dates" ? "" : "dates")}
          >
            <Image src="/calendar.svg" alt="" width={32} height={32} />
            <span>{formatSchedule(selectedDates, tripType)}</span>
          </button>
          {errors.startDate && <small>{errors.startDate}</small>}
          {openPopover === "dates" && (
            <DatePicker
              selectedDates={selectedDates}
              setSelectedDates={(value) => {
                setSelectedDates(value);
                setErrors((current) => ({ ...current, startDate: "" }));
              }}
              tripType={tripType}
              setTripType={setTripType}
              onDone={() => setOpenPopover("")}
            />
          )}
        </div>

        <span className={styles.divider} />

        <div className={`${styles.passengerField} ${openPopover === "passengers" ? styles.activeField : ""} ${errors.adults ? styles.invalidField : ""}`}>
          <button
            className={styles.fieldButton}
            type="button"
            aria-expanded={openPopover === "passengers"}
            onClick={() => setOpenPopover((current) => current === "passengers" ? "" : "passengers")}
          >
            <Image src="/person.svg" alt="" width={32} height={32} />
            <span>{passengerLabel}</span>
          </button>
          {errors.adults && <small>{errors.adults}</small>}
          {openPopover === "passengers" && (
            <div className={styles.passengerPopover}>
              <div className={styles.passengerRow}>
                <span>Adults:</span>
                <button type="button" onClick={() => setAdultsCount((count) => count - 1)}>
                  <Image src="/minus.svg" alt="Subtract adult" width={32} height={32} />
                </button>
                <strong>{adultsCount}</strong>
                <button
                  type="button"
                  onClick={() => {
                    setAdultsCount((count) => count + 1);
                    setErrors((current) => ({ ...current, adults: "" }));
                  }}
                >
                  <Image src="/plus.svg" alt="Add adult" width={32} height={32} />
                </button>
              </div>
              <div className={styles.passengerRow}>
                <span>Minors:</span>
                <button type="button" onClick={() => setMinorsCount((count) => count - 1)}>
                  <Image src="/minus.svg" alt="Subtract minor" width={32} height={32} />
                </button>
                <strong>{minorsCount}</strong>
                <button type="button" onClick={() => setMinorsCount((count) => count + 1)}>
                  <Image src="/plus.svg" alt="Add minor" width={32} height={32} />
                </button>
              </div>
            </div>
          )}
        </div>

        <button className={styles.searchButton} type="button" onClick={handleSearch}>Search</button>
      </div>
    </section>
  );
}
