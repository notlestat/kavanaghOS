/**
 * Notes written for the films in kavanagh HD > Films, keyed by Letterboxd slug.
 * They sit beside the Letterboxd data, and stand in for it when a film isn't logged.
 */
export interface FilmNote {
  title: string;
  year: number;
  director: string;
  note: string;
}

export const notes: Record<string, FilmNote> = {
  "la-haine": {
    title: "La Haine",
    year: 1995,
    director: "Mathieu Kassovitz",
    note: "Black and white. One day and night, cut into time stamps.",
  },
  leon: {
    title: "Léon",
    year: 1994,
    director: "Luc Besson",
    note: "A hitman, a twelve-year-old and a house plant.",
  },
  goodfellas: {
    title: "Goodfellas",
    year: 1990,
    director: "Martin Scorsese",
    note: "Voice-over, freeze frames and one long tracking shot.",
  },
};
