package com.ascent.study;
import android.app.Activity;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import org.json.JSONObject;
public class MainActivity extends Activity {
  static final String HOME = "https://alpha-403.github.io/Ascent/", OFFLINE = "file:///android_asset/offline.html";
  WebView web; String pendingBackup; boolean fresh = true;
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    web = new WebView(this);
    web.setBackgroundColor(dark() ? 0xff0f1320 : Color.WHITE);
    WebSettings s = web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setSupportMultipleWindows(false);
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
        if (url.startsWith(HOME)) return false;
        if (url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url))); } catch (ActivityNotFoundException e) { say("No app on this phone can open that link."); }
        return true;
      }
      @Override public void onReceivedError(WebView v, WebResourceRequest q, WebResourceError e) { if (q.isForMainFrame()) v.loadUrl(OFFLINE); }
      @Override public void onReceivedHttpError(WebView v, WebResourceRequest q, WebResourceResponse e) { if (q.isForMainFrame()) v.loadUrl(OFFLINE); }
      @Override public void onPageFinished(WebView v, String url) { if (fresh && url.startsWith(HOME)) { fresh = false; v.clearHistory(); } if (url.startsWith(OFFLINE)) fresh = true; }
    });
    web.setWebChromeClient(new WebChromeClient());
    web.addJavascriptInterface(new Bridge(), "Native");
    setContentView(web);
    web.loadUrl(HOME);
  }
  boolean dark() { return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES; }
  void say(final String t) { runOnUiThread(new Runnable() { public void run() { Toast.makeText(MainActivity.this, t, Toast.LENGTH_LONG).show(); } }); }
  void js(final String code) { runOnUiThread(new Runnable() { public void run() { web.evaluateJavascript(code, null); } }); }
  @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); js("document.documentElement.dataset.theme='" + (dark() ? "dark" : "light") + "'"); }
  @Override public void onBackPressed() { if (web.canGoBack() && !fresh) web.goBack(); else super.onBackPressed(); }
  @Override protected void onPause() { super.onPause(); web.onPause(); }
  @Override protected void onResume() { super.onResume(); web.onResume(); }
  @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
  @Override public void onRequestPermissionsResult(int r, String[] p, int[] g) { js("window.asc&&asc.notify(" + (g.length > 0 && g[0] == 0) + ")"); }
  static String read(InputStream in) throws IOException {
    try { ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] k = new byte[8192]; int n; while ((n = in.read(k)) > 0) o.write(k, 0, n); return o.toString("UTF-8"); } finally { in.close(); }
  }
  @Override protected void onActivityResult(int r, int code, Intent d) {
    if (code != RESULT_OK || d == null || d.getData() == null) return;
    try {
      if (r == 1 && pendingBackup != null) { OutputStream o = getContentResolver().openOutputStream(d.getData()); o.write(pendingBackup.getBytes("UTF-8")); o.close(); say("Backup saved"); }
      if (r == 2) js("window.asc&&asc.restore(" + JSONObject.quote(read(getContentResolver().openInputStream(d.getData()))) + ")");
    } catch (Exception e) { say("That file could not be used."); }
  }
  class Bridge {
    @JavascriptInterface public boolean dark() { return MainActivity.this.dark(); }
    @JavascriptInterface public void bar(final String c) { runOnUiThread(new Runnable() { public void run() { try { getWindow().setStatusBarColor(Color.parseColor(c)); } catch (Exception e) { } } }); }
    @JavascriptInterface public void schedule(String json) { Reminders.save(MainActivity.this, json); }
    @JavascriptInterface public boolean canNotify() { return Build.VERSION.SDK_INT < 33 || checkSelfPermission("android.permission.POST_NOTIFICATIONS") == 0; }
    @JavascriptInterface public void askNotify() { runOnUiThread(new Runnable() { public void run() { if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 3); } }); }
    @JavascriptInterface public void test() { Reminders.show(MainActivity.this, 99, "Ascent reminders work", "This is how your study reminders will look."); }
    @JavascriptInterface public void share(final String t) { runOnUiThread(new Runnable() { public void run() { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "Send notes")); } }); }
    @JavascriptInterface public void backup(final String t, final String name) { pendingBackup = t; runOnUiThread(new Runnable() { public void run() { try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE, name), 1); } catch (Exception e) { say("No file app was found."); } } }); }
    @JavascriptInterface public void pick() { runOnUiThread(new Runnable() { public void run() { try { startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"), 2); } catch (Exception e) { say("No file app was found."); } } }); }
  }
}
