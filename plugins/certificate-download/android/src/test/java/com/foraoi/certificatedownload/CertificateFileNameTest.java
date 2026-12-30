package com.foraoi.certificatedownload;

import static org.junit.Assert.assertEquals;

import org.junit.Test;

public class CertificateFileNameTest {
    @Test
    public void keepsSafePngFileNames() {
        assertEquals("certificate-aoi.png", CertificateFileName.withPngExtension("certificate-aoi"));
    }

    @Test
    public void removesPathCharactersFromFileNames() {
        assertEquals("certificate-aoi.png", CertificateFileName.withPngExtension("../certificate-aoi.png"));
    }
}
