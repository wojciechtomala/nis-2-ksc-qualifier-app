import { z } from 'zod';
import { isValidDate } from 'nis2-ksc-rules-engine';

const message = 'Podaj datę w formacie RRRR-MM-DD';

export const isoDate = z.string({ error: message }).refine(isValidDate, { message, abort: true });
