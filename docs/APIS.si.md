# Cytokine බ්‍රවුසර API ගිවිසුම්

> සිංහල පරිවර්තනය · [English](APIS.md)

තත්ත්වය: ධාවනය කර පරීක්ෂා කළ හැකි තාවකාලික මූලික ගිවිසුම `0.1.0-provisional.1`, 2026-12-05. මාර්ග 14ම හා event ප්‍රභේද හය දේශීය HTTP අනුකරණ සේවාවෙන් ක්‍රියාත්මක වන අතර ජනිත frontend validators/types ඒවා භාවිත කරයි. සැබෑ BFF එකඟතාව හා සැබෑ සේවා ගැළපීම තවමත් තහවුරු කර නැත. [ගිවිසුම් වැඩ ප්‍රවාහය](CONTRACT_WORKFLOW.si.md) සහ [ව්‍යුහ සැලැස්ම](Architecture.si.md) බලන්න.

## 1. යොමු මාර්ග සහ දත්ත ප්‍රවාහනය

පරීක්ෂා කළ OpenWebUI frontend එක `/api/v1/auths/signin`, `/api/v1/auths/`, `/api/v1/chats/`, `/api/v1/chats/new`, `/api/models` සහ `/api/chat/completions` භාවිත කරයි. එහි API මොඩියුල bearer tokens යවන අතර සමහර auth ඉල්ලීම් cookies ද යවයි. Cytokine සඳහා හිතාමතා කුඩා, cookie පමණක් භාවිත කරන බ්‍රවුසර ගිවිසුමක් නිර්වචනය කර ඇත. පහත මාර්ග OpenWebUI endpoints වෙනුවට සෘජුව යෙදිය හැකි ආදේශක නොවේ.

- බ්‍රවුසර මූලික මාර්ගය `/api/v1` ය. සංවර්ධනයේත් නිෂ්පාදනයේත් එය යෙදුමේ origin එකට සාපේක්ෂය.
- UTF-8 JSON, `snake_case` fields, අභ්‍යන්තර ව්‍යුහය උපකල්පනය නොකළ යුතු string ID සහ ISO 8601 UTC වේලා භාවිත කරන්න. උදාහරණ ID UUID ලෙස පෙනුණත් client එකට ඒවායේ ව්‍යුහය පිළිබඳ උපකල්පන කිරීමට අවසර නැත.
- ඉල්ලීම් සමඟ `credentials: 'include'` යවන්න. බ්‍රවුසරයේ `Authorization` header එකක් හෝ කියවිය හැකි සත්‍යාපන token එකක් අවශ්‍ය නැත.
- JSON වෙනස්කම් සඳහා `Content-Type: application/json` සහ `X-CSRF-Token` අවශ්‍යය. රහස් හෝ tokens URL තුළ නොතබන්න.
- පුද්ගලික ප්‍රතිචාර `Cache-Control: no-store` භාවිත කරයි. සහාය සඳහා `X-Request-ID` ලබාදෙන්න; සංවේදී දෝෂ විස්තර ඉවත් කරන්න.
- අදාළ සෑම මාර්ගයකම සැසි, tenant/හිමිකරු, මාදිලි හා සම්පත් අවසර server මඟින් පරීක්ෂා කරයි. සම්පත් අනුමාන කර සොයාගැනීම වැළැක්වීමට, වෙනත් හිමිකරුවෙකුගේ හෝ නොපවතින සම්පතකට 404 දෙන්න.

## 2. Endpoint ලැයිස්තුව

මෙම වගුවේ සියලු මාර්ග `/api/v1` ට සාපේක්ෂය. v0.1 හි සම්පත් හිමිකරුට පමණක් ප්‍රවේශය ඇත. සාමාජිකත්වය මත ප්‍රවේශය පසුව නිකුත් කරන sharing ගිවිසුමකට වෙන් කර ඇත.

