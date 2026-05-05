export const formatLKR = (value: number) =>
	new Intl.NumberFormat("en-LK", {
		style: "currency",
		currency: "LKR",
		maximumFractionDigits: 0,
	}).format(value);

export const formatNumber = (value: number) =>
	new Intl.NumberFormat("en-LK", {
		maximumFractionDigits: 2,
	}).format(value);

export const formatPercent = (value: number) =>
	`${new Intl.NumberFormat("en-LK", {
		maximumFractionDigits: 2,
	}).format(value)}%`;

export const formatDate = (value: Date | string) => {
	const date = typeof value === "string" ? new Date(value) : value;
	return new Intl.DateTimeFormat("en-LK", {
		month: "short",
		day: "2-digit",
		year: "numeric",
	}).format(date);
};

export const formatMonth = (monthIndex: number) =>
	new Intl.DateTimeFormat("en-LK", {
		month: "short",
	}).format(new Date(2024, monthIndex, 1));

export const formatISO = (value: Date) => value.toISOString();

export const addDays = (value: Date, days: number) => {
	const date = new Date(value);
	date.setDate(date.getDate() + days);
	return date;
};
