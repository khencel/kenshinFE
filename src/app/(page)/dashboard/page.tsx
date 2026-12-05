
"use client";

import { useEffect, useState } from "react";
import styles from "../../(page)/management/menu/MenuManagement.module.css";

type ReservationSlot = {
    id: number;
    startTime: string;
    endTime: string;
    time: string;
    online: number;
    walkin: number;
    onlineCapacity: number;
    walkinCapacity: number;
};

const OPENING_HOUR = 10;
const CLOSING_HOUR = 23;
const INTERVAL = 2;

const TOTAL_CAPACITY = 50;
const ONLINE_CAPACITY = 25;
const WALKIN_CAPACITY = 25;

// Format 24-hour time to 12-hour time
const formatTime = (hour: number) => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;

    return `${displayHour}:00 ${period}`;
};

// Generate reservation slots automatically
const generateSlots = (): ReservationSlot[] => {
    const slots: ReservationSlot[] = [];

    let currentHour = OPENING_HOUR;
    let id = 1;

    // Sample data for demonstration
    const onlineSample = [18, 25, 8, 12, 5, 20, 3];
    const walkinSample = [25, 25, 25, 25, 25, 25, 25];

    while (currentHour < CLOSING_HOUR) {
        const endHour = Math.min(
            currentHour + INTERVAL,
            CLOSING_HOUR
        );

        slots.push({
            id: id++,
            startTime: `${String(currentHour).padStart(2, "0")}:00`,
            endTime: `${String(endHour).padStart(2, "0")}:00`,

            time: `${formatTime(currentHour)} - ${formatTime(endHour)}`,

            online: onlineSample[id - 2] ?? 0,
            walkin: walkinSample[id - 2] ?? 0,

            onlineCapacity: ONLINE_CAPACITY,
            walkinCapacity: WALKIN_CAPACITY,
        });

        currentHour = endHour;
    }

    return slots;
};

// Get today's date in local timezone
const getToday = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