| ක්‍රමය | මාර්ගය                                           | ප්‍රවේශය             | සාර්ථක ප්‍රතිඵලය | අරමුණ                                            |
| ----- | ----------------------------------------------- | ------------------- | ------------- | ----------------------------------------------- |
| GET   | `/auth/csrf`                                    | නිර්නාමික හෝ සත්‍යාපිත   | 200           | අවශ්‍ය නම් pre-login පසුබිම සාදා CSRF token ලබාදීම   |
| POST  | `/auth/login`                                   | Pre-login CSRF පසුබිම | 200           | Username/password සත්‍යාපනය කර සැසිය අලුත් කිරීම      |
| GET   | `/auth/session`                                 | සත්‍යාපිත             | 200           | පරිශීලක අනන්‍යතාව, කල් ඉකුත්වීම හා CSRF token යළි ලබාදීම |
| POST  | `/auth/logout`                                  | තිබේ නම් සැසිය + CSRF  | 204           | වත්මන් සැසිය අවලංගු කර cookie කල් ඉකුත් කිරීම            |
| GET   | `/models`                                       | සත්‍යාපිත             | 200           | අවසර ඇති, බ්‍රවුසරයට භාවිත කළ හැකි මාදිලි දැක්වීම        |
| GET   | `/chats?limit=30&cursor=...&q=...`              | සත්‍යාපිත             | 200           | පිටුගත මාතෘකා සෙවීම සහ සංවාද ඉතිහාසය                |
| POST  | `/chats`                                        | සත්‍යාපිත + CSRF      | 201           | සුරැකි සංවාදයක් සෑදීම                               |
| GET   | `/chats/{chat_id}`                              | හිමිකරු                | 200           | Chat පාරදත්ත හා active run ID ලබාගැනීම            |
| PATCH | `/chats/{chat_id}`                              | හිමිකරු + CSRF         | 200           | පසුව යවන වට සඳහා මාදිලිය වෙනස් කිරීම                  |
| GET   | `/chats/{chat_id}/messages?limit=50&before=...` | හිමිකරු                | 200           | අලුත්ම හෝ පැරණි පණිවිඩ පිටුව ලබාගැනීම                   |
| POST  | `/chats/{chat_id}/messages`                     | හිමිකරු + CSRF         | 202           | වටයක් සුරැකීම සහ generation සැලසුම් කිරීම              |
| GET   | `/runs/{run_id}`                                | හිමිකරු                | 200           | පිළිගත යුතු නිල run තත්ත්වය ලබාගැනීම                    |
| GET   | `/runs/{run_id}/events?after=0`                 | හිමිකරු                | 200 stream    | SSE events වෙත සම්බන්ධ වීම හෝ නැවත ලබාගැනීම         |
| POST  | `/runs/{run_id}/cancel`                         | හිමිකරු + CSRF         | 202           | අවලංගු කිරීම ඉල්ලීම හෝ පවතින අවසන් ප්‍රතිඵලය ලබාදීම       |

Signup, password reset, chat sharing, archive/delete/rename, file upload, retrieval හා approvals v0.1 ට ඇතුළත් නොවේ. ඒවා ක්‍රියාකරන UI පාලන ලෙස නොපෙන්විය යුතුය.

## 3. Cookie සැසිය සහ CSRF

නිෂ්පාදන සැසි cookie එක:

```http
Set-Cookie: __Host-cytokine_session=<opaque-id>; Path=/; HttpOnly; Secure; SameSite=Lax
```

`Domain` නොයොදන්න. සැසි වාර්තාව server මත තබන්න. සත්‍යාපනය හා වරප්‍රසාද වෙනස් වීමෙන් පසු අනුමාන කළ නොහැකි නව ID එකක් නිකුත් කරන්න. මුල් ප්‍රතිපත්තිය: මිනිත්තු 30ක අක්‍රිය සීමාවක් සහ පැය අටක නිරපේක්ෂ උපරිම කාලයක් BFF බලාත්මක කරයි. එම උපරිම කාලය තුළ පරිශීලක ක්‍රියාකාරිත්වය අක්‍රිය සීමාව අලුත් කළ හැක; පසුබිම් polling හා SSE heartbeat එය අලුත් නොකරයි. ප්‍රතිචාරයේ බලපැවැත්වෙන කල් ඉකුත්වීම් ඇත. මේවා සැලසුමේ defaults මිස පවතින වින්‍යාසයක් බවට ප්‍රකාශ නොවේ.

HTTP localhost සඳහා පමණක් අනුකරණ සේවාව `Secure` නොමැති `cytokine_session` භාවිත කරයි. `HttpOnly`, `SameSite=Lax` සහ `Path=/` රඳවන්න. නිෂ්පාදන ආරම්භය එම සංවර්ධන වින්‍යාසය ප්‍රතික්ෂේප කළ යුතුය. නිකුතුවට පෙර නිෂ්පාදන cookie එක HTTPS මත පරීක්ෂා කරන්න.

### පිවිසුම් අනුපිළිවෙළ

1. `GET /auth/csrf` මඟින් `{ "csrf_token": "<token>" }` ලැබේ. වලංගු සැසි පසුබිමක් නැතිනම් server කෙටි කාලීන නිර්නාමික සැසි cookie එකක් සකසයි. සත්‍යාපිත සැසියක් තිබේ නම් එය පවත්වා ගනී.
2. `POST /auth/login` එම token එක `X-CSRF-Token` තුළ පහත දත්ත සමඟ යවයි:

   ```json
   { "username": "analyst", "password": "<user-entered-password>" }
   ```

3. Server අවසර ලත් request origin හා token පරීක්ෂා කර, පිවිසුම් තොරතුරු සත්‍යාපනය කර, නිර්නාමික/පෙර පසුබිම අවලංගු කර, සැසි හා CSRF ID අලුත් කර පහත ප්‍රතිචාරය දෙයි:

   ```json
   {
     "user": { "id": "usr-01", "username": "analyst", "display_name": "Analyst" },
     "csrf_token": "<rotated-token>",
     "idle_expires_at": "2026-12-04T19:30:00Z",
     "absolute_expires_at": "2026-12-05T03:00:00Z"
   }
   ```

