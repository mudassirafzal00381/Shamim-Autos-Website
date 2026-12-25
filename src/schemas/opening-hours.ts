import { z } from 'zod';
import { closing } from '@/lib/opening-hours';

const time = z.string().regex(/^(([01]\d|2[0-3]):[0-5]\d)?$/, 'A time, like 10:00.');

export const weekHoursSchema = z
  .array(
    z.object({ open: time, close: time }).superRefine((day, context) => {
      const problem = !day.open !== !day.close ? 'Set both times, or neither.' : null;
      if (problem)
        context.addIssue({ code: 'custom', path: [day.open ? 'close' : 'open'], message: problem });
      else if (day.open && closing(day.close) <= day.open)
        context.addIssue({ code: 'custom', path: ['close'], message: 'Closing must be after opening.' });
    }),
  )
  .length(7);
