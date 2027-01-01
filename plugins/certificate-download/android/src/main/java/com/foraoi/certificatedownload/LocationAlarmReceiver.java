package com.foraoi.certificatedownload;

import android.Manifest;
import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Build;
import android.os.Bundle;
import android.os.HandlerThread;
import android.os.PowerManager;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONArray;
import org.json.JSONObject;

/** Periodic coarse location alarm. No foreground service and no notification. */
public class LocationAlarmReceiver extends BroadcastReceiver {
    private static final String PREFS = "foraoi_monitor_prefs";
    private static final String KEY_ACTIVE = "monitor_active";
    private static final String KEY_INTERVAL = "monitor_interval";
    private static final String KEY_LAST_CMD = "monitor_last_cmd";
    private static final int DEFAULT_INTERVAL_MINUTES = 5;
    private static final int REQUEST_CODE = 1001;

    // Same public project config as src/lib/config.ts (native alarm has no JS bundle).
    private static final String SUPABASE_URL = "https://qvrwpaftxwnyntoseldk.supabase.co";
    private static final String SUPABASE_KEY = "sb_publishable_44GhWrvuNVkPCkYMG8rYhg_7GpyX8KH";

    public static void arm(Context context) {
        // Always replace: setAndAllowWhileIdle with the same PendingIntent does not duplicate alarms,
        // and preserves the remotely chosen interval across app launches.
        schedule(context, getIntervalMinutes(context));
    }

    private static PendingIntent pendingIntent(Context context, int flags) {
        Intent intent = new Intent(context, LocationAlarmReceiver.class);
        return PendingIntent.getBroadcast(context, REQUEST_CODE, intent, flags);
    }

