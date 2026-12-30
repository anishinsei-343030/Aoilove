package com.foraoi.certificatedownload;

final class CertificateFileName {
    private CertificateFileName() {}

    static String withPngExtension(String requestedName) {
        String name = requestedName == null ? "" : requestedName.replace('\\', '/');
        int slash = name.lastIndexOf('/');
        if (slash >= 0) name = name.substring(slash + 1);
        int dot = name.lastIndexOf('.');
        if (dot > 0) name = name.substring(0, dot);
        name = name.replaceAll("[^A-Za-z0-9_-]+", "-").replaceAll("^-+|-+$", "");
        if (name.isEmpty()) name = "certificate";
        return name + ".png";
    }
}
