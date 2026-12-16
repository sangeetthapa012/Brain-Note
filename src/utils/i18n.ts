import { LanguageCode } from '../types/game';

interface Translations {
  homeHeadline: string;
  levelBtn: string;
  dailyAvailable: string;
  dailyCompleted: string;
  progressTitle: string;
  levelsHeading: string;
  dailyHeading: string;
  hint: string;
  daily: string;
  video: string;
  skip: string;
  submit: string;
  continueBtn: string;
  nextLevel: string;
  share: string;
  settings: string;
  options: string;
  soundFx: string;
  music: string;
  vibration: string;
  language: string;
  resetProgress: string;
  rateTitle: string;
  rateQuestion: string;
  rateThanks: string;
  back: string;
  levelLabel: string;
  completedBanner: string;
}

const DICT: Record<LanguageCode, Translations> = {
  en: {
    homeHeadline: 'ARE YOU READY TO TEST YOUR BRAIN?',
    levelBtn: 'LEVEL',
    dailyAvailable: 'Daily Level Available!',
    dailyCompleted: 'Daily Level Completed',
    progressTitle: 'My Brain Progress',
    levelsHeading: 'LEVELS',
    dailyHeading: 'DAILY CHALLENGES',
    hint: 'Hint',
    daily: 'Daily',
    video: 'Video',
    skip: 'Skip',
    submit: 'SUBMIT',
    continueBtn: 'CONTINUE',
    nextLevel: 'NEXT LEVEL',
    share: 'SHARE',
    settings: 'SETTINGS',
    options: 'GAME OPTIONS',
    soundFx: 'Sound Effects',
    music: 'Background Music',
    vibration: 'Vibration',
    language: 'Language',
    resetProgress: 'Reset Game Progress',
    rateTitle: 'RATE',
    rateQuestion: 'How much did you like our game?',
    rateThanks: 'Thank you for playing BrainNote!',
    back: 'Back',
    levelLabel: 'LEVEL',
    completedBanner: 'GENIUS!',
  },
  es: {
    homeHeadline: '¿ESTÁS LISTO PARA PROBAR TU MENTE?',
    levelBtn: 'NIVEL',
    dailyAvailable: '¡Nivel Diario Disponible!',
    dailyCompleted: 'Desafío Diario Completo',
    progressTitle: 'Mi Progreso Mental',
    levelsHeading: 'NIVELES',
    dailyHeading: 'DESAFÍOS DIARIOS',
    hint: 'Pista',
    daily: 'Diario',
    video: 'Video',
    skip: 'Saltar',
    submit: 'ENVIAR',
    continueBtn: 'CONTINUAR',
    nextLevel: 'SIGUIENTE',
    share: 'COMPARTIR',
    settings: 'AJUSTES',
    options: 'OPCIONES',
    soundFx: 'Efectos de Sonido',
    music: 'Música de Fondo',
    vibration: 'Vibración',
    language: 'Idioma',
    resetProgress: 'Reiniciar Progreso',
    rateTitle: 'CALIFICAR',
    rateQuestion: '¿Cuánto te gustó nuestro juego?',
    rateThanks: '¡Gracias por jugar BrainNote!',
    back: 'Atrás',
    levelLabel: 'NIVEL',
    completedBanner: '¡GENIO!',
  },
  fr: {
    homeHeadline: 'PRÊT À TESTER VOTRE CERVEAU ?',
    levelBtn: 'NIVEAU',
    dailyAvailable: 'Défi du Jour Disponible !',
    dailyCompleted: 'Défi du Jour Terminé',
    progressTitle: 'Ma Progression',
    levelsHeading: 'NIVEAUX',
    dailyHeading: 'DÉFIS QUOTIDIENS',
    hint: 'Indice',
    daily: 'Défi',
    video: 'Vidéo',
    skip: 'Passer',
    submit: 'VALIDER',
    continueBtn: 'CONTINUER',
    nextLevel: 'SUIVANT',
    share: 'PARTAGER',
    settings: 'PARAMÈTRES',
    options: 'OPTIONS',
    soundFx: 'Effets Sonores',
    music: 'Musique de Fond',
    vibration: 'Vibration',
    language: 'Langue',
    resetProgress: 'Réinitialiser',
    rateTitle: 'NOTER',
    rateQuestion: 'Avez-vous aimé notre jeu ?',
    rateThanks: 'Merci de jouer à BrainNote !',
    back: 'Retour',
    levelLabel: 'NIVEAU',
    completedBanner: 'GÉNIE !',
  },
  de: {
    homeHeadline: 'BEREIT, DEIN GEHIRN ZU TESTEN?',
    levelBtn: 'LEVEL',
    dailyAvailable: 'Tages-Level Verfügbar!',
    dailyCompleted: 'Tages-Level Gelöst',
    progressTitle: 'Mein Fortschritt',
    levelsHeading: 'LEVEL',
    dailyHeading: 'TAGESRÄTSEL',
    hint: 'Tipp',
    daily: 'Täglich',
    video: 'Video',
    skip: 'Überspr.',
    submit: 'PRÜFEN',
    continueBtn: 'WEITER',
    nextLevel: 'NÄCHSTES',
    share: 'TEILEN',
    settings: 'EINSTELLUNGEN',
    options: 'OPTIONEN',
    soundFx: 'Soundeffekte',
    music: 'Hintergrundmusik',
    vibration: 'Vibration',
    language: 'Sprache',
    resetProgress: 'Fortschritt Zurücksetzen',
    rateTitle: 'BEWERTEN',
    rateQuestion: 'Wie gefällt dir unser Spiel?',
    rateThanks: 'Danke fürs Spielen!',
    back: 'Zurück',
    levelLabel: 'LEVEL',
    completedBanner: 'GENIAL!',
  },
};

export function t(lang: LanguageCode): Translations {
  return DICT[lang] ?? DICT.en;
}