සත්‍යාපිත සැසියක් සඳහා `GET /auth/session` එම ආකෘතියම ලබාදෙයි; නැතිනම් 401 දෙයි. CSRF token මතකයේ තබන්න. සත්‍යාපන රහස් හා සැසි ID JSON ප්‍රතිචාර, බ්‍රවුසර ගබඩාව, analytics හෝ logs තුළ කිසිවිටෙක නොපෙන්වන්න. CSRF token එක සත්‍යාපන රහසක් නොවේ.

Username පිවිසුම අවශ්‍යය; OpenWebUI හි email field එක රහසේ ආදේශ නොකරන්න. Username දෙපස හිස් අවකාශ ඉවත් කර, මුරපදයේ bytes හරියටම රඳවන්න. Username සාමාන්‍යකරණය හා ගිණුම් සැපයීමේ ප්‍රතිපත්තිය backend සතු විය යුතුය. v0.1 හි ස්වයං ලියාපදිංචිය අක්‍රිය කරන්න. Backend පිළිගත් password hashing/සත්‍යාපන මෙවලම් හා login rate limits භාවිත කරයි; frontend hashing හෝ පරිශීලක දත්ත ගබඩාවක් ක්‍රියාත්මක නොකරයි.

Login/logout ඇතුළු සෑම වෙනස්කමක්ම අවසර ලත් `Origin` සහ වත්මන් පසුබිමට බැඳුණු synchronizer CSRF token පරීක්ෂා කරයි. බ්‍රවුසර mutation මාර්ගවල අතුරුදහන්/විශ්වාස නොකළ origins ප්‍රතික්ෂේප කරන්න. බ්‍රවුසරයෙන් පිටත ව්‍යතිරේක සඳහා වෙනම service සත්‍යාපන ප්‍රතිපත්තියක් අවශ්‍යය. JSON අනිවාර්ය කර wildcard credentialed CORS සක්‍රිය නොකරන්න. සැසියක් නැති හෝ කල් ඉකුත් අවස්ථාවක origin පරීක්ෂාවෙන් පසු logout සඳහා 204 දිය හැක. වලංගු සැසියකට එහි CSRF token අවශ්‍යය. සාර්ථක logout එකක් ගැළපෙන නම/path හා `Max-Age=0` සමඟ cookie මකා server වාර්තාව අවලංගු කරයි.

SameSite අමතර ආරක්ෂාවකි; CSRF පරීක්ෂාව වෙනුවට එය භාවිත කළ නොහැක. [OWASP CSRF උපදෙස්](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) බලන්න.

`CSRF_INVALID` ලැබුණු විට වත්මන් සැසිය/token අලුත් කර නැවත උත්සාහ කිරීමට පරිශීලකයාට දන්වන්න; වටයක් රහසේ නැවත යවන්න එපා. 401 දී පරිශීලක state හා subscriptions මකන්න. Logout සඳහා server වෙත ළඟා විය නොහැකි නම්, පිටවීම තහවුරු කළ නොහැකි බව දන්වා retry දෙන්න.

## 4. මාදිලි

`GET /models`:

```json
{
  "items": [
    {
      "id": "qwen3-coder",
      "name": "Qwen3 Coder",
      "provider": "Cytokine",
      "available": true,
      "context_window": 8192,
      "capabilities": { "chat": true, "streaming": true }
    }
  ],
  "default_model_id": "qwen3-coder"
}
```

ඉහත alias එක අසල්වැසි සේවාවේ README මත පදනම් වූ උදාහරණයකි; ධාවන කාලයේ සේවාවෙන් ලැබෙන නාමාවලිය නිල වේ. නොදන්නා විට `context_window` null විය හැක. `default_model_id` null විය හැක; නැතිනම් එය අවසර ඇති, ලබාගත හැකි item එකකට යොමු විය යුතුය. අභ්‍යන්තර endpoint, පිවිසුම් රහස් හෝ අවසර නැති model පාරදත්ත නොදෙන්න.

වලංගු නම් සුරැකි chat මාදිලිය තෝරන්න. නව chat එකකට වලංගු server default එකක් යොදන්න. දෙකම නැතිනම් පැහැදිලි තේරීමක් අවශ්‍ය කරන්න. ලබාගත නොහැකි සුරැකි මාදිලියක්, පරිශීලකයා වෙනත් එකක් තෝරන තෙක් එසේම පෙන්වන්න; රහසේ මාරු නොකරන්න. නාමාවලිය හිස් හෝ දෝෂ සහිත නම් යැවීම අක්‍රිය කර නැවත යථා තත්ත්වයට පත් කළ හැකි පැහැදිලි කිරීමක් දෙන්න.

