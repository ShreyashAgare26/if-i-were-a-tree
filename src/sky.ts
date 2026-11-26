// Bright stars: name, right ascension (hours), declination (degrees), magnitude. J2000, precession ignored.
const STARS: [string, number, number, number][] = [
  ["Sirius", 6.752, -16.716, -1.46], ["Canopus", 6.399, -52.696, -0.74], ["Arcturus", 14.261, 19.182, -0.05],
  ["Vega", 18.616, 38.784, 0.03], ["Capella", 5.278, 45.998, 0.08], ["Rigel", 5.242, -8.202, 0.13],
  ["Procyon", 7.655, 5.225, 0.34], ["Achernar", 1.629, -57.237, 0.46], ["Betelgeuse", 5.919, 7.407, 0.5],
  ["Hadar", 14.064, -60.373, 0.61], ["Altair", 19.846, 8.868, 0.77], ["Acrux", 12.443, -63.099, 0.77],
  ["Aldebaran", 4.599, 16.509, 0.85], ["Antares", 16.49, -26.432, 1.06], ["Spica", 13.42, -11.161, 0.97],
  ["Pollux", 7.755, 28.026, 1.14], ["Fomalhaut", 22.961, -29.622, 1.16], ["Deneb", 20.69, 45.28, 1.25],
  ["Mimosa", 12.795, -59.689, 1.25], ["Regulus", 10.14, 11.967, 1.35], ["Adhara", 6.977, -28.972, 1.5],
  ["Castor", 7.577, 31.888, 1.58], ["Gacrux", 12.519, -57.113, 1.63], ["Shaula", 17.56, -37.104, 1.62],
  ["Bellatrix", 5.419, 6.35, 1.64], ["Elnath", 5.438, 28.608, 1.65], ["Alnilam", 5.604, -1.202, 1.69],
  ["Alnitak", 5.679, -1.943, 1.74], ["Mintaka", 5.533, -0.299, 2.23], ["Saiph", 5.796, -9.67, 2.06],
  ["Alioth", 12.9, 55.96, 1.77], ["Dubhe", 11.062, 61.751, 1.79], ["Merak", 11.031, 56.382, 2.37],
  ["Phecda", 11.897, 53.695, 2.44], ["Megrez", 12.257, 57.033, 3.31], ["Mizar", 13.399, 54.925, 2.23],
  ["Alkaid", 13.792, 49.313, 1.86], ["Polaris", 2.53, 89.264, 1.98], ["Mirfak", 3.405, 49.861, 1.79],
  ["Alpheratz", 0.14, 29.091, 2.06], ["Hamal", 2.12, 23.462, 2], ["Algol", 3.136, 40.956, 2.1],
  ["Schedar", 0.675, 56.537, 2.24], ["Caph", 0.153, 59.15, 2.28], ["Navi", 0.945, 60.717, 2.47],
  ["Ruchbah", 1.43, 60.235, 2.68], ["Segin", 1.907, 63.67, 3.37], ["Dschubba", 16.006, -22.622, 2.29],
  ["Sargas", 17.622, -42.998, 1.86], ["Graffias", 16.091, -19.805, 2.56], ["Lesath", 17.513, -37.296, 2.7],
  ["Larawag", 16.836, -34.293, 2.29], ["Paikauhale", 16.598, -28.216, 2.8], ["Xamidimura", 16.864, -38.047, 3],
  ["Girtab", 17.708, -39.03, 2.4], ["Fang", 15.981, -26.114, 2.9], ["Imai", 12.252, -58.749, 2.79],
  ["Denebola", 11.818, 14.572, 2.14], ["Algieba", 10.333, 19.842, 2.28], ["Zosma", 11.235, 20.524, 2.56],
  ["Alhena", 6.629, 16.399, 1.93],
];

// Constellation stick figures: Orion, Big Dipper, Cassiopeia, Scorpius, Southern Cross, Leo, Gemini, Summer Triangle.
export const LINES: [string, string][] = [
  ["Betelgeuse", "Bellatrix"], ["Betelgeuse", "Alnitak"], ["Bellatrix", "Mintaka"], ["Alnitak", "Alnilam"],
  ["Alnilam", "Mintaka"], ["Alnitak", "Saiph"], ["Mintaka", "Rigel"],
  ["Dubhe", "Merak"], ["Merak", "Phecda"], ["Phecda", "Megrez"], ["Megrez", "Dubhe"], ["Megrez", "Alioth"],
  ["Alioth", "Mizar"], ["Mizar", "Alkaid"],
  ["Caph", "Schedar"], ["Schedar", "Navi"], ["Navi", "Ruchbah"], ["Ruchbah", "Segin"],
  ["Graffias", "Dschubba"], ["Dschubba", "Fang"], ["Dschubba", "Antares"], ["Antares", "Paikauhale"],
  ["Paikauhale", "Larawag"], ["Larawag", "Xamidimura"], ["Xamidimura", "Girtab"], ["Girtab", "Sargas"],
  ["Sargas", "Shaula"], ["Shaula", "Lesath"],
  ["Acrux", "Gacrux"], ["Mimosa", "Imai"],
  ["Regulus", "Algieba"], ["Algieba", "Zosma"], ["Zosma", "Denebola"], ["Regulus", "Denebola"],
  ["Castor", "Pollux"], ["Pollux", "Alhena"],
  ["Vega", "Deneb"], ["Deneb", "Altair"], ["Altair", "Vega"],
];

const RAD = Math.PI / 180;

/** Altitude and azimuth (degrees, azimuth from north towards east) of each bright star. */
export function skyAt(date: Date, lat: number, lon: number) {
  const days = date.getTime() / 864e5 - 10957.5; // since J2000.0
  const lst = (((280.46061837 + 360.98564736629 * days + lon) % 360) + 360) % 360;
  const phi = lat * RAD;
  return STARS.map(([name, ra, dec, mag]) => {
    const h = (lst - ra * 15) * RAD;
    const d = dec * RAD;
    const alt = Math.asin(Math.sin(d) * Math.sin(phi) + Math.cos(d) * Math.cos(phi) * Math.cos(h));
    const az = Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(phi) - Math.cos(d) * Math.sin(phi) * Math.cos(h));
    return { name, mag, alt: alt / RAD, az: ((az / RAD) + 360) % 360 };
  });
}

/** Position in the lunar month, 0 = new moon, 0.5 = full. */
export const moonPhase = (date: Date) => ((((date.getTime() / 864e5 + 2440587.5 - 2451550.1) / 29.530588853) % 1) + 1) % 1;
export const moonLit = (phase: number) => (1 - Math.cos(phase * 2 * Math.PI)) / 2;

/** Rough viewing spot from the browser's time zone. ponytail: no geocoding; ask for a birthplace if accuracy matters. */
export function guessPlace(date: Date) {
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
  const lat = /Australia|Auckland|Sao_Paulo|Buenos_Aires|Santiago|Johannesburg|Lima/.test(tz) ? -30
    : /Kolkata|Calcutta/.test(tz) ? 22
    : tz.startsWith("Europe") ? 48
    : tz.startsWith("America") ? 38
    : 25;
  return { lat, lon: -date.getTimezoneOffset() / 4 };
}
