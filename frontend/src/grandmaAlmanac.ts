/** Período del almanaque de papel: en diciembre ya cuelga el enero siguiente. */
export function grandmaAlmanacPeriod(now = new Date()): { year: number; month: number } {
  if (now.getMonth() === 11) {
    return { year: now.getFullYear() + 1, month: 0 };
  }
  return { year: now.getFullYear(), month: now.getMonth() };
}

export const GRANDMA_THEME_ID = "grandma";

export const MONTH_NAMES = [
  "ENERO",
  "FEBRERO",
  "MARZO",
  "ABRIL",
  "MAYO",
  "JUNIO",
  "JULIO",
  "AGOSTO",
  "SEPTIEMBRE",
  "OCTUBRE",
  "NOVIEMBRE",
  "DICIEMBRE",
];

export const WEEKDAY_NAMES = [
  "Domingo",
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
];

/** Fase lunar aproximada 0..1 (0 = nueva). */
export function moonPhase(date: Date): number {
  const synodic = 29.530588853;
  const knownNew = Date.UTC(2000, 0, 6, 18, 14);
  const days = (date.getTime() - knownNew) / 86400000;
  return ((days % synodic) + synodic) % synodic / synodic;
}

export function moonKind(phase: number): "new" | "waxing" | "full" | "waning" {
  if (phase < 0.06 || phase > 0.94) return "new";
  if (phase < 0.44) return "waxing";
  if (phase < 0.56) return "full";
  return "waning";
}

export function holidayNote(year: number, month: number, day: number): string | null {
  if (month === 0 && day === 1) return "Año nuevo";
  if (month === 4 && day === 1) return "Día del trabajador";
  if (month === 4 && day === 25) return "Revolución de Mayo";
  if (month === 5 && day === 20) return "Día de la bandera";
  if (month === 6 && day === 9) return "Independencia";
  if (month === 11 && day === 8) return "Inmaculada Concepción";
  if (month === 11 && day === 25) return "Navidad";
  void year;
  return null;
}
