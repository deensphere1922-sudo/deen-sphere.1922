const dsin = d => Math.sin(d * Math.PI / 180), dcos = d => Math.cos(d * Math.PI / 180), dtan = d => Math.tan(d * Math.PI / 180);
          const darcsin = x => Math.asin(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
          const darccos = x => Math.acos(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
          const darctan = x => Math.atan(x) * 180 / Math.PI;
          const darctan2 = (y, x) => Math.atan2(y, x) * 180 / Math.PI;
          const fixAngle = a => { a = a % 360; return a < 0 ? a + 360 : a; };

const CALC_METHODS = {
    JAFARI: { label: 'Shia Ithna-Ashari (Qum, Iran)', apiId: 0 },
    KARACHI: { label: 'University of Islamic Sciences, Karachi (Pakistan)', apiId: 1, fajr: 18, ishaAngle: 18 },
    ISNA: { label: 'Islamic Society of North America (North America)', apiId: 2, fajr: 15, ishaAngle: 15 },
    MWL: { label: 'Muslim World League (Worldwide)', apiId: 3, fajr: 18, ishaAngle: 17 },
    UMMALQURA: { label: 'Umm Al-Qura University, Makkah (Saudi Arabia)', apiId: 4, fajr: 18.5, ishaMinutes: 90 },
    EGYPT: { label: 'Egyptian General Authority of Survey (Egypt)', apiId: 5, fajr: 19.5, ishaAngle: 17.5 },
    TEHRAN: { label: 'University of Tehran (Iran)', apiId: 7 },
    GULF: { label: 'Gulf Region (Gulf Countries)', apiId: 8 },
    KUWAIT: { label: 'Kuwait (Kuwait)', apiId: 9 },
    QATAR: { label: 'Qatar (Qatar)', apiId: 10 },
    SINGAPORE: { label: 'MUIS (Singapore)', apiId: 11 },
    FRANCE: { label: 'UOIF (France)', apiId: 12 },
    TURKEY: { label: 'Diyanet (Turkey)', apiId: 13 },
    RUSSIA: { label: 'Spiritual Administration of Muslims (Russia)', apiId: 14 },
    MOONSIGHTING: { label: 'Moonsighting Committee (Worldwide)', apiId: 15 },
    DUBAI: { label: 'Dubai (United Arab Emirates)', apiId: 16 },
    MALAYSIA: { label: 'JAKIM (Malaysia)', apiId: 17 },
    TUNISIA: { label: 'Tunisia (Tunisia)', apiId: 18 },
    ALGERIA: { label: 'Algeria (Algeria)', apiId: 19 },
    INDONESIA: { label: 'KEMENAG (Indonesia)', apiId: 20 },
    MOROCCO: { label: 'Morocco (Morocco)', apiId: 21 },
    PORTUGAL: { label: 'Comunidade Islamica de Lisboa (Portugal)', apiId: 22 },
    JORDAN: { label: 'Ministry of Awqaf (Jordan)', apiId: 23 },
  };

function julianDay(y, m, d) {
            if (m <= 2) { y -= 1; m += 12; }
            const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
            return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
          }
          function sunPosition(jd) {
            const D = jd - 2451545.0;
            const g = fixAngle(357.529 + 0.98560028 * D);
            const q = fixAngle(280.459 + 0.98564736 * D);
            const L = fixAngle(q + 1.915 * dsin(g) + 0.020 * dsin(2 * g));
            const e = 23.439 - 0.00000036 * D;
            let RA = darctan2(dcos(e) * dsin(L), dcos(L)) / 15; RA = (RA % 24 + 24) % 24;
            const qh = (q / 15 % 24 + 24) % 24;
            let eqt = qh - RA; if (eqt > 12) eqt -= 24; if (eqt < -12) eqt += 24;
            const decl = darcsin(dsin(e) * dsin(L));
            return { decl, eqt };
          }
          function hourAngle(angleDeg, lat, decl) {
            const num = -dsin(angleDeg) - dsin(lat) * dsin(decl);
            const den = dcos(lat) * dcos(decl);
            return darccos(num / den) / 15;
          }
          export function computePrayerTimesFor(date, lat, lng, tz, methodKey, asrMethod) {
    const selectedMethod = CALC_METHODS[methodKey] || {};
    const fallbackMethod = CALC_METHODS.MWL;

    // Use selected calculation parameters when available.
    // Missing parameters temporarily fall back to MWL.
    const method = {
      ...fallbackMethod,
      ...selectedMethod
    };

    const safeNumber = (value, fallback) =>
      Number.isFinite(Number(value)) ? Number(value) : fallback;

    const latitude = Number(lat);
    const longitude = Number(lng);
    const timezone = Number(tz);

    if (
      !(date instanceof Date) ||
      Number.isNaN(date.getTime()) ||
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(timezone)
    ) {
      throw new Error("Invalid date or prayer location.");
    }

    const fajrAngle = safeNumber(method.fajr, fallbackMethod.fajr);
    const ishaAngle = safeNumber(method.ishaAngle, fallbackMethod.ishaAngle);
    const ishaMinutes = Number(method.ishaMinutes);

    const jd = julianDay(
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate()
    );

    const { decl, eqt } = sunPosition(jd + 0.5 - longitude / 360);
    const dhuhrHours = 12 - eqt - longitude / 15 + timezone;

    const fajrHours =
      dhuhrHours - hourAngle(fajrAngle, latitude, decl);

    const sunriseHours =
      dhuhrHours - hourAngle(0.833, latitude, decl);

    const sunsetHours =
      dhuhrHours + hourAngle(0.833, latitude, decl);

    const t = asrMethod === "hanafi" ? 2 : 1;
    const asrAlt = darctan(
      1 / (t + dtan(Math.abs(latitude - decl)))
    );

    const asrHours =
      dhuhrHours + hourAngle(-asrAlt, latitude, decl);

    const maghribHours = sunsetHours;

    const ishaHours =
      Number.isFinite(ishaMinutes) && ishaMinutes > 0
        ? maghribHours + ishaMinutes / 60
        : dhuhrHours + hourAngle(ishaAngle, latitude, decl);

    const formatTime = (baseDate, hoursLocal) => {
      if (!Number.isFinite(hoursLocal)) {
        throw new Error("Invalid calculated prayer time.");
      }

      // Prayer calculations return a wall-clock time in the selected
      // location's timezone. Convert that local date/time to one absolute
      // timestamp instead of adding it to midnight in the device timezone.
      const year = baseDate.getFullYear();
      const month = baseDate.getMonth();
      const day = baseDate.getDate();
      const utcMs = Date.UTC(year, month, day) +
        (hoursLocal - timezone) * 3600000;
      const timeObj = new Date(utcMs);

      if (Number.isNaN(timeObj.getTime())) {
        throw new Error("Invalid prayer time date.");
      }

      if (timeObj.getSeconds() >= 30) {
        timeObj.setMinutes(timeObj.getMinutes() + 1);
      }

      timeObj.setSeconds(0, 0);
      return timeObj;
    };

    return {
      fajr: formatTime(date, fajrHours),
      sunrise: formatTime(date, sunriseHours),
      dhuhr: formatTime(date, dhuhrHours),
      asr: formatTime(date, asrHours),
      maghrib: formatTime(date, maghribHours),
      isha: formatTime(date, ishaHours)
    };
  }