export default function Dashboard() {
    const [branch, setBranch] = useState("1");
    const [date, setDate] = useState(getToday());

    const [slots, setSlots] = useState<ReservationSlot[]>(
        generateSlots()
    );

    // Reset demo data when branch or date changes.
    // Replace this with your API fetching logic later.
    useEffect(() => {
        setSlots(generateSlots());
    }, [branch, date]);

    // Calculate total reservations for the selected date
    const totalOnline = slots.reduce(
        (total, slot) => total + slot.online,
        0
    );

    const totalWalkin = slots.reduce(
        (total, slot) => total + slot.walkin,
        0
    );

    const totalRemainingOnline = slots.reduce(
        (total, slot) =>
            total + Math.max(0, slot.onlineCapacity - slot.online),
        0
    );

    const totalRemainingWalkin = slots.reduce(
        (total, slot) =>
            total + Math.max(0, slot.walkinCapacity - slot.walkin),
        0
    );

    const getPercentage = (value: number, capacity: number) => {
        return Math.min(100, (value / capacity) * 100);
    };

    const getRemaining = (value: number, capacity: number) => {
        return Math.max(0, capacity - value);
    };

    const getSlotStatus = (slot: ReservationSlot) => {
        if (
            slot.online >= slot.onlineCapacity &&
            slot.walkin >= slot.walkinCapacity
        ) {
            return {
                label: "Fully Occupied",
                className: "bg-danger",
            };
        }

        if (slot.online >= slot.onlineCapacity) {
            return {
                label: "Online Fully Booked",
                className: "bg-warning text-dark",
            };
        }

        return {
            label: "Available",
            className: "bg-success",
        };
    };

    return (
        <div className={styles.menuPage}>

            {/* PAGE HEADER */}
            <div className="mb-4">
                <h2 className={styles.pageTitle}>
                    Dahboard
                </h2>

                <p className={styles.pageDescription}>
                    Manage reservation schedules and branch capacity.
                </p>
            </div>

            <div className={styles.productCard}>
                <div className="p-3">

                    {/* RESERVATION SETTINGS */}
                    <h5 className="mb-3">
                        Reservation Settings
                    </h5>

                    <div className="row g-3">

                        {/* BRANCH */}
                        <div className="col-md-6">
                            <label className="form-label">
                                Branch
                            </label>

                            <select
                                className="form-select"
                                value={branch}
                                onChange={(e) =>
                                    setBranch(e.target.value)
                                }
                            >
                                <option value="1">
                                    Kenshin Makati
                                </option>

                                <option value="2">
                                    Kenshin SMDC
                                </option>
                            </select>
                        </div>

                        {/* DATE */}
                        <div className="col-md-6">
                            <label className="form-label">
                                Reservation Date
                            </label>

                            <input
                                type="date"
                                className="form-control"
                                min={getToday()}
                                value={date}
                                onChange={(e) =>
                                    setDate(e.target.value)
                                }
                            />
                        </div>

                    </div>

                    <hr className="my-4" />

                    {/* CAPACITY SUMMARY */}
                    <h5 className="mb-3">
                        Reservation Capacity
                    </h5>

                    <div className="row g-3 mb-4">

                        {/* TOTAL CAPACITY */}
                        <div className="col-md-4">
                            <div className="border rounded p-3 h-100">
                                <h3 className="mb-1">
                                    {TOTAL_CAPACITY}
                                </h3>

                                <small className="text-muted">
                                    Total Capacity Per Slot
                                </small>
                            </div>
                        </div>

                        {/* ONLINE CAPACITY */}
                        <div className="col-md-4">
                            <div className="border rounded p-3 h-100">
                                <h3 className="mb-1">
                                    {ONLINE_CAPACITY}
                                </h3>

                                <small className="text-muted">
                                    Online Reservation Capacity
                                </small>
                            </div>
                        </div>

                        {/* WALKIN CAPACITY */}
                        <div className="col-md-4">
                            <div className="border rounded p-3 h-100">
                                <h3 className="mb-1">
                                    {WALKIN_CAPACITY}
                                </h3>

                                <small className="text-muted">
                                    Walk-in Allocation
                                </small>
                            </div>
                        </div>

                    </div>

                    

                    <hr className="my-4" />

                    {/* RESERVATION SLOTS */}
                    <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">

                        <div>
                            <h5 className="mb-1">
                                Reservation Time Slots
                            </h5>

                            <small className="text-muted">
                                Operating Hours: 10:00 AM - 11:00 PM
                                {" | "}
                                Every 2 Hours
                            </small>
                        </div>

                        <span className="badge bg-secondary">
                            {slots.length} Slots
                        </span>

                    </div>

                    <div className="row g-3">

                        {slots.map((slot) => {
                            const status = getSlotStatus(slot);

                            const onlineRemaining = getRemaining(
                                slot.online,
                                slot.onlineCapacity
                            );

                            const walkinRemaining = getRemaining(
                                slot.walkin,
                                slot.walkinCapacity
                            );

                            return (
                                <div
                                    className="col-lg-6"
                                    key={slot.id}
                                >
                                    <div className="border rounded p-3 h-100">

                                        {/* SLOT HEADER */}
                                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">

                                            <strong>
                                                {slot.time}
                                            </strong>

                                            <span
                                                className={`badge ${status.className}`}
                                            >
                                                {status.label}
                                            </span>

                                        </div>

                                        {/* ONLINE RESERVATIONS */}
                                        <div className="mb-4">

                                            <div className="d-flex justify-content-between mb-2">

                                                <small className="fw-semibold">
                                                    Online Reservations
                                                </small>

                                                <small>
                                                    {slot.online} / {slot.onlineCapacity}
                                                </small>

                                            </div>

                                            <div
                                                className="progress"
                                                style={{ height: "8px" }}
                                            >
                                                <div
                                                    className="progress-bar bg-success"
                                                    role="progressbar"
                                                    style={{
                                                        width: `${getPercentage(
                                                            slot.online,
                                                            slot.onlineCapacity
                                                        )}%`,
                                                    }}
                                                />
                                            </div>

                                            <div className="d-flex justify-content-between mt-2">

                                                <small className="text-muted">
                                                    {onlineRemaining} remaining
                                                </small>

                                                {onlineRemaining === 0 && (
                                                    <small className="text-danger fw-semibold">
                                                        Fully Booked
                                                    </small>
                                                )}

                                            </div>

                                        </div>

                                        {/* WALK-IN ALLOCATION */}
                                        <div>

                                            <div className="d-flex justify-content-between mb-2">

                                                <small className="fw-semibold">
                                                    Walk-in Allocation
                                                </small>

                                                <small>
                                                    {slot.walkin} / {slot.walkinCapacity}
                                                </small>

                                            </div>

                                            <div
                                                className="progress"
                                                style={{ height: "8px" }}
                                            >
                                                <div
                                                    className="progress-bar bg-secondary"
                                                    role="progressbar"
                                                    style={{
                                                        width: `${getPercentage(
                                                            slot.walkin,
                                                            slot.walkinCapacity
                                                        )}%`,
                                                    }}
                                                />
                                            </div>

                                            <div className="d-flex justify-content-between mt-2">

                                                <small className="text-muted">
                                                    {walkinRemaining} remaining
                                                </small>

                                                {walkinRemaining === 0 && (
                                                    <small className="text-danger fw-semibold">
                                                        Fully Occupied
                                                    </small>
                                                )}

                                            </div>

                                        </div>

                                        {/* SLOT FOOTER */}
                                        <hr />

                                        <div className="d-flex justify-content-between align-items-center">

                                            <small className="text-muted">
                                                Total Guests
                                            </small>

                                            <strong>
                                                {slot.online + slot.walkin} / {TOTAL_CAPACITY}
                                            </strong>

                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    {/* CAPACITY INFORMATION */}
                    <div className="alert alert-info mt-4 mb-0">

                        <strong>Important:</strong>

                        <p className="mb-0 mt-1 small">
                            Each reservation slot has a maximum capacity
                            of 50 guests, divided into 25 online reservations
                            and 25 walk-in customers. Online and walk-in
                            allocations are managed separately.
                        </p>

                    </div>

                </div>
            </div>
        </div>
    );
}