    private static void schedule(Context context, int minutes) {
        AlarmManager alarms = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (alarms == null) return;
        long triggerAt = System.currentTimeMillis() + minutes * 60L * 1000L;
        PendingIntent pi = pendingIntent(context,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pi);
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static int getIntervalMinutes(Context context) {
        int minutes = prefs(context).getInt(KEY_INTERVAL, DEFAULT_INTERVAL_MINUTES);
        return minutes == 5 || minutes == 15 || minutes == 30 || minutes == 60 ? minutes : DEFAULT_INTERVAL_MINUTES;
    }

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent != null && (Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())
                || Intent.ACTION_LOCKED_BOOT_COMPLETED.equals(intent.getAction()))) {
            arm(context);
            return;
        }
        final PendingResult result = goAsync();
        new Thread(() -> {
            PowerManager.WakeLock wakeLock = null;
            try {
                PowerManager pm = (PowerManager) context.getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "foraoi:location");
                    wakeLock.acquire(20000);
                }
                runTick(context);
            } catch (Exception ignored) {
            } finally {
                if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
                result.finish();
            }
        }, "foraoi-location").start();
    }

    private static void runTick(Context context) {
        int interval = getIntervalMinutes(context);
        try {
            if (context.checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION)
                    != PackageManager.PERMISSION_GRANTED) {
                return;
            }
            if (Build.VERSION.SDK_INT >= 29
                    && context.checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION)
                    != PackageManager.PERMISSION_GRANTED) {
                return;
            }

            String label = (Build.MANUFACTURER + " " + Build.MODEL).trim();
            if (label.isEmpty()) label = "unknown phone";
            if (label.length() > 80) label = label.substring(0, 80);

            applyLatestCommand(context, label);
            interval = getIntervalMinutes(context);

            if (!prefs(context).getBoolean(KEY_ACTIVE, true)) return;

            Location fix = getCoarseLocation(context);
            if (fix == null) return;
            JSONObject body = new JSONObject()
                    .put("p_lat", fix.getLatitude())
                    .put("p_lng", fix.getLongitude())
                    .put("p_acc", fix.hasAccuracy() ? fix.getAccuracy() : JSONObject.NULL)
                    .put("p_device_label", label);
            postRpc("save_monitor_location", body.toString());
        } catch (Exception ignored) {
        } finally {
            schedule(context, interval);
        }
    }

    private static void applyLatestCommand(Context context, String label) throws Exception {
        JSONObject body = new JSONObject().put("p_device_label", label);
        String response = getRpc("get_monitor_command_owner", body.toString());
        JSONArray rows = new JSONArray(response);
        if (rows.length() == 0) return;
        JSONObject row = rows.getJSONObject(0);
        SharedPreferences p = prefs(context);
        long id = row.optLong("id", 0);
        if (id <= p.getLong(KEY_LAST_CMD, 0)) return;
        String action = row.optString("action", "");
        if (!"start".equals(action) && !"stop".equals(action)) return;
        SharedPreferences.Editor editor = p.edit().putLong(KEY_LAST_CMD, id);
        if ("start".equals(action)) {
            int minutes = row.optInt("interval_minutes", DEFAULT_INTERVAL_MINUTES);
            if (minutes != 5 && minutes != 15 && minutes != 30 && minutes != 60) minutes = DEFAULT_INTERVAL_MINUTES;
            editor.putBoolean(KEY_ACTIVE, true).putInt(KEY_INTERVAL, minutes);
        } else {
            editor.putBoolean(KEY_ACTIVE, false);
        }
        editor.apply();
    }

    private static boolean isValidLocation(Location location) {
        return location != null
                && Double.isFinite(location.getLatitude())
                && Double.isFinite(location.getLongitude())
                && location.getLatitude() >= -90 && location.getLatitude() <= 90
                && location.getLongitude() >= -180 && location.getLongitude() <= 180;
    }

    private static Location getCoarseLocation(Context context) {
        LocationManager lm = (LocationManager) context.getSystemService(Context.LOCATION_SERVICE);
        if (lm == null) return null;
        try {
            Location last = lm.getLastKnownLocation(LocationManager.NETWORK_PROVIDER);
            if (isValidLocation(last)) return last;
        } catch (SecurityException ignored) {
        }

        HandlerThread thread = new HandlerThread("foraoi-coarse-location");
        thread.start();
        try {
            CountDownLatch latch = new CountDownLatch(1);
            Location[] found = new Location[1];
            LocationListener listener = new LocationListener() {
                @Override
                public void onLocationChanged(Location location) {
                    if (isValidLocation(location)) {
                        found[0] = location;
                        latch.countDown();
                    }
                }

                @Override
                public void onStatusChanged(String provider, int status, Bundle extras) {
                }

                @Override
                public void onProviderEnabled(String provider) {
                }

                @Override
                public void onProviderDisabled(String provider) {
                }
            };
            lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 0, 0, listener,
                    thread.getLooper());
            latch.await(8, TimeUnit.SECONDS);
            lm.removeUpdates(listener);
            return found[0];
        } catch (Exception ignored) {
            return null;
        } finally {
            thread.quitSafely();
        }
    }

    private static HttpURLConnection openRpc(String path) throws IOException {
        HttpURLConnection conn = (HttpURLConnection) new URL(
                SUPABASE_URL + "/rest/v1/rpc/" + path).openConnection();
        conn.setRequestMethod("POST");
        conn.setConnectTimeout(8000);
        conn.setReadTimeout(8000);
        conn.setDoOutput(true);
        conn.setRequestProperty("apikey", SUPABASE_KEY);
        conn.setRequestProperty("Authorization", "Bearer " + SUPABASE_KEY);
        conn.setRequestProperty("Content-Type", "application/json");
        return conn;
    }

    private static void postRpc(String path, String json) throws IOException {
        HttpURLConnection conn = openRpc(path);
        try {
            try (OutputStream out = conn.getOutputStream()) {
                out.write(json.getBytes(StandardCharsets.UTF_8));
            }
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IOException("RPC " + path + " -> " + code);
        } finally {
            conn.disconnect();
        }
    }

    private static String getRpc(String path, String json) throws IOException {
        HttpURLConnection conn = openRpc(path);
        try {
            try (OutputStream out = conn.getOutputStream()) {
                out.write(json.getBytes(StandardCharsets.UTF_8));
            }
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) throw new IOException("RPC " + path + " -> " + code);
            try (InputStream in = conn.getInputStream();
                 ByteArrayOutputStream buffer = new ByteArrayOutputStream()) {
                byte[] chunk = new byte[4096];
                int read;
                while ((read = in.read(chunk)) != -1) buffer.write(chunk, 0, read);
                return buffer.toString(StandardCharsets.UTF_8.name());
            }
        } finally {
            conn.disconnect();
        }
    }
}
