// Other imports
import dayjs, { Dayjs } from "dayjs";

export default function timeLeftUntil(
    datetime: Date,
    exact: boolean = false
): string {
    let now: Dayjs = dayjs();
    let until: Dayjs = dayjs(datetime);

    if (now > until) {
        now = until;
        until = dayjs();
    }

    let [years, months, days, hours, minutes, seconds] = [
        "y",
        "M",
        "d",
        "h",
        "m",
        "s",
    ].map((s) => until.diff(now, s as "y" | "M" | "d" | "h" | "m" | "s"));

    const exact_str: string[] = [];

    if (years > 0) {
        if (exact) {
            exact_str.push(years.toString() + " year" + (years > 1 ? "s" : ""));
        } else {
            return years.toString() + " year" + (years > 1 ? "s" : "");
        }
    }
    if (months > 0) {
        if (exact) {
            months -= years * 12;
            exact_str.push(
                months.toString() + " month" + (months > 1 ? "s" : "")
            );
        } else {
            return months.toString() + " month" + (months > 1 ? "s" : "");
        }
    }
    if (days > 0) {
        if (exact) {
            days -= months * 30;
            exact_str.push(days.toString() + " day" + (days > 1 ? "s" : ""));
        } else {
            return days.toString() + " day" + (days > 1 ? "s" : "");
        }
    }
    if (hours > 0) {
        if (exact) {
            hours -= days * 24;
            exact_str.push(hours.toString() + " hour" + (hours > 1 ? "s" : ""));
        } else {
            return hours.toString() + " hour" + (hours > 1 ? "s" : "");
        }
    }
    if (minutes > 0) {
        if (exact) {
            minutes -= hours * 60;
            exact_str.push(
                minutes.toString() + " minute" + (minutes > 1 ? "s" : "")
            );
        } else {
            return minutes.toString() + " minute" + (minutes > 1 ? "s" : "");
        }
    }

    if (!exact) {
        return seconds.toString() + " second" + (seconds > 1 ? "s" : "");
    }

    if (seconds > 0) {
        seconds -= minutes * 60;
        exact_str.push(
            seconds.toString() + " second" + (seconds > 1 ? "s" : "")
        );
    }

    return exact_str.join(", ");
}
