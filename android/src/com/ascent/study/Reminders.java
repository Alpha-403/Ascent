package com.ascent.study;
import android.app.*;
import android.content.*;
import android.os.Build;
import org.json.*;
public class Reminders extends BroadcastReceiver {
  static final String FIRE = "com.ascent.study.FIRE";
  static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminders", 0); }
  static PendingIntent alarm(Context c) {
    return PendingIntent.getBroadcast(c, 1, new Intent(c, Reminders.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
  }
  static void save(Context c, String json) { prefs(c).edit().putString("items", json).apply(); schedule(c, System.currentTimeMillis()); }
  /** One alarm is set, for the soonest reminder. When it fires, the next one is set. */
  static void schedule(Context c, long after) {
    try {
      JSONArray a = new JSONArray(prefs(c).getString("items", "[]"));
      long best = 0;
      for (int i = 0; i < a.length(); i++) { JSONObject o = a.getJSONObject(i); long t = Times.next(o.getInt("mask"), o.getInt("h"), o.getInt("m"), after); if (t > 0 && (best == 0 || t < best)) best = t; }
      AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
      am.cancel(alarm(c));
      prefs(c).edit().putLong("due", best).apply();
      if (best > 0) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, best, alarm(c));
    } catch (Throwable e) { android.util.Log.e("Ascent", "schedule", e); }
  }
  @Override public void onReceive(Context c, Intent in) {
    long now = System.currentTimeMillis();
    if (FIRE.equals(in.getAction())) {
      try {
        long due = prefs(c).getLong("due", 0);
        if (due > 0 && due <= now + 60000) {
          JSONArray a = new JSONArray(prefs(c).getString("items", "[]"));
          for (int i = 0; i < a.length(); i++) { JSONObject o = a.getJSONObject(i); long t = Times.next(o.getInt("mask"), o.getInt("h"), o.getInt("m"), due - 1); if (t > 0 && t <= Math.max(now, due)) show(c, 100 + i, o.getString("title"), o.getString("text")); }
          now = Math.max(now, due);
        }
      } catch (Throwable e) { android.util.Log.e("Ascent", "fire", e); }
    }
    schedule(c, now);
  }
  static void show(Context c, int id, String title, String text) {
    try {
      NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
      Notification.Builder b = new Notification.Builder(c);
      if (Build.VERSION.SDK_INT >= 26) { // channels are newer than the SDK this is compiled with
        Class<?> k = Class.forName("android.app.NotificationChannel");
        Object ch = k.getConstructor(String.class, CharSequence.class, int.class).newInstance("study", "Study reminders", 4);
        NotificationManager.class.getMethod("createNotificationChannel", k).invoke(nm, ch);
        Notification.Builder.class.getMethod("setChannelId", String.class).invoke(b, "study");
      }
      b.setSmallIcon(R.drawable.ic_note).setColor(0xff1746c7).setContentTitle(title).setContentText(text).setAutoCancel(true)
        .setDefaults(Notification.DEFAULT_ALL).setPriority(Notification.PRIORITY_HIGH)
        .setContentIntent(PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
      nm.notify(id, b.build());
    } catch (Throwable e) { android.util.Log.e("Ascent", "show", e); }
  }
}