ඉදිරිපත් කිරීමේදී BFF මාදිලිය නැවත පරීක්ෂා කරයි. එහි නිශ්චිත ID එක run සහ සහායක පණිවිඩයේ සුරකින්න. එම chat එකේ active run අතර selector එක අක්‍රියය. එක් මාදිලියක් පමණක් ඇති පරිසරයකද ක්‍රියා කළ යුතුය; සැසඳීම පසුවට කල් දමා ඇත.

## 5. සංවාද සහ පණිවිඩ

### පාරදත්ත සහ ලැයිස්තු පිටුගත කිරීම

Chat සඳහා නියමිත පාරදත්ත:

```json
{
  "id": "chat-01",
  "title": "New chat",
  "model_id": "qwen3-coder",
  "version": 1,
  "active_run_id": null,
  "created_at": "2026-12-04T19:00:00Z",
  "updated_at": "2026-12-04T19:00:00Z"
}
```

ලැයිස්තු ප්‍රතිචාරය `{ "items": [<chat metadata>], "next_cursor": null }` ය. `limit` පෙරනිමිය 30, උපරිමය 100 ය. `q` දෙපස හිස් අවකාශ ඉවත් කළ විකල්ප මාතෘකා උපපෙළකි; උපරිම අක්ෂර 100කි. ප්‍රතිඵල `updated_at DESC, id DESC` අනුව පෙළගැසේ. Cursor අභ්‍යන්තර ව්‍යුහය මත අර්ථ නොදමන්න; ඒවා වත්මන් query එකට සීමිතය. යාවත්කාලීන නිසා chats පිටු අතර මාරු විය හැකි බැවින් ID අනුපිටපත් ඉවත් කර දේශීය වෙනස්කමකට පසු මුල් පිටුවෙන් refresh කරන්න. මාතෘකා සෙවුම් 250 ms කින් debounce කර පැරණි ප්‍රතිචාර ඉවත දමන්න.

`POST /chats` සඳහා `Idempotency-Key` සහ `{ "model_id": "qwen3-coder" }` අවශ්‍යය; 201 සමඟ chat පාරදත්ත දෙන්න. Frontend chat එක සාදන්නේ මුල් send අවස්ථාවේ පමණි. Backend මුල් පරිශීලක පණිවිඩයෙන් නැවත එකම ප්‍රතිඵලය දෙන මාතෘකාවක් සකසයි; උපරිමය අක්ෂර 80කි. ස්වයංක්‍රීය model-generated මාතෘකා පසුවට කල් දමා ඇත.

`PATCH /chats/{id}` මඟින් `{ "model_id": "replacement-id", "expected_version": 1 }` පිළිගෙන යාවත්කාලීන පාරදත්ත දෙයි. Model අවසර පරීක්ෂා කර active run හෝ version නොගැළපීමකට 409 දෙයි. හිමිකාරිත්ව හෝ ඉතිහාස fields ලිවිය නොහැක.

### පණිවිඩ පිටු

`GET /chats/{id}/messages` මඟින් `{ "items": [<message>], "next_before": null }` ලැබේ. පෙරනිමි පිටු ප්‍රමාණය 50, උපරිමය 100 ය. `before` නැතිනම් අලුත්ම පිටුව ලබාදෙන්න. එක් පිටුවක් තුළ පණිවිඩ `sequence` වැඩිවන අනුපිළිවෙළින් ඇත. `next_before` වහාම පෙර පැරණි පිටුව ඉල්ලයි. ලැයිස්තුවේ මුලට පණිවිඩ එක් කරන විට අනුපිටපත් ඉවත් කර කියවන්නාගේ scroll පිහිටීම රඳවන්න.

පණිවිඩයක නියමිත fields:

| ක්ෂේත්‍රය                     | අර්ථය                                                                                           |
| --------------------------- | ---------------------------------------------------------------------------------------------- |
| `id`, `chat_id`, `sequence` | ස්ථාවර අනන්‍යතාව සහ chat එක තුළ server ලබාදෙන අනුපිළිවෙළ                                             |
| `client_message_id`         | පරිශීලක පණිවිඩය ගැළපීමට client ජනනය කළ UUID; සහායක පණිවිඩවල null                                      |
| `role`                      | v0.1 බ්‍රවුසර ගිවිසුමේ `user` හෝ `assistant`                                                        |
| `content`                   | සාමාන්‍ය පෙළ හෝ සීමා කළ Markdown; විශ්වාස කළ හැකි executable HTML නොවේ                              |
| `status`                    | `pending`, `streaming`, `complete`, `failed` හෝ `cancelled`; භාරගත් පසු පරිශීලක පණිවිඩ `complete` වේ |
| `model_id`, `run_id`        | සහායක පණිවිඩයේ නොවෙනස් generation පාරදත්ත; පරිශීලක පණිවිඩවල null                                       |
| `last_event_seq`            | සහායක snapshot watermark: මේ අංකය දක්වා සියලු සිදුවීම් එහි content/status තුළ අඩංගුය; පරිශීලක පණිවිඩවල null  |
| `created_at`, `updated_at`  | UTC වේලා සටහන්                                                                                  |

