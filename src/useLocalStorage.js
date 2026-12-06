import { useEffect, useState } from 'react'

// Değeri LocalStorage'da saklayan useState benzeri kanca.
// Tarayıcı depolamayı engellediyse (özel mod vb.) uygulama bellekte çalışmaya devam eder.
export function useLocalStorage(anahtar, baslangic) {
  const [deger, setDeger] = useState(() => {
    try {
      const kayit = window.localStorage.getItem(anahtar)
      return kayit ? JSON.parse(kayit) : baslangic
    } catch {
      return baslangic
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(anahtar, JSON.stringify(deger))
    } catch {
      /* depolama kullanılamıyor, sessizce geç */
    }
  }, [anahtar, deger])

  return [deger, setDeger]
}
