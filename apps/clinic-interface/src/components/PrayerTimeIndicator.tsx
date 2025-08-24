import React from 'react';

interface PrayerTimes {
  fajr: string;    // Dawn prayer
  dhuhr: string;   // Noon prayer
  asr: string;     // Afternoon prayer
  maghrib: string; // Sunset prayer
  isha: string;    // Night prayer
}

interface PrayerTimeIndicatorProps {
  date: Date;
  prayerTimes: PrayerTimes;
  currentLanguage: 'hausa' | 'french';
  currentTime: Date;
}

const prayerNames = {
  hausa: {
    fajr: 'Alfajir',
    dhuhr: 'Zuhr',
    asr: 'Asar',
    maghrib: 'Magrib',
    isha: 'Isha\'i',
    current: 'Yanzu',
    next: 'Na gaba',
    timeUntil: 'Lokaci da ya rage'
  },
  french: {
    fajr: 'Fajr',
    dhuhr: 'Dhuhr',
    asr: 'Asr',
    maghrib: 'Maghrib',
    isha: 'Isha',
    current: 'Actuel',
    next: 'Suivant',
    timeUntil: 'Temps restant'
  }
};

const PrayerTimeIndicator: React.FC<PrayerTimeIndicatorProps> = ({
  date,
  prayerTimes,
  currentLanguage,
  currentTime
}) => {
  const t = prayerNames[currentLanguage];
  
  // Convert prayer times to Date objects for today
  const getPrayerDateTime = (timeString: string): Date => {
    const [hours, minutes] = timeString.split(':').map(Number);
    const prayerDate = new Date(date);
    prayerDate.setHours(hours, minutes, 0, 0);
    return prayerDate;
  };

  const prayers = [
    { name: 'fajr', time: prayerTimes.fajr, label: t.fajr },
    { name: 'dhuhr', time: prayerTimes.dhuhr, label: t.dhuhr },
    { name: 'asr', time: prayerTimes.asr, label: t.asr },
    { name: 'maghrib', time: prayerTimes.maghrib, label: t.maghrib },
    { name: 'isha', time: prayerTimes.isha, label: t.isha }
  ];

  // Find current and next prayer
  const getCurrentAndNextPrayer = () => {
    const now = currentTime;
    const todaysPrayers = prayers.map(prayer => ({
      ...prayer,
      datetime: getPrayerDateTime(prayer.time)
    }));

    // Find current prayer period and next prayer
    let currentPrayer = null;
    let nextPrayer = null;

    for (let i = 0; i < todaysPrayers.length; i++) {
      const prayer = todaysPrayers[i];
      const nextPrayerIndex = (i + 1) % todaysPrayers.length;
      const nextPrayerTime = todaysPrayers[nextPrayerIndex];
      
      // Handle crossing midnight for Isha to Fajr
      if (nextPrayerIndex === 0) {
        nextPrayerTime.datetime.setDate(nextPrayerTime.datetime.getDate() + 1);
      }

      if (now >= prayer.datetime && now < nextPrayerTime.datetime) {
        currentPrayer = prayer;
        nextPrayer = nextPrayerTime;
        break;
      }
    }

    // If no current prayer found, we're between Isha and Fajr
    if (!currentPrayer) {
      currentPrayer = todaysPrayers[4]; // Isha
      nextPrayer = {...todaysPrayers[0]}; // Fajr tomorrow
      nextPrayer.datetime.setDate(nextPrayer.datetime.getDate() + 1);
    }

    return { currentPrayer, nextPrayer };
  };

  const { currentPrayer, nextPrayer } = getCurrentAndNextPrayer();

  // Calculate time until next prayer
  const getTimeUntilNextPrayer = (): string => {
    if (!nextPrayer) return '';
    
    const now = currentTime;
    const diff = nextPrayer.datetime.getTime() - now.getTime();
    
    if (diff <= 0) return '';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}min`;
    }
    return `${minutes}min`;
  };

  // Check if we're within 15 minutes of a prayer time
  const isNearPrayerTime = (): boolean => {
    const now = currentTime;
    return prayers.some(prayer => {
      const prayerTime = getPrayerDateTime(prayer.time);
      const diff = Math.abs(prayerTime.getTime() - now.getTime());
      return diff <= 15 * 60 * 1000; // 15 minutes in milliseconds
    });
  };

  const formatTime24h = (timeString: string): string => {
    return timeString;
  };

  const isToday = date.toDateString() === new Date().toDateString();

  return (
    <div className="prayer-time-indicator bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-4 border border-green-200">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <span className="mr-2">🕌</span>
          {currentLanguage === 'hausa' ? 'Lokutan Addu\'a' : 'Heures de Prière'}
        </h3>
        
        {/* Current Prayer Status */}
        {isToday && currentPrayer && (
          <div className="flex items-center space-x-2 text-sm">
            <div className={`px-3 py-1 rounded-full ${
              isNearPrayerTime() 
                ? 'bg-yellow-100 text-yellow-800 animate-pulse' 
                : 'bg-green-100 text-green-800'
            }`}>
              {isNearPrayerTime() ? '⚠️' : '✅'} {currentPrayer.label}
            </div>
          </div>
        )}
      </div>

      {/* Prayer Times Grid */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {prayers.map((prayer, index) => {
          const isCurrentPrayer = currentPrayer?.name === prayer.name && isToday;
          const prayerDateTime = getPrayerDateTime(prayer.time);
          const isNear = isToday && Math.abs(prayerDateTime.getTime() - currentTime.getTime()) <= 15 * 60 * 1000;
          
          return (
            <div
              key={prayer.name}
              className={`text-center p-3 rounded-lg transition-all ${
                isCurrentPrayer
                  ? 'bg-green-600 text-white shadow-lg transform scale-105'
                  : isNear
                  ? 'bg-yellow-100 text-yellow-800 ring-2 ring-yellow-400'
                  : 'bg-white text-gray-700 border border-gray-200'
              }`}
            >
              <div className="text-xs font-medium mb-1 opacity-80">
                {prayer.label}
              </div>
              <div className={`font-mono text-sm font-bold ${
                isCurrentPrayer ? 'text-white' : 'text-gray-900'
              }`}>
                {formatTime24h(prayer.time)}
              </div>
            </div>
          );
        })}
      </div>

      {/* Next Prayer Countdown (only show for today) */}
      {isToday && nextPrayer && (
        <div className="bg-white rounded-lg p-3 border border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <div className="text-gray-600">
              {t.next}: <span className="font-semibold text-gray-900">{nextPrayer.label}</span>
            </div>
            <div className="font-mono text-blue-600 font-bold">
              {getTimeUntilNextPrayer()}
            </div>
          </div>
          
          {/* Prayer Time Scheduling Note */}
          {isNearPrayerTime() && (
            <div className="mt-2 text-xs text-amber-700 bg-amber-50 p-2 rounded border border-amber-200">
              {currentLanguage === 'hausa' 
                ? '⚠️ Kusa da lokacin addu\'a - kada ku tsara aloku a yanzu'
                : '⚠️ Proche de l\'heure de prière - évitez de programmer des rendez-vous maintenant'
              }
            </div>
          )}
        </div>
      )}

      {/* Cultural Note */}
      <div className="mt-3 text-xs text-gray-500 text-center">
        {currentLanguage === 'hausa' 
          ? 'Lokutan addu\'a sun dogara da Niamey, Niger'
          : 'Heures calculées pour Niamey, Niger'
        }
      </div>
    </div>
  );
};

export default PrayerTimeIndicator;