අභ්‍යන්තර system prompts/tool messages පරිශීලකයාට සංස්කරණය කළ හැකි සංවාද පණිවිඩ ලෙස හෙළි නොකරයි.

### පණිවිඩ වටයක් ඉදිරිපත් කිරීම

```http
POST /api/v1/chats/chat-01/messages
Content-Type: application/json
X-CSRF-Token: <current-token>
Idempotency-Key: <uuid-for-this-submission>
```

```json
{
  "client_message_id": "71ea4200-e494-400c-a89b-0e87bd5bbf73",
  "content": "Explain the architecture of this application.",
  "model_id": "qwen3-coder",
  "expected_version": 1
}
```

හිස් අවකාශ පමණක් ඇති content ප්‍රතික්ෂේප කරන්න. මුල් පෙළ සීමාව අක්ෂර 32,000කි. Server token/context සීමා වෙනම යොදා, සංවාද ඉතිහාසය රහසේ ඉවත් කරනවා වෙනුවට 422 `CONTEXT_LIMIT` දෙන්න. Content හි හිස් අවකාශ නොවන පෙළ තිබේදැයි පරීක්ෂා කිරීම හැර, භාරගත් පණිවිඩයේ දෙපස හිස් අවකාශ ඉවත් කිරීම හෝ වෙනස් කිරීම නොකරන්න.

සාර්ථක 202 ප්‍රතිචාරය `{ "chat": <updated metadata>, "user_message": <message>, "assistant_message": <pending message>, "run": <run snapshot> }` ය. තෝරාගත් මාදිලිය සුරැකි chat මාදිලියට ගැළපිය යුතුය. පැරණි තේරීමකට 409 `CHAT_VERSION_CONFLICT` ලැබේ. පරිශීලක පණිවිඩය, සහායක placeholder, queued run සහ dispatch අභිප්‍රාය atomic ලෙස සුරැකිය යුතුය. Queue භාරදීම ස්ථාවර run අනන්‍යතා හා duplicate-delivery ආරක්ෂණ භාවිත කරයි.

Backend සුරැකි, අවසර ලත් පණිවිඩ හා server ප්‍රතිපත්තියෙන් model context සකසයි. බ්‍රවුසරයෙන් එවන owner, system prompt, අභිමත provider URL හෝ ආදේශක ඉතිහාසය request JSON මඟින් නොපිළිගන්න. එක් chat එකකට අවසන් නොවූ run එකකට පමණක් ඉඩ දෙන්න. තරගකාරී submissions තවත් වටයක් එක් නොකර 409 `RUN_ACTIVE` ලබාදිය යුතුය.

භාරගත් පරිශීලක/model වෙනස්කම් සහ අවසන් run යාවත්කාලීනවලදී chat version වැඩිවේ; සෑම token එකකදීම නොවේ. Version ගැටුමකින් පසු දත්ත නැවත ලබාගෙන, නැවත ඉදිරිපත් කිරීමට පරිශීලක තහවුරු කිරීම අවශ්‍ය කරන්න.

## 6. Idempotency සහ තහවුරු නොවූ ප්‍රතිඵල

Chat සෑදීම හා පණිවිඩ වටයක් ඉදිරිපත් කිරීම සඳහා `Idempotency-Key` අවශ්‍ය කරන්න. වාර්තා සත්‍යාපිත පරිශීලකයා, route/resource සහ key අනුව වෙන් කරන්න. එක් එක් වාර්තාව request-body hash එකට බැඳ අවම පැය 24ක් රඳවන්න. එම ඉල්ලීම නැවත යැවීමෙන් වෙනත් chat, message හෝ run එකක් නොසාදා මුල් status හා ප්‍රතිඵලයම ලබාදෙයි. එම key එක වෙනස් content සමඟ භාවිත කිරීම 409 `IDEMPOTENCY_CONFLICT` ලබාදෙයි. ඉල්ලුම්කරු සත්‍යාපනය කර අවසර පරීක්ෂා කළ පසු, වත්මන් chat version හෝ active-run ගැටුම් පරීක්ෂා කිරීමට පෙර පවතින idempotency වාර්තාව සොයන්න. භාරගත් ඉල්ලීමක නොවෙනස් retry එක තවමත් සාර්ථක විය යුතුය.

UI එක ජාලයට යැවීමට පෙර keys සාදා එම ක්‍රියාවේ retry අතරතුර ඒවාම රඳවයි. Timeout එකක් ප්‍රතික්ෂේප වීමේ සාක්ෂියක් නොවේ. එකම key සමඟ නොවෙනස් ඉල්ලීම නැවත යවන්න, නැතිනම් server state සමඟ ගළපන්න. අවසන් අසමත් වීමකට පසු පරිශීලකයා ඉල්ලන නව වටයකට නව key හා message ID භාවිත කරන්න. නැවත සම්බන්ධ වීමෙන් හෝ සත්‍යාපනයෙන් පසු ස්වයංක්‍රීයව generation නැවත නොකරන්න.

