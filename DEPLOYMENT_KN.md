# SBM Jewellery v7.0 — ಸೆಟಪ್ ಮಾರ್ಗದರ್ಶಿ (ಕನ್ನಡ)

ಈ ಹಂತಗಳನ್ನು **ಕ್ರಮವಾಗಿ** ಮಾಡಿ. ಒಂದೂ ಬಿಡಬೇಡಿ.

## ಹೊಸದಾಗಿ ಏನೇನಿದೆ?
- ಗ್ರಾಹಕರು **Google ಖಾತೆಯಿಂದ ಲಾಗಿನ್** (Activation Key ಬೇಕಿಲ್ಲ). ಹೊಸ ಅಂಗಡಿಗೆ **ಉಚಿತ ಟ್ರಯಲ್ ತಾನಾಗಿ** ಸಿಗುತ್ತದೆ (ಡೀಫಾಲ್ಟ್ 30 ದಿನ).
- Settings ನಲ್ಲಿ **Client ID ಟೈಪ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ** — ನೀವು ಒಮ್ಮೆ ಮಾತ್ರ ಸರ್ವರ್‌ನಲ್ಲಿ ಹಾಕಿದರೆ ಸಾಕು.
- ಗ್ರಾಹಕರ **ತಮ್ಮದೇ Google Drive** ಗೆ ಆಟೋ ಬ್ಯಾಕಪ್ (ಪ್ರತಿ ಎಂಟ್ರಿಗೆ) + **ಪ್ರತಿ ದಿನ ಒಂದು ಬ್ಯಾಕಪ್** (ಕೊನೆಯ 7 ದಿನ) + Restore ಪಟ್ಟಿ — WhatsApp ತರಹ.
- ಹೆಚ್ಚು devices: ನಿಮ್ಮ ಅನುಮತಿಯಿಂದ ಮಾತ್ರ (Admin ನಲ್ಲಿ "Device ಮಿತಿ" ಹೆಚ್ಚಿಸಿ).
- **Admin ಗೆ ಎಲ್ಲಾ ಅಂಗಡಿಗಳ ಡೇಟಾ ವೀಕ್ಷಣೆ** (📊 Data ಬಟನ್): ಮಾರಾಟ, ಖರೀದಿ, ಖರ್ಚು, ಇತ್ತೀಚಿನ ಎಂಟ್ರಿಗಳು, JSON ಡೌನ್‌ಲೋಡ್. ಇದು ಗ್ರಾಹಕರ Drive ಬ್ಯಾಕಪ್ ಮಾಡಿದರೂ ಮಾಡದಿದ್ದರೂ ಕೆಲಸ ಮಾಡುತ್ತದೆ (ಸರ್ವರ್ ನಕಲು ಆನ್‌ಲೈನ್ ಇದ್ದಾಗ ಸ್ವಯಂ ಅಪ್‌ಡೇಟ್).
- **#admin ಬೇಕಿಲ್ಲ** — ಲಾಗಿನ್ ಪರದೆಯ ಕೆಳಗಿನ ಸಣ್ಣ "🛡 Admin ಲಾಗಿನ್" ಲಿಂಕ್ ಒತ್ತಿ. (#admin ಲಿಂಕ್ ಕೂಡ ಕೆಲಸ ಮಾಡುತ್ತದೆ.)
- ಫೋನ್, ಟ್ಯಾಬ್ಲೆಟ್, ಲ್ಯಾಪ್‌ಟಾಪ್, ದೊಡ್ಡ ಮಾನಿಟರ್ — ಎಲ್ಲದಕ್ಕೂ ಹೊಂದಿಕೊಳ್ಳುವ ವಿನ್ಯಾಸ.

---
## ಹಂತ 1 — Google Cloud ನಲ್ಲಿ Client ID ರಚಿಸಿ (ಒಮ್ಮೆ ಮಾತ್ರ, ಉಚಿತ)
1. https://console.cloud.google.com ತೆರೆಯಿರಿ → ಮೇಲೆ **Select a project → New project** → ಹೆಸರು `SBM Jewellery` → Create.
2. ಎಡ ಮೆನು **APIs & Services → Library** → "**Google Drive API**" ಹುಡುಕಿ → **Enable**.
3. **APIs & Services → OAuth consent screen** (ಅಥವಾ *Google Auth Platform*):
   - User type: **External** → App name: `SBM Jewellery` → ನಿಮ್ಮ ಇಮೇಲ್ (support + developer) → Save.
   - **Scopes** ನಲ್ಲಿ `.../auth/drive.file` ಸೇರಿಸಿ (ಇದು ಸುರಕ್ಷಿತ scope — ನಿಮ್ಮ app ರಚಿಸಿದ ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಮುಟ್ಟುತ್ತದೆ).
   - ⚠ **ಬಹಳ ಮುಖ್ಯ:** ಕೊನೆಯಲ್ಲಿ **PUBLISH APP / In production** ಒತ್ತಿ. "Testing" ಸ್ಥಿತಿಯಲ್ಲಿದ್ದರೆ ನೀವು ಸೇರಿಸಿದ 100 test ಬಳಕೆದಾರರು ಮಾತ್ರ ಲಾಗಿನ್ ಆಗಬಹುದು ಮತ್ತು ಲಾಗಿನ್ 7 ದಿನಕ್ಕೆ ಮುಗಿಯುತ್ತದೆ.
