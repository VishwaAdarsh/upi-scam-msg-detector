# UPI Scam Shield — Android Companion App (`android/`)

An Android app (Kotlin + Jetpack Compose + Material 3) that monitors incoming **SMS** and **WhatsApp** notifications automatically in the background, masks sensitive details on-device, calls the `backend/` `POST /api/analyze` API, and fires an instant high-priority warning notification in **English**, **Hindi (`हिंदी`)**, or **Marathi (`मराठी`)**.

## Building & Running

1. Ensure `backend/` is running (`cd backend && npm run dev` on port `4001`).
2. Build & test from `android/`:
   ```powershell
   $env:JAVA_HOME = "C:\Users\Pradeep\.jdks\jdk-21.0.13.1+2"
   .\gradlew.bat testDebugUnitTest assembleDebug
   ```
3. Install onto a connected Android Emulator or USB-debugging phone:
   ```powershell
   adb install -r app\build\outputs\apk\debug\app-debug.apk
   ```
4. Open **UPI Scam Shield** on the phone, tap **Enable Auto-Scan Access**, and toggle it on in Android Notification Access settings.
   - **Emulator backend URL:** `http://10.0.2.2:4001` (default)
   - **Physical phone on same Wi-Fi:** Change Backend API URL in the app to `http://<YOUR_PC_LAN_IP>:4001`.
