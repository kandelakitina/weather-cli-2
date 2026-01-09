# Weather-CLI App 2
[![Ask DeepWiki](https://devin.ai/assets/askdeepwiki.png)](https://deepwiki.com/kandelakitina/weather-cli-2)

A simple command-line tool built with Deno to fetch and display the current weather for a specified city using the [Open-Meteo](https://open-meteo.com/) API.

## Prerequisites

This project is configured to use [Nix](https://nixos.org/) with Flakes for a reproducible development environment.

- [Nix](https://nixos.org/download.html) (with Flakes enabled)

## Setup

1.  Clone the repository:
    ```sh
    git clone https://github.com/kandelakitina/weather-cli-2.git
    cd weather-cli-2
    ```

2.  Enter the development environment using Nix. This will install Deno and `just`.
    ```sh
    nix develop
    ```

## Usage

The application can be run using the `just` command runner, which simplifies executing the Deno script with the correct permissions.

```sh
just dev <city> [options]
```

Alternatively, you can use the Deno task runner:
```sh
deno task dev <city> [options]
```

### Options

| Flag                 | Alias | Description                               | Default  |
| -------------------- | ----- | ----------------------------------------- | -------- |
| `<city>`             |       | Positional argument for the city name.    |          |
| `--city=<name>`      | `-c`  | Specify the city name as an option.       |          |
| `--units=<type>`     |       | `metric` or `imperial`                    | `metric` |
| `--verbose`          | `-v`  | Enable verbose output for debugging.      | `false`  |
| `--help`             | `-h`  | Show the help message.                    |          |

### Examples

**Get the weather for London (default metric units):**

```sh
just dev London
```

**Output:**
```

🌍  London, United Kingdom
🌡️  Temperature: 15.3°C
💨  Wind: 12.5 km/h

```

**Get the weather for Berlin in imperial units:**

```sh
just dev Berlin --units=imperial
```

**Output:**
```

🌍  Berlin, Germany
🌡️  Temperature: 61.1°F
💨  Wind: 8.2 mph

```

**Get weather with verbose logging:**

```sh
just dev "New York" --verbose
```

**Output:**
```
ℹ️  Geocoding city: New York
ℹ️  Fetching weather for New York (40.71427, -74.00597)

🌍  New York, United States
🌡️  Temperature: 20.1°C
💨  Wind: 9.5 km/h