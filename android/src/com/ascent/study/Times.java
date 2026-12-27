package com.ascent.study;
import java.util.Calendar;
final class Times {
  /** First time strictly after `after` at h:m on a weekday whose bit (0 = Sunday) is set in mask; 0 if none. */
  static long next(int mask, int h, int m, long after) {
    for (int i = 0; i <= 7; i++) {
      Calendar c = Calendar.getInstance();
      c.setTimeInMillis(after);
      c.add(Calendar.DAY_OF_MONTH, i);
      c.set(Calendar.HOUR_OF_DAY, h); c.set(Calendar.MINUTE, m); c.set(Calendar.SECOND, 0); c.set(Calendar.MILLISECOND, 0);
      if (c.getTimeInMillis() > after && (mask >> (c.get(Calendar.DAY_OF_WEEK) - 1) & 1) == 1) return c.getTimeInMillis();
    }
    return 0;
  }
}
