# Firebase Authentication Setup

Project ini menggunakan Firebase Authentication untuk tiga metode:

- Google Sign-In
- Email dan kata sandi dengan verifikasi email
- Nomor telepon dengan SMS OTP dan reCAPTCHA

## 1. Environment

File `.env` di root project harus berisi konfigurasi Firebase Web App:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Jangan menaruh service-account JSON atau private key di aplikasi frontend. Setelah mengubah `.env`, restart Vite.

## 2. Aktifkan provider di Firebase Console

Buka Firebase Console → Authentication → Sign-in method, lalu aktifkan:

- Google (pilih support email)
- Email/Password
- Phone

Di Authentication → Settings → Authorized domains, pastikan domain pengembangan (`localhost`) dan domain hosting aplikasi sudah terdaftar.

## 3. Verifikasi email

Untuk akun Email/Password, aplikasi mengirim tautan verifikasi. Pengguna harus membuka tautan dari email lalu kembali ke aplikasi dan menekan **Saya Sudah Verifikasi**. Akun yang belum terverifikasi tidak dapat masuk ke beranda.

Untuk Google, status email berasal dari akun Google yang berhasil diautentikasi sehingga tidak diminta verifikasi email tambahan.

## 4. Phone OTP

Nomor harus memakai format internasional, misalnya `+6281234567890`. Firebase akan meminta reCAPTCHA dan mengirim OTP melalui SMS. Kuota SMS, kebijakan penagihan, dan negara yang diizinkan mengikuti pengaturan Firebase project. Untuk pengujian, Firebase Console menyediakan test phone numbers.

## 5. Jalankan aplikasi

```bash
npm install
npm run dev
```

Lakukan restart server setiap kali konfigurasi `.env` berubah.
