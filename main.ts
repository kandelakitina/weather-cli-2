import { parseArgs } from "@std/cli/parse-args";

type Units = "metric" | "imperial";

interface GeoResult {
  latitude: number;
  longitude: number;
  name: string;
  country: string;
}

interface WeatherResult {
  temperature: number;
  windspeed: number;
  weathercode: number;
}

/* ------------------ CLI PARSING ------------------ */

const args = parseArgs(Deno.args, {
  alias: {
    h: "help",
    v: "verbose",
    c: "city",
  },
  boolean: ["help", "verbose"],
  string: ["city", "units"],
  default: {
    units: "metric",
  },
});

if (args.help) {
  printHelp();
  Deno.exit(0);
}

const city = args.city ?? args._[0];
const units = args.units as Units;
const verbose = args.verbose;

if (!city) {
  error("City name is required");
  Deno.exit(1);
}

if (!["metric", "imperial"].includes(units)) {
  error("Units must be 'metric' or 'imperial'");
  Deno.exit(1);
}

/* ------------------ MAIN ------------------ */

try {
  const location = await getCityLocation(city as string, verbose);
  const weather = await getWeather(location, units, verbose);

  printWeather(location, weather, units);
} catch (err) {
  error(err instanceof Error ? err.message : "Unknown error");
  Deno.exit(1);
}

/* ------------------ FUNCTIONS ------------------ */

function printHelp() {
  console.log(`
Weather CLI (Open-Meteo)

Usage:
  weather <city> [options]

Options:
  --city <name>        City name (can also be positional)
  --units <type>       metric | imperial (default: metric)
  -v, --verbose        Verbose output
  -h, --help           Show this help

Examples:
  weather London
  weather --city=Berlin --units=imperial
`);
}

function info(msg: string) {
  console.log(`ℹ️  ${msg}`);
}

function error(msg: string) {
  console.error(`❌ ${msg}`);
}

/* ------------------ API ------------------ */

async function getCityLocation(
  name: string,
  verbose = false,
): Promise<GeoResult> {
  if (verbose) info(`Geocoding city: ${name}`);

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${
    encodeURIComponent(name)
  }&count=1`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch geocoding data");
  }

  const data = await res.json();

  if (!data.results || data.results.length === 0) {
    throw new Error(`City "${name}" not found`);
  }

  const city = data.results[0];

  return {
    latitude: city.latitude,
    longitude: city.longitude,
    name: city.name,
    country: city.country,
  };
}

async function getWeather(
  location: GeoResult,
  units: Units,
  verbose = false,
): Promise<WeatherResult> {
  if (verbose) {
    info(
      `Fetching weather for ${location.name} (${location.latitude}, ${location.longitude})`,
    );
  }

  const tempUnit = units === "imperial" ? "fahrenheit" : "celsius";
  const windUnit = units === "imperial" ? "mph" : "kmh";

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true&temperature_unit=${tempUnit}&windspeed_unit=${windUnit}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to fetch weather data");
  }

  const data = await res.json();

  return {
    temperature: data.current_weather.temperature,
    windspeed: data.current_weather.windspeed,
    weathercode: data.current_weather.weathercode,
  };
}

/* ------------------ OUTPUT ------------------ */

function printWeather(
  location: GeoResult,
  weather: WeatherResult,
  units: Units,
) {
  const tempSymbol = units === "imperial" ? "°F" : "°C";
  const windUnit = units === "imperial" ? "mph" : "km/h";

  console.log(`
🌍  ${location.name}, ${location.country}
🌡️  Temperature: ${weather.temperature}${tempSymbol}
💨  Wind: ${weather.windspeed} ${windUnit}
`);
}
