# Birthday Surprise — REST API Documentation

Base URL (local development): `http://localhost:4000`  
Base URL (production): `https://your-backend-domain.com`

---

## Response Format

All endpoints return consistent JSON:

### Success
```json
{
  "success": true,
  "data": { ... }
}
```

### Error
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Birthday person name is required",
    "details": [
      { "field": "personName", "message": "Birthday person name is required" }
    ]
  }
}
```

Common HTTP status codes:
- `200 OK` — Request succeeded
- `201 Created` — New resource created (e.g. photo uploaded)
- `400 Bad Request` — Validation or file upload error
- `401 Unauthorized` — Missing, expired, or invalid admin session
- `403 Forbidden` — Invalid CSRF token or CORS origin blocked
- `404 Not Found` — Route or photo ID not found
- `429 Too Many Requests` — Rate limit exceeded (e.g. too many login attempts)

---

## Public Endpoints (Website & Public Android App)

> **Security Note:** Public endpoints do **not** require login and **never** expose admin usernames, password hashes, session tokens, or server file paths. Anyone who knows the public URL can read this content.

### 1. Health Check
`GET /api/health`

**Response (`200`):**
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2026-12-24T14:50:00.000Z"
  }
}
```

### 2. Get Full Public Birthday Data
`GET /api/public/birthday`

Returns birthday details, profile photo URL, letter, surprise, footer, theme + visible sections, music status, and ordered gallery photos.

**Response (`200`):**
```json
{
  "success": true,
  "data": {
    "personName": "Ananya",
    "birthdayDate": "2027-01-07",
    "timezone": "Asia/Kolkata",
    "shortGreeting": "Wishing you a year wrapped in warmth, laughter, and quiet magic.",
    "mainMessage": "Today is all about celebrating the light...",
    "senderName": "Someone Who Adores You",
    "profilePhotoUrl": "/uploads/profile/1234.jpg",
    "letter": {
      "heading": "A Note Written Just For You",
      "body": "Dear Ananya,\n\n...",
      "senderName": "Someone Who Adores You"
    },
    "surprise": {
      "heading": "One Last Little Surprise",
      "message": "Check your favorite spot tonight...",
      "photoUrl": null
    },
    "footer": {
      "text": "Celebrate every bright moment of today.",
      "author": "Your Biggest Cheerleader"
    },
    "theme": {
      "primaryColor": "#e06d78",
      "backgroundColor": "#fdf8f5",
      "celebrationTheme": "pastel-rose",
      "visibleSections": {
        "welcome": true,
        "hero": true,
        "countdown": true,
        "gallery": true,
        "letter": true,
        "cake": true,
        "surprise": true,
        "footer": true
      }
    },
    "music": {
      "enabled": false,
      "configuredEnabled": false,
      "audioUrl": null,
      "title": "Birthday Melody"
    },
    "photos": [
      {
        "id": 1,
        "title": "Coffee Date",
        "description": "Our favorite rainy afternoon",
        "photoDate": "November 2025",
        "imageUrl": "/uploads/photos/abcd.jpg",
        "sortOrder": 1
      }
    ]
  }
}
```

### 3. Get Public Gallery Photos
`GET /api/public/photos`