4. **APIs & Services → Credentials → Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins** → Add URI: `https://ನಿಮ್ಮ-ಹೆಸರು.github.io` (ಕೇವಲ ಡೊಮೈನ್; ಕೊನೆಯಲ್ಲಿ `/` ಅಥವಾ repo ಹೆಸರು **ಹಾಕಬೇಡಿ**). ನಿಮ್ಮ ಸ್ವಂತ ಡೊಮೈನ್ ಬಳಸಿದರೆ ಅದನ್ನೂ ಸೇರಿಸಿ.
   - Create → ಬರುವ **Client ID** (`xxxx.apps.googleusercontent.com`) ನಕಲಿಸಿ. Client secret ಬೇಕಿಲ್ಲ.

## ಹಂತ 2 — Apps Script (ಬ್ಯಾಕೆಂಡ್)
1. ನಿಮ್ಮ ಈಗಿನ Apps Script project ತೆರೆಯಿರಿ (ಈಗಾಗಲೇ ಇರುವ deployment URL ಉಳಿಯಲು ಹೊಸ project ಮಾಡಬೇಡಿ).
2. `Code.gs` ನ ಹಳೆಯ ಕೋಡ್ ಎಲ್ಲ ಅಳಿಸಿ, ಈ ZIP ನ `Code.gs` ಸಂಪೂರ್ಣ paste → **Save**.
3. **Project Settings (⚙) → Script Properties** ನಲ್ಲಿ ಇವು ಇರಬೇಕು:
   - `ADMIN_USER` = ನಿಮ್ಮ admin ಹೆಸರು
   - `ADMIN_PASS` = ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್
   - **ಹೊಸದು:** `GOOGLE_CLIENT_ID` = ಹಂತ 1 ರ Client ID
4. Function ಆಯ್ಕೆಯಲ್ಲಿ `setup` → **Run** → ಬರುವ ಅನುಮತಿ (Drive, Sheets, **external service ಗೆ ಸಂಪರ್ಕ**) **Allow** ಮಾಡಿ. (ಹೊಸ ಅನುಮತಿ ಬರುತ್ತದೆ — ಇದನ್ನು ಕೊಡದಿದ್ದರೆ Google ಲಾಗಿನ್ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ.)
5. **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy.** (URL ಬದಲಾಗುವುದಿಲ್ಲ.)
   - Execute as: **Me**, Who has access: **Anyone**.
6. ಬ್ರೌಸರ್‌ನಲ್ಲಿ `ನಿಮ್ಮ /exec URL?action=ping` ತೆರೆಯಿರಿ → `"version":"3.2"` ಮತ್ತು `"googleReady":true` ಕಾಣಬೇಕು.

Admin Google ಲಾಗಿನ್: Script Property `ADMIN_EMAIL` ನಲ್ಲಿರುವ ಇಮೇಲ್ (ಇಲ್ಲದಿದ್ದರೆ sbmservices14@gmail.com) "Continue with Google" ಒತ್ತಿದರೆ ನೇರವಾಗಿ Admin Panel ತೆರೆಯುತ್ತದೆ.

## ಹಂತ 3 — index.html ಮತ್ತು GitHub
1. `index.html` ನ ಆರಂಭದಲ್ಲಿರುವ `SBM_LICENSE_API` — ಇದು ಹಂತ 2 ರ **ಅದೇ** /exec URL ಆಗಿರಬೇಕು.
2. `SBM_SUPPORT_PHONE` — ಗ್ರಾಹಕರಿಗೆ ತೋರಿಸುವ ನಿಮ್ಮ WhatsApp ನಂಬರ್ (10 ಅಂಕೆ) ಸರಿಯೇ ಎಂದು ನೋಡಿ.
3. ZIP ನ ಎಲ್ಲಾ ಫೈಲ್‌ಗಳನ್ನು GitHub repository ಗೆ upload (ಹಳೆಯವನ್ನು replace). 1–2 ನಿಮಿಷ ಕಾಯಿರಿ.
4. ಹಳೆಯ ಆವೃತ್ತಿ ತೋರಿದರೆ: ಬ್ರೌಸರ್ Ctrl+Shift+R, ಅಥವಾ ಫೋನ್‌ನಲ್ಲಿ site data clear ಮಾಡಿ.

