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
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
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

        File staged = null;
        try {
            byte[] image = Base64.decode(base64, Base64.DEFAULT);
            if (!CertificatePng.isValid(image)) {
                call.reject("Certificate image is blank or invalid");
                return;
            }
            staged = File.createTempFile("certificate-", ".png", getContext().getCacheDir());
            try (FileOutputStream output = new FileOutputStream(staged)) {
                output.write(image);
            }
            call.getData().remove("base64");
            call.getData().put("stagedPath", staged.getAbsolutePath());
        } catch (Exception error) {
            if (staged != null) staged.delete();
            call.reject("Could not prepare the certificate image", error);
            return;
        }

        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("image/png");
        intent.putExtra(Intent.EXTRA_TITLE, CertificateFileName.withPngExtension(fileName));
        try {
            startActivityForResult(call, intent, "saveCertificateResult");
        } catch (Exception error) {
            staged.delete();
            call.reject("Could not open the certificate save location", error);
        }
    }

    @ActivityCallback
    private void saveCertificateResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        String stagedPath = call.getString("stagedPath");
        File staged = stagedPath == null ? null : new File(stagedPath);
        if (result == null || result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            if (staged != null) staged.delete();
            call.reject("Certificate save was cancelled");
            return;
        }

        Uri uri = result.getData().getData();
        if (uri == null || staged == null || !staged.isFile()) {
            if (staged != null) staged.delete();
            call.reject("Certificate image data is missing");
            return;
        }

        try (OutputStream output = getContext().getContentResolver().openOutputStream(uri, "w")) {
            if (output == null) throw new IllegalStateException("Could not open the selected file");
            try (FileInputStream input = new FileInputStream(staged)) {
                byte[] buffer = new byte[8192];
                int count;
                while ((count = input.read(buffer)) != -1) output.write(buffer, 0, count);
            }
            call.resolve(new JSObject().put("uri", uri.toString()));
        } catch (Exception error) {
            getContext().getContentResolver().delete(uri, null, null);
            call.reject("Could not save the certificate", error);
        } finally {
            staged.delete();
        }
    }
}
