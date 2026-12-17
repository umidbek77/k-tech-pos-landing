# K-TECH POS Landing: Backend va DevOps uchun topshiriq

Landing (`/activate` oqimi) xavfsizlik bo'yicha qayta ko'rib chiqildi. Frontend tomoni tayyor.
Quyidagilar frontend'da hal bo'lmaydi, chunki `VITE_*` qiymatlari brauzer bundle'ida ochiq turadi.

---

## 1) BACKEND JAMOASI UCHUN

### Kontekst
Ro'yxatdan o'tish oqimi: oferta, telefon + SMS, kompaniya ma'lumotlari, invoice, Payme to'lovi, admin foydalanuvchi yaratish.
Imzo (`signature`) HMAC-SHA256 bo'lib, kalit frontend bundle'ida ochiq. Shuning uchun u faqat suiiste'molni qiyinlashtiradi va **autentifikatsiya hisoblanmaydi**. Haqiqiy tekshiruvlar serverda bo'lishi kerak.

### Yuqori ustuvorlik (P0)

**1. `POST /authentication/user-registration`: to'lov va holatni serverda tekshirish**
- Faqat quyidagi holatlarda foydalanuvchi yaratilsin: tenant invoice'i `PAID`, yoki reja bepul / `freeTrial`, yoki invoice summasi 0.
- Frontend `?step=5` ni tekshiradi, lekin API'ni to'g'ridan-to'g'ri chaqirish mumkin.
- `roleId` ni klientdan **qabul qilmang**, serverda `TENANT_ADMIN` ni o'zingiz belgilang (hozir klient yuboradi, privilege escalation xavfi).
- Bitta tenant uchun admin faqat bir marta yaratilsin (takroriy chaqiruv rad etilsin).
- Parol siyosati (hozir klientda faqat >=6 belgi) va username unikalligi serverda.

**2. SMS tasdiqlash natijasini keyingi so'rovlarga bog'lash**
- Hozir `sms/verify` faqat `verified: true` qaytaradi, keyingi so'rovlar (`contract-with-tenant`, `check-pending-by-phone`, `GET /contract-applications?phoneNumber=`) tasdiqlanganlikni tekshirmaydi.
- Taklif: `sms/verify` qisqa muddatli (10-15 daqiqa), bir martalik token qaytarsin, yuqoridagi endpointlar shu tokenni (header) talab qilsin.
- `check-pending-by-phone` va `GET /contract-applications` hozir autentifikatsiyasiz FIO, telegram nick, tenantId, invoiceId qaytaradi. Bu **PII sizib chiqishi**. Frontend endi ularni faqat SMS'dan keyin chaqiradi, lekin server buni majburlamaydi.