## 7. ධාවන සහ සිදුවීම් ප්‍රවාහය

Run snapshot එක:

```json
{
  "id": "run-01",
  "chat_id": "chat-01",
  "assistant_message_id": "msg-02",
  "model_id": "qwen3-coder",
  "status": "queued",
  "last_event_seq": 0,
  "error": null,
  "created_at": "2026-12-04T19:00:01Z",
  "updated_at": "2026-12-04T19:00:01Z"
}
```

තත්ත්ව: `queued`, `running`, `cancelling`, `completed`, `failed`, `cancelled`. අවසාන තුන අවසන් තත්ත්ව වේ. මුල් backend run කාල සීමාව තත්පර 120කි. Timeout එකක් `RUN_TIMEOUT` සහිතව ස්ථිරව සුරැකි failed run එකක් බවට පත් වේ. නිකුතුවට පෙර සැබෑ මාදිලිය සමඟ ධාරිතාව හා කාල සීමාවේ හැසිරීම තහවුරු කරන්න.

### SSE හුවමාරු ආකෘතිය

`Accept: text/event-stream` සමඟ fetch භාවිත කර `GET /runs/{id}/events?after=0` වෙත සම්බන්ධ වන්න. ප්‍රතිචාර headers තුළ `Content-Type: text/event-stream` හා `Cache-Control: no-store` ඇත; edge buffering අක්‍රියය. UTF-8 සහ සාමාන්‍ය හිස් පේළි frame සීමා භාවිත කරන්න. HTTP කියවීමේ එක් කොටසක් event එකක් නොවේ. `: heartbeat` වැනි comments තත්පර 15කට වරක් එවිය හැක. මෙය [MDN හි SSE framing විස්තරය](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events) අනුගමනය කරයි.

```text
id: 1
event: run.started
data: {"run_id":"run-01","seq":1,"type":"run.started"}

id: 2
event: message.delta
data: {"run_id":"run-01","seq":2,"type":"message.delta","message_id":"msg-02","delta":"Cytokine "}

id: 3
event: message.completed
data: {"run_id":"run-01","seq":3,"type":"message.completed","message_id":"msg-02","content":"Cytokine separates presentation from execution."}

id: 4
event: run.completed
data: {"run_id":"run-01","seq":4,"type":"run.completed","message_id":"msg-02","chat_version":3}

```

සෑම event එකකම පොදු `run_id`, integer `seq` සහ `type` fields ඇත. SSE `id`, `seq` ට සමානය; `event`, `type` ට සමානය. එක් run එකක් තුළ අනුක්‍රම අංක අඛණ්ඩව සහ තදින් වැඩි වේ. පළ කිරීමට පෙර event එක, එයින් සෑදෙන message/run වෙනස්කම් සහ සහායක පණිවිඩයේ `last_event_seq` watermark එක එකම atomic ගනුදෙනුවකින් සුරකින්න. පෙළ නොවන හා අවසන් events ද මෙයට අයත්ය. නව placeholder එකේ watermark ශූන්‍යය.

| සිදුවීම                | අමතර fields                              | Client හැසිරීම                                      |
| ------------------- | ---------------------------------------- | ------------------------------------------------- |
| `run.started`       | නැත                                      | ජනනය කරමින් ඇති තත්ත්වය පෙන්වන්න                         |
| `message.delta`     | `message_id`, `delta` string             | ගැළපෙන සහායක පණිවිඩයට එක් වරක් පමණක් එකතු කරන්න          |
| `message.completed` | `message_id`, සම්පූර්ණ `content`            | එකතු කළ පෙළ වෙනුවට සුරැකි නිල content යොදන්න            |
| `run.completed`     | `message_id`, `chat_version`             | අවසන් බව සලකුණු කර chat/message snapshots සමඟ ගළපන්න  |
| `run.failed`        | `message_id`, `error: { code, message }` | අර්ධ පෙළ රඳවා අසමත් බව පෙන්වා snapshots සමඟ ගළපන්න    |
| `run.cancelled`     | `message_id`, `chat_version`             | අර්ධ පෙළ රඳවා අවලංගු බව සලකුණු කර snapshots සමඟ ගළපන්න |

අවලංගු/අසමත් run එකක අවසන් event නිකුත් කිරීමට පෙර, සහායක පණිවිඩය ගැළපෙන අවසන් status සමඟ සුරැකිය යුතුය. සම්පූර්ණ වීමේදී `message.completed` ට පෙර සම්පූර්ණ සහායක content සුරකින්න; `run.completed` ට පෙර අවසන් run status සුරකින්න. එක් අවසන් run ප්‍රතිඵලයක් පමණක් නිකුත් කරන්න. අවසන් event එක නිරීක්ෂණය කළ නොහැකි වුවත් අවසන් snapshot එක නිල ප්‍රතිඵලය වේ.

