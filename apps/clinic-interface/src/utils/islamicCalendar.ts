// Islamic calendar utilities for Niger healthcare scheduling

interface IslamicDate {
  day: number;
  month: number;
  year: number;
}

interface PrayerTimes {
  fajr: string;
  sunrise: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
}

// Niger location coordinates for prayer time calculations
const NIGER_LOCATIONS = {
  niamey: { latitude: 13.5116, longitude: 2.1254 },
  maradi: { latitude: 13.5008, longitude: 7.1014 },
  zinder: { latitude: 13.8078, longitude: 8.9883 }
};

// Convert Gregorian date to Islamic (Hijri) date
// Using Kuwaiti algorithm for approximation
export const getIslamicDate = (gregorianDate: Date): IslamicDate => {
  // This is a simplified conversion - in production, use a proper Islamic calendar library
  const julianDay = Math.floor((gregorianDate.getTime() / 86400000) + 2440587.5);
  
  // Approximate conversion (Kuwaiti algorithm)
  const islamicEpoch = 1948439.5; // Islamic epoch in Julian days
  const daysSinceEpoch = julianDay - islamicEpoch + 0.5;
  const islamicYear = Math.floor((30 * daysSinceEpoch + 10646) / 10631);
  const islamicMonth = Math.min(12, Math.ceil((daysSinceEpoch - (354 * islamicYear + Math.floor((3 + 11 * islamicYear) / 30))) / 29.5) + 1);
  const islamicDay = Math.floor(daysSinceEpoch - (354 * islamicYear + Math.floor((3 + 11 * islamicYear) / 30) + Math.floor((islamicMonth - 1) * 29.5))) + 1;

  return {
    day: Math.max(1, islamicDay),
    month: Math.max(1, islamicMonth),
    year: islamicYear + 1
  };
};

// Check if a date is an Islamic holiday
export const isIslamicHoliday = (date: Date): boolean => {
  const islamicDate = getIslamicDate(date);
  
  // Major Islamic holidays (approximate dates)
  const holidays = [
    // Eid al-Fitr (1st of Shawwal)
    { month: 10, day: 1 },
    { month: 10, day: 2 },
    { month: 10, day: 3 },
    
    // Eid al-Adha (10th of Dhu al-Hijjah)
    { month: 12, day: 10 },
    { month: 12, day: 11 },
    { month: 12, day: 12 },
    
    // Islamic New Year (1st of Muharram)
    { month: 1, day: 1 },
    
    // Ashura (10th of Muharram)
    { month: 1, day: 10 },
    
    // Mawlid an-Nabi (12th of Rabi' al-awwal)
    { month: 3, day: 12 },
    
    // Isra and Mi'raj (27th of Rajab)
    { month: 7, day: 27 }
  ];
  
  return holidays.some(holiday => 
    holiday.month === islamicDate.month && holiday.day === islamicDate.day
  );
};

// Check if currently in Ramadan
export const isRamadanPeriod = (date: Date): boolean => {
  const islamicDate = getIslamicDate(date);
  return islamicDate.month === 9; // Ramadan is the 9th month
};