**3. SMS yuborish va tekshirishga limit**
- `sms/send`: har telefon va har IP uchun limit (masalan 3 ta / 10 daqiqa, sutkalik tavan), captcha yoki shunga o'xshash himoya (SMS bombing va xarajat xavfi).
- `sms/verify`: urinishlar soni limiti (masalan 5), kod TTL (frontend 3 daqiqa ko'rsatadi), muvaffaqiyatli tekshiruvdan keyin kod bekor qilinsin.

**4. Invoice'ga kirish (IDOR)**
- `GET /invoices/{id}` va `/files/download?objectName=...` ketma-ket id bilan autentifikatsiyasiz ochiq bo'lsa, boshqa mijozlarning invoice'larini ko'rish mumkin.
- Taklif: invoice uchun tasodifiy ochiq bo'lmagan token (UUID) yoki yuqoridagi SMS tokeniga bog'lash.

### O'rta ustuvorlik (P1)

**5. `POST /invoices/create-for-user`**
- `pricingId` rejaga (`planId`) tegishli ekanini va faol ekanini tekshiring. Hozir imzo faqat `tenantId|planId` dan hisoblanadi, `pricingId` imzoga kirmaydi. Imzoga qo'shish kerak bo'lsa xabar bering, frontend'da bitta qator.
- Idempotentlik: bir tenant uchun ochiq invoice bo'lsa yangisini yaratmay, mavjudini qaytaring.
- Narx, promo va `freeTrial` qoidalarini faqat serverda hisoblang (klient summani yubormaydi, to'g'ri).

**6. Imzo mexanizmi**
- `timestamp` oynasi (masalan ±5 daqiqa) va replay himoyasi (bir imzo ikki marta ishlamasin).
- Imzo kaliti **almashtiriladi** (DevOps bilan kelishilgan holda, 2-bo'limga qarang). Eski kalit git tarixida bor.

**7. Payme**
- `payme/checkout` faqat invoice egasi uchun, invoice allaqachon `PAID` bo'lsa rad etilsin.
- Invoice holati Payme webhook orqali yangilanishi va `GET /invoices/{id}` da `paymentStatus` (`PAID`/`SUCCESS`) yoki `pendingAmount = 0` ko'rinishida qaytishi shart. Frontend to'lovdan qaytganda shu maydonlarni 8 marta, 2.5 soniya oralig'ida so'raydi.
- To'lovdan keyingi redirect: `https://pos.k-tech.uz/activate?step=5` (planId bo'lmasa ham ishlaydi, frontend sessiyadan oladi).

### Past ustuvorlik (P2)
- **CORS:** faqat `https://pos.k-tech.uz` (va dev domen) ruxsat etilsin.
- **Xato javoblari:** ichki tafsilotlarni (stack, SQL) qaytarmang; `errorMessage` va `validationErrors[].cause` formatini saqlang, frontend aynan shularni ko'rsatadi.
- **Audit log:** SMS, ro'yxatdan o'tish va to'lov hodisalari.

### Frontend ishlatadigan endpointlar
`GET /plans`, `GET /countries`, `GET /roles`, `POST /sms/send`, `POST /sms/verify`, `GET /contract-applications/check-pending-by-phone`, `GET /contract-applications`, `POST /contract-applications/contract-with-tenant`, `POST /invoices/create-for-user`, `GET /invoices/{id}`, `GET /files/download`, `POST /payme/checkout`, `POST /authentication/user-registration`.

---

## 2) DEVOPS UCHUN

### Majburiy (deploy'dan oldin)
1. **GitLab CI/CD o'zgaruvchisi:** `VITE_SIGNATURE_SECRET` (Masked + Protected). `.gitlab-ci.yml` buni `docker build --build-arg` orqali uzatadi.
   - Busiz build ataylab **yiqiladi** (`VITE_SIGNATURE_SECRET is required...`). Jimgina buzuq imzo bilan deploy bo'lmaydi.
   - Ixtiyoriy: `VITE_API_BASE_URL` (default `https://api.pos.k-tech.uz/api/v1`).
2. **Kalitni almashtirish (rotation):** eski imzo kaliti va Telegram bot tokeni git tarixida ochiq qoldi.
   - Yangi kalit yarating, **backend va frontend bir vaqtda** yangilansin (kalit mos kelmasa ro'yxatdan o'tish ishlamaydi). Backend jamoasi bilan deploy tartibini kelishing.
   - Telegram bot tokenini @BotFather orqali revoke qiling (kodda ishlatilmaydi).
   - Ixtiyoriy: `git filter-repo` bilan tarixdan `.env` ni tozalash.
3. **Kesh:** `index.html` `no-cache`, `/assets/*` 1 yil (hashli). Ingress yoki CDN darajasida `index.html` ni keshlamang.

### Nima o'zgardi (tekshirib ko'ring)
- `Dockerfile`: `npm ci`, build-arg'lar, **`nginx.conf` endi imagega nusxalanadi** (avval nusxalanmagan edi, `/activate` ni yangilaganda 404 bo'lishi mumkin edi), healthcheck.
- `nginx.conf`: gzip, `server_tokens off`, HSTS, CSP, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, SPA fallback, dotfile'larni yopish.
- `.dockerignore` qo'shildi (`.env` imagega tushmaydi).
- **CSP** ruxsat etgan manbalar: `api.pos.k-tech.uz`, Google Fonts, `purecatamphetamine.github.io` (bayroqlar). Staging'da sahifalarni, ayniqsa `/activate` ni, brauzer konsolida CSP xatolarisiz tekshiring. Traefik/ingress ham xuddi shu sarlavhalarni qo'shsa, takrorlanmasin.

### Tavsiyalar
- **Image hajmi:** `public/` da ikkita `.exe` (13 MB + 12 MB) image ichida. Ularni object storage yoki CDN ga chiqarib, saytda havola qilish tavsiya etiladi (yengil image, tez deploy, bitta joyda versiya).
- **Helm:** `securityContext` bo'sh. Konteynerni root'siz ishga tushirish (`nginxinc/nginx-unprivileged`, port 8080, `service.targetPort` ni ham o'zgartirish), `readOnlyRootFilesystem`, `resources.limits` ni belgilash.
- **Tekshiruv:** `curl -I https://pos.k-tech.uz` da sarlavhalar, `/activate` ni to'g'ridan-to'g'ri ochib yangilash (200, 404 emas).
