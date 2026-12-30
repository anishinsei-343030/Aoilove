package com.foraoi.certificatedownload;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;

@CapacitorPlugin(name = "CertificateDownload")
public class CertificateDownloadPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String fileName = call.getString("fileName");
        String base64 = call.getString("base64");
        if (base64 == null || base64.isEmpty()) {
            call.reject("Certificate image data is missing");
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_TITLE, CertificateFileName.withPngExtension(fileName));
        startActivityForResult(call, intent, "saveCertificateResult");
    }

    @ActivityCallback
    private void saveCertificateResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result == null || result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Certificate save was cancelled");
            return;
        }

        Uri uri = result.getData().getData();
        String base64 = call.getString("base64");
        if (uri == null || base64 == null || base64.isEmpty()) {
            call.reject("Certificate image data is missing");
            return;
        }

        try (OutputStream output = getContext().getContentResolver().openOutputStream(uri, "w")) {
            if (output == null) throw new IllegalStateException("Could not open the selected file");
            output.write(Base64.decode(base64, Base64.DEFAULT));
            output.flush();
            call.resolve(new JSObject().put("uri", uri.toString()));
        } catch (Exception error) {
            getContext().getContentResolver().delete(uri, null, null);
            call.reject("Could not save the certificate", error);
        }
    }
}