// Calculate prayer times for a specific date and location
export const calculatePrayerTimes = (date: Date, location: keyof typeof NIGER_LOCATIONS = 'niamey'): PrayerTimes => {
  const coords = NIGER_LOCATIONS[location];
  const { latitude, longitude } = coords;
  
  // Simplified prayer time calculation
  // In production, use a proper library like adhan-js or prayer-times
  
  const dayOfYear = Math.floor((date.getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000);
  const solarDeclination = 23.45 * Math.sin((360 / 365) * (dayOfYear - 81) * Math.PI / 180);
  const equationOfTime = 4 * (longitude - 15 * Math.floor(longitude / 15));
  
  // Calculate sunrise and sunset
  const hourAngle = Math.acos(-Math.tan(latitude * Math.PI / 180) * Math.tan(solarDeclination * Math.PI / 180)) * 180 / Math.PI;
  const sunriseTime = 12 - hourAngle / 15 - equationOfTime / 60;
  const sunsetTime = 12 + hourAngle / 15 - equationOfTime / 60;
  
  // Calculate prayer times based on sunrise/sunset
  const fajrTime = sunriseTime - 1.5; // 18 degrees below horizon
  const dhuhrTime = 12 - equationOfTime / 60 + 0.25; // Solar noon + 15 minutes
  const asrTime = dhuhrTime + 3.5; // Hanafi method
  const maghribTime = sunsetTime;
  const ishaTime = sunsetTime + 1.5; // 18 degrees below horizon
  
  // Format times to HH:MM
  const formatTime = (time: number): string => {
    const hours = Math.floor(time);
    const minutes = Math.floor((time - hours) * 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };
  
  return {
    fajr: formatTime(fajrTime),
    sunrise: formatTime(sunriseTime),
    dhuhr: formatTime(dhuhrTime),
    asr: formatTime(asrTime),
    maghrib: formatTime(maghribTime),
    isha: formatTime(ishaTime)
  };
};

// Get Islamic month names in Arabic and transliteration
export const getIslamicMonthName = (monthNumber: number, language: 'arabic' | 'transliteration' = 'transliteration'): string => {
  const months = {
    arabic: [
      'محرم', 'صفر', 'ربيع الأول', 'ربيع الثاني',
      'جمادى الأولى', 'جمادى الثانية', 'رجب', 'شعبان',
      'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'
    ],
    transliteration: [
      'Muharram', 'Safar', 'Rabi\' al-awwal', 'Rabi\' al-thani',
      'Jumada al-awwal', 'Jumada al-thani', 'Rajab', 'Sha\'ban',
      'Ramadan', 'Shawwal', 'Dhu al-Qi\'dah', 'Dhu al-Hijjah'
    ]
  };
  
  return months[language][monthNumber - 1] || '';
};

// Calculate time until next prayer
export const getTimeUntilNextPrayer = (currentTime: Date, prayerTimes: PrayerTimes): { prayer: string; minutes: number } => {
  const now = currentTime.getHours() * 60 + currentTime.getMinutes();
  
  const prayers = [
    { name: 'Fajr', time: prayerTimes.fajr },
    { name: 'Dhuhr', time: prayerTimes.dhuhr },
    { name: 'Asr', time: prayerTimes.asr },
    { name: 'Maghrib', time: prayerTimes.maghrib },
    { name: 'Isha', time: prayerTimes.isha }
  ];
  
  // Convert prayer times to minutes
  const prayerMinutes = prayers.map(prayer => {
    const [hours, minutes] = prayer.time.split(':').map(Number);
    return {
      name: prayer.name,
      minutes: hours * 60 + minutes
    };
  });
  
  // Find next prayer
  let nextPrayer = prayerMinutes.find(prayer => prayer.minutes > now);
  
  if (!nextPrayer) {
    // Next prayer is tomorrow's Fajr
    nextPrayer = prayerMinutes[0];
    const minutesUntilMidnight = (24 * 60) - now;
    const minutesFromMidnightToFajr = nextPrayer.minutes;
    return {
      prayer: nextPrayer.name,
      minutes: minutesUntilMidnight + minutesFromMidnightToFajr
    };
  }
  
  return {
    prayer: nextPrayer.name,
    minutes: nextPrayer.minutes - now
  };
};

// Check if time is within prayer time (with buffer)
export const isNearPrayerTime = (time: Date, prayerTimes: PrayerTimes, bufferMinutes: number = 15): boolean => {
  const timeMinutes = time.getHours() * 60 + time.getMinutes();
  
  const prayers = [
    prayerTimes.fajr,
    prayerTimes.dhuhr,
    prayerTimes.asr,
    prayerTimes.maghrib,
    prayerTimes.isha
  ];
  
  return prayers.some(prayerTime => {
    const [hours, minutes] = prayerTime.split(':').map(Number);
    const prayerMinutes = hours * 60 + minutes;
    return Math.abs(timeMinutes - prayerMinutes) <= bufferMinutes;
  });
};

// Get special considerations for Ramadan scheduling
export const getRamadanConsiderations = (date: Date): string[] => {
  if (!isRamadanPeriod(date)) {
    return [];
  }
  
  const considerations = [
    'Adjusted clinic hours (8:00-12:00, 16:00-20:00)',
    'No appointments during Iftar time (18:00-19:00)',
    'Priority for urgent cases during fasting hours',
    'Increased availability after Iftar',
    'Special consideration for elderly and pregnant patients'
  ];
  
  return considerations;
};

// Calculate Qibla direction for Niger (towards Mecca)
export const getQiblaDirection = (location: keyof typeof NIGER_LOCATIONS = 'niamey'): number => {
  const coords = NIGER_LOCATIONS[location];
  const mecca = { latitude: 21.4225, longitude: 39.8262 };
  
  const lat1 = coords.latitude * Math.PI / 180;
  const lat2 = mecca.latitude * Math.PI / 180;
  const deltaLng = (mecca.longitude - coords.longitude) * Math.PI / 180;
  
  const bearing = Math.atan2(
    Math.sin(deltaLng),
    Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(deltaLng)
  );
  
  return (bearing * 180 / Math.PI + 360) % 360;
};