**Response (`200`):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Coffee Date",
      "description": "Our favorite rainy afternoon",
      "photoDate": "November 2025",
      "imageUrl": "/uploads/photos/abcd.jpg",
      "sortOrder": 1
    }
  ]
}
```

### 4. Get Public Surprise Content
`GET /api/public/surprise`

### 5. Get Public Theme & Section Visibility
`GET /api/public/theme`

### 6. Get & Post Public Birthday Wishes
- `GET /api/public/wishes` — Returns approved birthday wishes.
- `POST /api/public/wishes` (Rate-limited: max 10 requests / 15 min per IP)
```json
{
  "authorName": "Kabir",
  "relation": "Best Friend",
  "message": "Happy Birthday! Wishing you the brightest year ahead!"
}
```
Response (`201`): returns `{ "wish": { ... }, "requiresApproval": false }`.

### 7. App Notifications & Synced Notes (Android App)
- `GET /api/public/notifications?sinceId=0` — Returns notifications sent from `/admin`.
- `GET /api/public/notes` — Returns synced birthday notes ordered by pinned + latest.
- `POST /api/public/notes` (`{ "title": "...", "content": "...", "colorTag": "rose", "isPinned": false, "authorLabel": "My Note" }`)
- `PUT /api/public/notes/:id`
- `DELETE /api/public/notes/:id`

---

## Admin Authentication & Protected Endpoints

### Authentication Modes
1. **Website (`/admin`)**: Uses an `HttpOnly` session cookie (`birthday_admin_session`) + `X-CSRF-Token` header on `POST`, `PUT`, `DELETE` requests.
2. **Future Admin Android Client (Optional)**: Pass `"clientType": "mobile"` on `POST /api/admin/login` to receive a Bearer token (`token`) and send `Authorization: Bearer <token>` on admin requests. **Never hardcode admin credentials inside the public birthday APK.**

### 1. Check Setup Status
`GET /api/admin/setup-status`  
Returns `{ "success": true, "data": { "hasAdmin": true } }`.

### 2. Admin Login
`POST /api/admin/login` (Rate-limited: max 10 requests / 15 min per IP)

**Request:**
```json
{
  "username": "admin",
  "password": "your-strong-password",
  "clientType": "web"
}
```

**Response (`200`):**
```json
{
  "success": true,
  "data": {
    "admin": { "id": 1, "username": "admin" },
    "csrfToken": "hex-token...",
    "expiresAt": "2026-12-25T14:50:00.000Z"
  }
}
```

### 3. Get Current Admin Session
`GET /api/admin/session`

### 4. Admin Logout
`POST /api/admin/logout`

### 5. Update Birthday Details & Footer
`PUT /api/admin/birthday`
```json
{
  "personName": "Ananya",
  "birthdayDate": "2027-01-07",
  "timezone": "Asia/Kolkata",
  "shortGreeting": "Happy Birthday!",
  "mainMessage": "Wishing you the brightest year ahead.",
  "senderName": "Rahul",
  "footerText": "Made with smiles.",
  "footerAuthor": "Rahul"
}
```

### 6. Profile Photo Upload / Delete
- `POST /api/admin/profile-photo` (`multipart/form-data`, field name: `photo`, max 5 MB, JPG/PNG/WebP/GIF)
- `DELETE /api/admin/profile-photo`

### 7. Update Personal Letter
`PUT /api/admin/letter`
```json
{
  "letterHeading": "A Note Written Just For You",
  "letterBody": "Dear Ananya,\n\nHappy Birthday!",
  "senderName": "Rahul"
}
```

### 8. Update Surprise Text & Photo
- `PUT /api/admin/surprise` (`{ "surpriseHeading": "...", "surpriseMessage": "..." }`)
- `POST /api/admin/surprise-photo` (`multipart/form-data`, field name: `photo`)
- `DELETE /api/admin/surprise-photo`

### 9. Update Theme & Section Visibility
`PUT /api/admin/theme`
```json
{
  "primaryColor": "#e06d78",
  "backgroundColor": "#fdf8f5",
  "celebrationTheme": "pastel-rose",
  "visibleSections": {
    "welcome": true,
    "hero": true,
    "countdown": true,
    "gallery": true,
    "letter": true,
    "cake": true,
    "surprise": true,
    "footer": true
  }
}
```

### 10. Manage Gallery Photos
- `GET /api/admin/photos`
- `POST /api/admin/photos` (`multipart/form-data` with fields: `photo`, `title`, `description`, `photoDate`)
- `PUT /api/admin/photos/:id` (`{ "title": "...", "description": "...", "photoDate": "..." }`)
- `PUT /api/admin/photos/reorder` (`{ "orderedIds": [3, 1, 2] }`)
- `DELETE /api/admin/photos/:id`

### 11. Manage Optional Music
- `POST /api/admin/music/upload` (`multipart/form-data` with fields: `audio`, `musicTitle`; max 15 MB, MP3/WAV/OGG/M4A)
- `POST /api/admin/music/builtin` — Activates the built-in royalty-free soft music-box MP3
- `PUT /api/admin/music/settings` (`{ "musicEnabled": true, "musicTitle": "Birthday Song", "musicAutoplayOnOpen": true, "musicVolume": 0.7 }`)
- `DELETE /api/admin/music`

### 12. Manage Scratch Card, Quiz, Wishes Moderation, Reasons Jar & Password
- `PUT /api/admin/scratch-card` (`{ "scratchTitle": "...", "scratchSubtitle": "...", "scratchReward": "..." }`)
- `GET /api/admin/quiz`, `POST /api/admin/quiz`, `PUT /api/admin/quiz/:id`, `DELETE /api/admin/quiz/:id`
- `POST /api/admin/reasons`, `DELETE /api/admin/reasons/:id`
- `GET /api/admin/wishes`, `PUT /api/admin/wishes/settings` (`{ "wishesRequireApproval": true }`), `PUT /api/admin/wishes/:id/approval` (`{ "isApproved": true }`), `DELETE /api/admin/wishes/:id`
- `PUT /api/admin/password` (`{ "currentPassword": "...", "newPassword": "..." }`)

### 13. Manage Dynamic Welcome/Cake Text, Animations & Custom GIF Stickers
- `PUT /api/admin/welcome-cake` (`{ "welcomeHeading": "...", "welcomeSubtitle": "...", "welcomeButtonText": "...", "enableRunawayNo": true, "cakeWishMessage": "..." }`)
- `PUT /api/admin/animations` (`{ "animationPreset": "kawaii-bounce", "ambientEffect": "stars-hearts" }`)
- `POST /api/admin/stickers/:slot` (`slot`: `welcome | hero | letter | cake | jar | gift`; `multipart/form-data` field `photo` supporting animated GIF, PNG, WebP, JPG)
- `DELETE /api/admin/stickers/:slot` (reverts slot back to default cute bear GIF)

### 14. Send Android App Notifications & Manage App Notes
- `GET /api/admin/notifications`, `POST /api/admin/notifications` (`{ "title": "...", "body": "...", "category": "birthday" }`), `DELETE /api/admin/notifications/:id`
- `GET /api/admin/notes`, `POST /api/admin/notes`, `PUT /api/admin/notes/:id`, `DELETE /api/admin/notes/:id`
