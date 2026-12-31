package com.foraoi.certificatedownload;

final class CertificatePng {
    private static final byte[] SIGNATURE = {
        (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a
    };

    private CertificatePng() {}

    static boolean isValid(byte[] bytes) {
        if (bytes == null || bytes.length < 24) return false;
        for (int i = 0; i < SIGNATURE.length; i++) {
            if (bytes[i] != SIGNATURE[i]) return false;
        }
        return readInt(bytes, 16) > 0 && readInt(bytes, 20) > 0;
    }

    private static int readInt(byte[] bytes, int offset) {
        return ((bytes[offset] & 0xff) << 24)
            | ((bytes[offset + 1] & 0xff) << 16)
            | ((bytes[offset + 2] & 0xff) << 8)
            | (bytes[offset + 3] & 0xff);
    }
}
