import { Capacitor, registerPlugin } from '@capacitor/core'

interface CertificateDownloadPlugin {
  save(options: { fileName: string; base64: string }): Promise<{ uri: string }>
}

const nativeCertificateDownload = registerPlugin<CertificateDownloadPlugin>('CertificateDownload')

export async function downloadCertificate(dataUrl: string, fileName: string): Promise<void> {
  if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
    const commaIndex = dataUrl.indexOf(',')
    if (commaIndex < 0) throw new Error('Certificate image could not be prepared')
    await nativeCertificateDownload.save({ fileName, base64: dataUrl.slice(commaIndex + 1) })
    return
  }

  const link = document.createElement('a')
  link.href = dataUrl
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  link.remove()
}
