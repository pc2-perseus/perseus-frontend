export function cronExpressionToHumanReadable(cron: string): string {
    const parts: string[] = cron.trim().split(/\s+/);

    if (parts.length !== 5) {
        return "";
    }

    const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;

    return [
        describeTime(minute, hour),
        describeDate(dayOfMonth, month, dayOfWeek),
    ]
        .filter(Boolean)
        .join(", ");
}

function describeTime(minute: string, hour: string): string {
    const minuteStep: number | null = getStep(minute);
    const hourStep: number | null = getStep(hour);

    if (minuteStep && hourStep) {
        return `Every ${minuteStep} minutes, every ${hourStep} hours`;
    }

    if (minuteStep && hour === "*") {
        return `Every ${minuteStep} minutes`;
    }

    if (hourStep && minute === "0") {
        return `Every ${hourStep} hours`;
    }

    if (minuteStep && isNumber(hour)) {
        return `Every ${minuteStep} minutes during the ${formatHour(Number(hour))} hour`;
    }

    if (isNumber(minute) && hour === "*") {
        return `At minute ${minute} of every hour`;
    }

    if (isNumber(minute) && isNumber(hour)) {
        return `At ${formatTime(Number(hour), Number(minute))}`;
    }

    if (minute === "*" && hour === "*") {
        return "Every minute";
    }

    return `At ${minute} ${hour}`;
}

function describeDate(
    dayOfMonth: string,
    month: string,
    dayOfWeek: string
): string {
    if (dayOfMonth === "*" && month === "*" && dayOfWeek === "*") {
        return "every day";
    }

    const parts: string[] = [];

    if (dayOfMonth !== "*") {
        parts.push(`on day ${dayOfMonth} of the month`);
    }

    if (month !== "*") {
        parts.push(`in month ${month}`);
    }

    if (dayOfWeek !== "*") {
        parts.push(`on ${describeDaysOfWeek(dayOfWeek)}`);
    }

    return parts.join(", ");
}

function describeDaysOfWeek(expression: string): string {
    const days: Record<string, string> = {
        "0": "Sunday",
        "1": "Monday",
        "2": "Tuesday",
        "3": "Wednesday",
        "4": "Thursday",
        "5": "Friday",
        "6": "Saturday",
        "7": "Sunday",
    };

    if (days[expression]) {
        return days[expression];
    }

    if (expression.includes(",")) {
        const values: string[] = expression
            .split(",")
            .map((value: string) => days[value] ?? value);

        return formatList(values);
    }

    if (expression.includes("-")) {
        const [start, end] = expression.split("-");

        return `${days[start] ?? start} through ${days[end] ?? end}`;
    }

    return expression;
}

function getStep(expression: string): number | null {
    const match: RegExpMatchArray | null = expression.match(/^\*\/(\d+)$/);

    if (!match) {
        return null;
    }

    return Number(match[1]);
}

function isNumber(value: string): boolean {
    return /^\d+$/.test(value);
}

function formatTime(hour: number, minute: number): string {
    const period: "AM" | "PM" = hour >= 12 ? "PM" : "AM";
    const displayHour: number = hour % 12 || 12;

    return `${displayHour}:${minute.toString().padStart(2, "0")} ${period}`;
}

function formatHour(hour: number): string {
    const period: "AM" | "PM" = hour >= 12 ? "PM" : "AM";
    const displayHour: number = hour % 12 || 12;

    return `${displayHour} ${period}`;
}

function formatList(values: string[]): string {
    if (values.length === 0) {
        return "";
    }

    if (values.length === 1) {
        return values[0];
    }

    if (values.length === 2) {
        return `${values[0]} and ${values[1]}`;
    }

    return `${values.slice(0, -1).join(", ")}, and ${values.at(-1)}`;
}
