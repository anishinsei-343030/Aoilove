package com.foraoi.certificatedownload;

import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import org.junit.Test;

public class CertificatePngTest {
    @Test
    public void acceptsPngWithDimensions() {
        byte[] png = new byte[] {
            (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
            0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52,
            0, 0, 0, 1, 0, 0, 0, 1
        };
        assertTrue(CertificatePng.isValid(png));
    }

    @Test
    public void rejectsNonPngOrEmptyDimensions() {
        assertFalse(CertificatePng.isValid(new byte[24]));
        byte[] png = new byte[] {
            (byte) 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
            0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52,
            0, 0, 0, 0, 0, 0, 0, 1
        };
        assertFalse(CertificatePng.isValid(png));
    }
}