### නැවත ලබාගැනීම සහ ප්‍රතිසාධනය

- මුලින් state ලබාගන්නා විට හෝ snapshot ප්‍රතිසාධනයේදී, දේශීය සහායක content/status වෙනුවට message snapshot යොදා එම පණිවිඩයේ `last_event_seq` ට පසුව සම්බන්ධ වන්න. අර්ධ message snapshot එකක් සමඟ ශූන්‍යයේ සිට replay නොකරන්න. වෙනම ලබාගත් run එකේ වඩා අලුත් watermark එකක් භාවිත කර events මඟ නොහරින්න.
- සාමාන්‍ය reconnect එකකදී අවසන් වරට දේශීයව යෙදූ අනුක්‍රමයට පසුව `after` හෝ `Last-Event-ID` මඟින් සම්බන්ධ වන්න. දෙකම යවන්නේ නම් ඒවා සමාන විය යුතුය. වැරදි/ඍණ/අනාගත cursors සඳහා 400 `INVALID_EVENT_CURSOR` දෙන්න.
- එම අනුක්‍රමයට පසු රඳවා ඇති සියලු events replay කර, හිඩැසක් නොමැතිව සජීවී ප්‍රවාහයට මාරු වන්න. Reconnect විට අනුපිටපත් ලැබිය හැක; ඒවා නොසලකා හරින්න. අනුක්‍රම හිඩැසක් තිබේ නම් අවසන් අඛණ්ඩ event එකෙන් යළි සම්බන්ධ විය යුතුය.
- සුළු අහඹු කාල වෙනසක් සමඟ තත්පර 1, 2, 4, 8 සහ 16 දී නැවත සම්බන්ධ වී, අසමත් වීම් පහකට පසු නවතන්න. අතින් retry කිරීම දෙන්න. Run අවසන් නොවූ අතර SSE නොලැබේ නම් තත්පර දෙකකට වරක් `GET /runs/{id}` විමසන්න. සුරැකි අර්ධ/අවසන් ප්‍රතිදානය හා watermark ලබාගැනීමට අලුත්ම message පිටුව refresh කරන්න. නව run එකක් ආරම්භ නොකරන්න.
- Active-run events රඳවන්න; අවසන් වූ පසු අවම පැය 24ක් events රඳවන්න. වඩා පැරණි cursor එකකට 410 `EVENTS_EXPIRED` ලැබේ. Run සහ message පිටුව නැවත ලබාගෙන සුරැකි අර්ධ/අවසන් content පෙන්වන්න. තවමත් active නම් status polling භාවිත කරන්න.
- අවසන් event නොමැති පිරිසිදු EOF එකක් බිඳවැටීමකි. Run snapshot ලබාගන්න; සම්බන්ධතාව වැසීමෙන් සාර්ථකත්වය උපකල්පනය නොකරන්න. අවසන් වූ stream එකක් ඉතිරි events replay කර වසා දමයි.
- මුල් subscription එකට අවසර පරීක්ෂා කර, අවම වශයෙන් තත්පර 15කට වරක් සැසි/අවසර නැවත තහවුරු කරන්න. Expiry/revocation subscriber වසා දමයි; reconnect එකට 401/404 ලැබේ. සැසිය කල් ඉකුත්වීමෙන් වෙනත් අයෙකුගේ run අවලංගු කිරීමට අවසර නොලැබේ.
- සංචාලනයේදී හෝ logout දී subscription එක නවතා දැමීමෙන් reader වෙන් වේ. භාරගත් වැඩ server මත දිගටම ධාවනය විය හැක; පරිශීලකයා නැවත පිවිසුණු පසු snapshots වෙතින් ඒවා ලබාගනී.

කොටස් වශයෙන් UTF-8 විග්‍රහය, CRLF/LF, පේළි කිහිපයක `data`, comments, payload වලංගුකරණය හා සීමා කළ frame buffer ක්‍රියාත්මක කරන්න. විශාල frame එකක් හෝ වැරදි known event එකක් protocol දෝෂයකි; පෙළ රහසේ ඉවත් නොකර snapshot මඟින් යථා තත්ත්වයට පත් කරන්න. අනාගත නොදන්නා event type එකක් එහි අනුක්‍රමය සටහන් කළ පසු නොසලකා හැරිය හැක; දන්නා event schema තවමත් වලංගු විය යුතුය. Parser එක model ජනනය කළ content ක්‍රියාත්මක නොකළ යුතුය.

### අවලංගු කිරීම

`POST /runs/{id}/cancel` සඳහා JSON `{}` හා CSRF අවශ්‍යය. `{ "run": <snapshot> }` සමඟ 202 දෙන්න; නැවත නැවත cancel කිරීම ආරක්ෂිතය. Queued/running run එකක් `cancelling` වෙත ගොස්, worker `cancelled` සුරකියි. සම්පූර්ණ වීම දැනටමත් සිදුවී නම් එම අවසන් snapshot එක නොවෙනස්ව දෙන්න. අවසන් snapshot/event ලැබෙන තෙක් UI එක stopping පෙන්වයි. `AbortController.abort()` server අවලංගු කිරීමක් ලෙස කිසිවිටෙක නොසලකන්න.