## ಹಂತ 4 — ಪರೀಕ್ಷೆ (ನಿಜವಾದ ಗ್ರಾಹಕರಿಗೆ ಕೊಡುವ ಮೊದಲು)
- [ ] ಲಾಗಿನ್ ಪರದೆಯ "🔌 ಸರ್ವರ್ ಸಂಪರ್ಕ ಪರೀಕ್ಷಿಸಿ" → "ಹೊಸ ಕೋಡ್ v3.2" ಬರಬೇಕು.
- [ ] "Continue with Google" ಬಟನ್ ಕಾಣುತ್ತದೆ → ಒತ್ತಿ ಬೇರೆ Gmail ಆರಿಸಿ → ಅಂಗಡಿ ಹೆಸರು + ಮೊಬೈಲ್ → **ಉಚಿತ ಟ್ರಯಲ್ ಆರಂಭಿಸಿ** → ಆ್ಯಪ್ ತೆರೆಯುತ್ತದೆ.
- [ ] ಕೆಲವು ಎಂಟ್ರಿ ಹಾಕಿ → Settings → "Google ಗೆ ಲಾಗಿನ್ ಆಗಿ ಸಿಂಕ್ ಆರಂಭಿಸಿ" → ಅನುಮತಿ ಕೊಡಿ → Drive ನ `SBM Jewellery Backup` ಫೋಲ್ಡರ್‌ನಲ್ಲಿ ಫೈಲ್ ಕಾಣುತ್ತದೆ.
- [ ] ಇನ್ನೊಂದು ಫೋನ್/PC ಯಲ್ಲಿ ಅದೇ Gmail ಲಾಗಿನ್ → "ಅನುಮತಿ ಬೇಕು" ಸಂದೇಶ ಬರುತ್ತದೆ (device ಮಿತಿ 1). Admin ನಲ್ಲಿ "Device ಮಿತಿ" 2 ಮಾಡಿ → ಮತ್ತೆ ಲಾಗಿನ್ → ಡೇಟಾ ತಾನಾಗಿ ಬರುತ್ತದೆ.
- [ ] Admin ಲಾಗಿನ್ (ಕೆಳಗಿನ ಸಣ್ಣ ಲಿಂಕ್) → ಅಂಗಡಿ ಪಟ್ಟಿ → **📊 Data** → ಆ ಅಂಗಡಿಯ ಎಂಟ್ರಿಗಳು ಕಾಣುತ್ತವೆ.
- [ ] Settings → "Drive ಬ್ಯಾಕಪ್‌ನಿಂದ ರಿಸ್ಟೋರ್" ಪಟ್ಟಿ ಬರುತ್ತದೆ.
- [ ] ಫೋನ್, ಟ್ಯಾಬ್, PC ಮೂರರಲ್ಲೂ ತೆರೆದು ನೋಡಿ.

## Admin ದಿನನಿತ್ಯದ ಕೆಲಸ
- **ಮೇಲಿನ ಸಂಖ್ಯೆಗಳು:** ಒಟ್ಟು / ಸಕ್ರಿಯ / ಟ್ರಯಲ್‌ನಲ್ಲಿ / 7 ದಿನದಲ್ಲಿ ಮುಗಿಯುವ / ಮುಗಿದ / ಬಾಕಿ.
- **⚙ ಬಟನ್:** ಹೊಸ ಅಂಗಡಿಗಳ ಟ್ರಯಲ್ ದಿನಗಳು ಮತ್ತು ಡೀಫಾಲ್ಟ್ device ಮಿತಿ ಬದಲಿಸಿ (ಇದು ಮುಂದಿನ ಹೊಸ ಅಂಗಡಿಗಳಿಗೆ ಮಾತ್ರ).
- **ವಿಸ್ತರಿಸಿ (Extend):** ಗ್ರಾಹಕರು ಹಣ ಕೊಟ್ಟ ನಂತರ ದಿನಗಳನ್ನು ಸೇರಿಸಿ (ಉದಾ. 365).
- **ನಿಲ್ಲಿಸಿ / ಮತ್ತೆ ಆರಂಭಿಸಿ:** ಯಾವಾಗ ಬೇಕಾದರೂ.
- **Device ಮಿತಿ / Devices:** ಹೆಚ್ಚು ಫೋನ್/PC ಗೆ ಅನುಮತಿ, ಅಥವಾ ಹಳೆಯ device ತೆಗೆಯಿರಿ.
- **📊 Data:** ಅಂಗಡಿಯ ನೇರ ಡೇಟಾ ನೋಡಿ / ಡೌನ್‌ಲೋಡ್.