## 8. දෝෂ සහ client ප්‍රතිපත්තිය

```json
{
  "error": {
    "code": "MODEL_UNAVAILABLE",
    "message": "This model is temporarily unavailable.",
    "request_id": "req-01",
    "retryable": true
  }
}
```

| HTTP    | උදාහරණ codes                                                        | අවශ්‍ය හැසිරීම                                                                    |
| ------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| 400     | `INVALID_REQUEST`, `INVALID_EVENT_CURSOR`                           | ආරක්ෂිත වලංගුකරණ/protocol දෝෂයක් පෙන්වන්න                                            |
| 401     | `AUTH_REQUIRED`, `INVALID_CREDENTIALS`, `SESSION_EXPIRED`           | Sign-in දෝෂ form එකේ තබන්න; ආරක්ෂිත දත්ත ප්‍රවේශය අසමත් වුවහොත් සැසි state මකන්න         |
| 403     | `CSRF_INVALID`, `MODEL_FORBIDDEN`                                   | CSRF අලුත් කරන්න හෝ ක්‍රියාවට අවසර නැති බව පැහැදිලි කරන්න; වෙනස්කම් ස්වයංක්‍රීයව නැවත නොකරන්න |
| 404     | `RESOURCE_NOT_FOUND`                                                | වෙනත් පරිශීලක දත්ත හෙළි නොකර chat/run ලබාගත නොහැකි බව පෙන්වන්න                         |
| 409     | `RUN_ACTIVE`, `CHAT_VERSION_CONFLICT`, `IDEMPOTENCY_CONFLICT`       | State ගළපා, දැනුවත් retry එකක් අවශ්‍ය කරන්න                                         |
| 410     | `EVENTS_EXPIRED`                                                    | Snapshots වෙතින් යළි ලබාගන්න                                                       |
| 422     | `VALIDATION_ERROR`, `CONTEXT_LIMIT`                                 | කෙටුම්පත රඳවා නිවැරදි කළ හැකි input/context උපදෙස් දෙන්න                              |
| 429     | `RATE_LIMITED`                                                      | `Retry-After` පිළිපදින්න; වේගවත් නැවත submissions වළක්වන්න                            |
| 502/503 | `INFERENCE_UNAVAILABLE`, `MODEL_UNAVAILABLE`, `SERVICE_UNAVAILABLE` | State රඳවා retry ක්‍රියාවක් දෙන්න                                                  |

SSE headers යැවීමට පෙර දෝෂ HTTP JSON ලෙස ලබාදෙයි. Streaming ආරම්භ වූ පසු generation අසමත් වීම් ස්ථිරව සුරැකි `run.failed` events භාවිත කරයි. කල් ඉකුත් subscriber එකක් විසන්ධි කරයි. දෝෂ body තුළ provider ප්‍රතිචාර, stack traces, පිවිසුම් රහස් හෝ prompts හෙළි නොකරන්න. ගිණුම තිබුණත් නැතත් login දෝෂයට පොදු පණිවිඩයක් භාවිත කරන්න.

## 9. Backend adapters සහ අනාගත ගිවිසුම්

BFF/runtime model adapter එකට අනුමත catalog ID සහ සුරැකි context, පුද්ගලික vLLM හෝ එකඟ gateway එකක් සඳහා OpenAI-compatible request එකකට පරිවර්තනය කළ හැක. Discovery, model aliases, stream deltas, cancel, සීමා හා දෝෂ පරිවර්තනය integration tests මඟින් තහවුරු කරන්න. vLLM පමණක් පරිශීලක සැසි හෝ chat දත්ත සුරැකීම සපයන්නේ නැත.

අනාගත knowledge/upload/citation/run-approval API සංකල්පමය ලෙස [RAG_DESIGN](RAG_DESIGN.si.md) හි ඇත. ඒවා මෙම v0.1 ගිවිසුමට ඇතුළත් නොවේ. එම හැකියාවන් සක්‍රිය කිරීමට පෙර අනුවාදගත schema සහ අවසර පරීක්ෂණ එක් කරන්න.

B00 මඟින් මෙම ගිවිසුම් `contracts/openapi.yaml` සහ event JSON schema තුළ නිර්වචනය කරනු ඇත. ඒවා හඳුන්වා මෙම ලේඛනයට ගැළපීම පරීක්ෂා කරන තෙක්, යෝජිත සත්‍ය මූලාශ්‍රය මෙම ලේඛනයයි. ගිවිසුම් වෙනස්කම් සමඟ schema, mocks, ඒවා භාවිත කරන කේත සහ පිළිගැනීමේ පරීක්ෂණ එකට යාවත්කාලීන කළ යුතුය.