## ಮಿತಿಗಳು (ಪ್ರಾಮಾಣಿಕವಾಗಿ)
- ಉಚಿತ Google Apps Script ನ ದೈನಂದಿನ ಮಿತಿಗಳಿವೆ. ಸುಮಾರು 20–50 ಅಂಗಡಿಗಳವರೆಗೆ ಸಲೀಸು. ಅದಕ್ಕಿಂತ ಹೆಚ್ಚಾದರೆ ನಿಧಾನ ಅಥವಾ quota ತೊಂದರೆ ಬರಬಹುದು — ಆಗ ಪಾವತಿ ಸರ್ವರ್ (Firebase/Supabase) ಗೆ ಹೋಗಬೇಕು.
- ಒಂದೇ ಫೋನ್‌ನಲ್ಲಿ ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದಿದ್ದಾಗಲೂ ಆ್ಯಪ್ ಕೆಲಸ ಮಾಡುತ್ತದೆ; ಇಂಟರ್ನೆಟ್ ಬಂದಾಗ ಸರ್ವರ್ ನಕಲು ಮತ್ತು Drive ಬ್ಯಾಕಪ್ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ. Admin ನೋಡುವ ಡೇಟಾ ಕೊನೆಯ ಬಾರಿ ಆನ್‌ಲೈನ್ ಆದ ಸ್ಥಿತಿಯದು.
- Google access token ಗಂಟೆಗೊಮ್ಮೆ ಮುಗಿಯುತ್ತದೆ; ಆ್ಯಪ್‌ನಲ್ಲಿ ಮೊದಲ ಟ್ಯಾಪ್‌ಗೆ ತಾನಾಗಿ ಮರುಸಂಪರ್ಕ ಆಗುತ್ತದೆ.
- Device ID ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ (ಹಾರ್ಡ್‌ವೇರ್ ID ಅಲ್ಲ). ಗ್ರಾಹಕರು browser data ಅಳಿಸಿದರೆ ಹೊಸ device ಎಂದು ಎಣಿಕೆ ಆಗಬಹುದು — Admin ನಲ್ಲಿ ಹಳೆಯದನ್ನು ತೆಗೆಯಿರಿ.
- Admin ಪಾಸ್‌ವರ್ಡ್ ಲಾಗಿನ್ ಸಮಯದಲ್ಲಿ ಮಾತ್ರ ಹೋಗುತ್ತದೆ; ನಂತರ 1 ಗಂಟೆಯ ಟೋಕನ್. ವಿಶ್ವಾಸಾರ್ಹ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ admin ಲಾಗಿನ್ ಮಾಡಿ.
- ಹಳೆಯ Activation Key ಗ್ರಾಹಕರು ಹಾಗೆಯೇ ಕೆಲಸ ಮಾಡುತ್ತಾರೆ ("Activation Key ಮೂಲಕ ಲಾಗಿನ್" ಲಿಂಕ್). ಅವರ ದಾಖಲೆ ಇಮೇಲ್ ಇಲ್ಲದಿದ್ದರೆ Google ಲಾಗಿನ್‌ಗೆ ಹೊಂದುವುದಿಲ್ಲ — Admin ನಲ್ಲಿ ಅವರ owner ಇಮೇಲ್ ಅದೇ Gmail ಆಗಿರಬೇಕು.

## Drive ಫೋಲ್ಡರ್ ಜೋಡಣೆ (SBM Jewellery)
1. Apps Script ನಲ್ಲಿ `Code.gs` ನ ಎಲ್ಲಾ ಕೋಡ್ ಬದಲಿಸಿ → Save.
2. Function ಆಯ್ಕೆಯಲ್ಲಿ `organizeDrive` → **Run**.
3. **Deploy → Manage deployments → ✏ Edit → Version: New version → Deploy** (/exec URL ಬದಲಾಗುವುದಿಲ್ಲ).

Admin Drive: `SBM Jewellery / SBM License Admin` ಮತ್ತು `SBM Jewellery / Shops / ಅಂಗಡಿ ಹೆಸರು (ID) /`.
ಗ್ರಾಹಕರ ಸ್ವಂತ Drive ಬ್ಯಾಕಪ್: `SBM Jewellery Backup` ಫೋಲ್ಡರ್.
