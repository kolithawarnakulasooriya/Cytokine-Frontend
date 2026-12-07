# Cytokine Frontend ක්‍රියාත්මක කිරීමේ කාර්යයන්

> සිංහල පරිවර්තනය · [English](TASKS.md)

තත්ත්වය: දේශීය පළමු අදියර ක්‍රියාත්මක කිරීම, 2026-12-05. Frontend/ආදර්ශන වැඩ සඳහා නිරීක්ෂණය කළ පරීක්ෂණ ඇත. සැබෑ B01–B05 ඒකාබද්ධ කිරීම හා නිකුතුව ඉදිරියට ගෙන යෑම තවමත් ඉතිරිය. සලකුණු කළ roadmap අයිතම දේශීය ක්‍රියාත්මක කිරීමට පමණක් අදාළය. [විස්තරාත්මක කාර්ය සටහන](../specs/001-initialize-frontend/tasks.md) සහ [සාක්ෂි වගුව](../specs/001-initialize-frontend/validation/acceptance.md) බලන්න.

Spec Kit ධාවන පිරික්සුම් ලැයිස්තුව [specs/001-initialize-frontend/tasks.md](../specs/001-initialize-frontend/tasks.md) ය. එය විශේෂාංගයේ [නිර්වචනය](../specs/001-initialize-frontend/spec.md) සහ [ක්‍රියාත්මක කිරීමේ සැලැස්ම](../specs/001-initialize-frontend/plan.md) මත පදනම් වේ. එය මෙම roadmap එක පරිශීලක කතා අනුව කාණ්ඩගත T001–T093 අනුක්‍රමික කාර්යයන්ට විස්තාරණය කර, පහත මුල් T00–T07/B00–B05 ID වෙත සිතියම්ගත කරයි. [තෝරාගත් frontend සැපයීමේ විෂය පථය](../specs/001-initialize-frontend/tasks.md#selected-scope) T024–T093 ආවරණය කරයි. T001–T023 එහි setup/contract පූර්වාවශ්‍යතා වේ. ක්‍රියාත්මක කිරීමට එම පිරික්සුම් ලැයිස්තුව භාවිත කර, නිකුතු විෂය පථය හා පසුකාලීන වැඩ සඳහා මෙම ලේඛනය තබන්න.

## 1. පළමු අදියරේ ප්‍රතිඵලය සහ අනුපිළිවෙළ

ඉලක්ක නිකුතුව **v0.1.0** ය. ඉල්ලූ හැකියාවන් පහ සපයන්න: ක්‍රියාකරන frontend ආකෘතිය, username/password cookie සත්‍යාපනය, සංවාද ලැයිස්තුව, සංවාද අතුරුමුහුණත හා මාදිලි තේරීම. [PRD](PRD.si.md) පිළිගැනීමත්, [APIS](APIS.si.md) යෝජිත ගිවිසුමත් නිර්වචනය කරයි.

නිර්දේශිත අනුපිළිවෙළ `T00/B00 → T01 → T02 → T03 → T05 → T04 → T06 → T07` ය. යැවීමට වලංගු මාදිලියක් අවශ්‍ය බැවින් අවසන් chat ඒකාබද්ධ කිරීමට පෙර මාදිලි තේරීම සිදු කරයි. B00 පසු B01–B05 backend වැඩ frontend සමඟ එකවර ඉදිරියට ගෙන යා හැකි නමුත් සැබෑ සේවා පිළිගැනීම සඳහා ඒවා සමත් විය යුතුය.

T01–T07 `Front-End/` සතුය. B00–B05 අවශ්‍ය backend/platform වැඩ විස්තර කරයි. ඒවා අවසානයේ පවත්වාගන්නා repository හා වගකිවයුතු පාර්ශ්වය T00 හි සටහන් කරන්න. Frontend වැඩ අතර අසල්වැසි ව්‍යාපෘති වෙනස් කිරීමට මෙය අවසරයක් නොවේ.

## 2. ඒකාබද්ධ කිරීමේ පූර්වාවශ්‍යතා

### T00 — සේවා සීමා සහ පරිසර තීරණ සටහන් කිරීම

වගකීම: architecture/backend/platform. පූර්වාවශ්‍යතාවක් නැත.

- [ ] යෙදුම් BFF repository හා වගකිවයුතු පාර්ශ්වය හඳුනාගන්න. එය vLLM හා විකල්ප LiteLLM gateway එකෙන් වෙන් කරන්න.
- [ ] Username නාමාවලිය, ගිණුම් සැපයීම, username සාමාන්‍යකරණය හා session storage තහවුරු කරන්න. ස්වයං ලියාපදිංචිය v0.1 ට ඇතුළත් නොකරන්න.
- [ ] Tenant සීමාවක් තිබේදැයි නිර්වචනය කරන්න. Single-tenant නම්ද පරිශීලක හිමිකාරිත්ව පාලනය රඳවන්න. උපකල්පිත tenant chooser එකක් නොසාදන්න.
- [ ] Frontend static host හා `/api/v1` සඳහා එකම origin routing තෝරා, පුද්ගලික inference සම්බන්ධතාව තහවුරු කරන්න.
- [ ] අවසර ලත් server පරිසරයකින් deployment කළ model discovery/aliases, streaming, cancel හා context සීමා තහවුරු කරන්න.
- [ ] ගැළපෙන මෙවලම් තේරීම සහ යෝජිත ගිවිසුම් වෙනස්කම් අදාළ ලේඛනවල සටහන් කරන්න.

පිළිගැනීමේ සාක්ෂි: වගකිවයුතු පාර්ශ්ව, පරිසර විචල්‍ය නාම, රහස් නොවන endpoint භූමිකා හා පැහැදිලිව ලකුණු කළ නොවිසඳුණු අයිතම සහිත, commit කළ තීරණ වගුවක්. අවශ්‍ය තීරණ නොවිසඳී තිබෙන තෙක් සැබෑ සේවා නිකුතුවක් නොකරන්න.

### B00 — පරීක්ෂා කළ හැකි ගිවිසුම් පිහිටුවීම

වගකීම: frontend සමාලෝචනය සහිත backend. පූර්වාවශ්‍යතාව: T00 ගිවිසුම් තීරණ.

- [x] [APIS](APIS.si.md) `contracts/openapi.yaml` සහ event JSON schema තුළ නිර්වචනය කරන්න.
- [x] නියෝජිත success/error/event fixtures වලංගු කර, type generation/schema පරීක්ෂණ නිර්වචනය කරන්න.
- [ ] Session/CSRF ආරම්භය, පිටුගත කිරීම, model පාරදත්ත, chat versions, idempotency සහ event ප්‍රතිසාධනය පිළිබඳ එකඟ වන්න.

පිළිගැනීමේ සාක්ෂි: ගිවිසුම් fixtures වලංගුය; frontend හා BFF වගකිවයුතු පාර්ශ්ව එකම අනුවාදය භාවිත කරයි. Backend වගකීම තවමත් නොතීරණය නම් තාවකාලික අනුකරණ ගිවිසුමකට එකඟ වී, සැබෑ ඒකාබද්ධ කිරීම අවහිර බව සටහන් කරන්න.

## 3. පළමු අදියර: frontend සැපයීම

තෝරාගත් ධාවන විෂය පථය **විස්තරාත්මක කාර්යයන් 70ක්, T024–T093** ය. Frontend කතා පහ සහ T06/T07 වලංගුකරණය හා අපේක්ෂක සූදානම මෙයට අයත්ය. [විෂය පථ හා පිළිගැනීමේ වගුව](../specs/001-initialize-frontend/tasks.md#selected-scope) මඟින් කතා කාර්යයන් 60ක්, දේශීය ගුණාත්මක/build කාර්යයන් පහක්, සැබෑ සේවා තහවුරු කිරීම් දෙකක් හා පිළිගැනීමේ/අපේක්ෂක සාක්ෂි කාර්යයන් තුනක් වෙන් කරයි. Setup/contract පූර්වාවශ්‍යතා 23 හා ඒවායේ සාක්ෂි/තත්ත්වය රඳවන්න. දේශීය අනුකරණ වැඩ සඳහා සැබෑ backend සූදානම් බව ව්‍යාජව පෙන්වීමට අවශ්‍ය නැත.

### T01 — ක්‍රියාකරන frontend ආකෘතිය සෑදීම (FR-01)

වගකීම: frontend. පූර්වාවශ්‍යතා: T00/B00 හි එකඟ පදනම; අනුකරණ සංවර්ධනයට ලේඛනගත තාවකාලික ගිවිසුම භාවිත කළ හැක.

- [x] Svelte/SvelteKit, TypeScript, Tailwind, static SPA rendering, npm lockfile සහ නිශ්චිත සහාය ලැබෙන Node/මෙවලම් අනුවාද ආරම්භ කරන්න.
- [x] [CODEX_GUIDE](CODEX_GUIDE.si.md) හි scripts, ESLint, Prettier, Vitest/Testing Library හා Playwright එක් කරන්න.
- [x] මොඩියුල ව්‍යුහය සහ `/auth`, `/`, `/c/[id]` මාර්ග ප්‍රතිචාරී සැකිල්ල, drawer, light/dark තේමාව හා පොදු loading/empty/error සංරචක සමඟ සාදන්න.
- [x] Typed API client, ධාවන කාලීන වලංගුකරණය, CSRF යැවීම, request-ID හැසිරවීම හා එකම origin සංවර්ධන proxy වින්‍යාසය එක් කරන්න.
- [x] Loopback HTTP අනුකරණ BFF හා එකම ප්‍රතිඵල දෙන fixtures ක්‍රියාත්මක කරන්න. සත්‍යාපනයට සැබෑ cookies යොදන්න. Mock-only credentials/scenarios production bundles වලින් ඉවත් තබන්න.
- [x] පිරවීමට තැන් පමණක් ඇති `.env.example` සහ තහවුරු කළ README setup මාර්ගෝපදේශයක් එක් කරන්න. Demo ක්‍රමය පැහැදිලිව දක්වා, වින්‍යාසය නැති real-backend ක්‍රමය පැහැදිලිව අසමත් කරන්න.

පිළිගැනීම: පිරිසිදු ස්ථාපනයකින් mock සැකිල්ල ආරම්භ වේ; සුරැකි chat URL වෙත සෘජු සංචාලනය ක්‍රියා කරයි; type/lint/build සමත්ය; production ප්‍රතිදානයේ mock server හෝ credentials නැත. මෙය ආකෘතිය පිහිටුවීමයි; සියලු feature ක්‍රියාමාර්ග අවසන් බව නොවේ.

### T02 — Username/password cookie සත්‍යාපනය (FR-02)

වගකීම: frontend. පූර්වාවශ්‍යතා: T01; සැබෑ පිළිගැනීමට B01.

- [x] ලේබල් සහිත username/password inputs, මුරපද දෘශ්‍යතාව, autocomplete, වලංගුකරණය, submission locking සහ පොදු credential දෝෂ සාදන්න.
- [x] Pre-login CSRF, login/session rotation, සැසි ප්‍රතිස්ථාපනය, protected routes හා logout සම්බන්ධ කරන්න.
- [x] 401 සහ තහවුරු කළ logout දී සියලු user-scoped caches/readers මකන්න. Return URL පරීක්ෂා කර logout ජාල දෝෂය නිවැරදිව වාර්තා කරන්න.
- [x] Rate limits, කල් ඉකුත් CSRF, ප්‍රවාහයක් අතරතුර සැසි expiry හා ප්‍රතික්ෂේප කළ cross-origin වෙනස්කම් හැසිරවන්න.

පිළිගැනීම: sign-in → ආරක්ෂිත chat සැකිල්ල → refresh → sign-out ක්‍රියා කරයි. වැරදි login හා expiry පරීක්ෂා කර ඇත. බ්‍රවුසර පරීක්ෂණ HttpOnly සහ auth token නොසුරැකීම තහවුරු කරයි. සැබෑ පිළිගැනීමට HTTPS මත cookie පරීක්ෂණ නැවත කරන්න.

### T03 — සංවාද ලැයිස්තු අතුරුමුහුණත (FR-03)

වගකීම: frontend. පූර්වාවශ්‍යතා: T02; සැබෑ පිළිගැනීමට B03.

- [x] ඉතිහාස පේළි, ක්‍රියාකාරී සංචාලනය, New chat, පිටුගත කිරීම, මාතෘකා සෙවීම හා empty/loading/retry තත්ත්ව සාදන්න.
- [x] මුල් ඉදිරිපත් කිරීම දක්වා `/` නොසුරකින්න. භාරගත් chats එක් කර නවතම අනුපිළිවෙළ refresh කරන්න.
- [x] පිටු අනුපිටපත් ඉවත් කර, අදාළ නොවන ඉල්ලීම් නවතා, පැරණි search/list ප්‍රතිචාර ප්‍රතික්ෂේප කරන්න.
- [x] සෘජු URL හරහා සුරැකි සංවාද යළි ලබාදෙන්න. 404 සඳහා නොලැබෙන දර්ශනයක් පෙන්වා තේරීමෙන් පසු mobile drawer වසන්න.

පිළිගැනීම: chats 30කට වැඩි fixtures පිටුගත වේ; වේගවත් සෙවුම් වෙනස්කම්වලදී නවතම ප්‍රතිඵලය රඳවයි; නැවත විවෘත කිරීම/refresh තෝරාගත් chat යළි ලබාදෙයි. ගිණුම් මාරුවෙන් පෙර ලැයිස්තුව හෙළි නොවේ. සැබෑ BFF සමඟ හිමිකාරිත්වය වෙනම තහවුරු කරන්න.

### T04 — සංවාද අතුරුමුහුණත (FR-04)

වගකීම: frontend. පූර්වාවශ්‍යතා: T02, T03, T05; සැබෑ පිළිගැනීමට B03–B05.

- [x] සංවාද සටහන/පණිවිඩ පේළි, සීමා කළ Markdown/code දර්ශනය, composer, අක්ෂර ප්‍රතිචාර හා ප්‍රවේශයට පහසු Send/Stop පාලන සාදන්න.
- [x] Enter/Shift+Enter සහ input-method composition හැසිරීම ක්‍රියාත්මක කරන්න. හිස්, අනුපිටපත්, මාදිලියක් නැති හෝ active run අතර submissions වළක්වන්න.
- [x] මුල් send හි chat සාදා, ස්ථාවර idempotency/message ID හා expected version භාවිත කර සුරැකි වටය ඉදිරිපත් කරන්න.
- [x] අතුරු බලපෑම් නැති turn-state reducer එකක් සහ කොටස් වශයෙන් UTF-8/framing, typed events, අනුපිටපත් ඉවත් කිරීම, සීමිත buffering හා cleanup සහිත fetch මත SSE adapter එකක් ක්‍රියාත්මක කරන්න.
- [x] Cancel තහවුරු කිරීම, reconnect/backoff, snapshot ප්‍රතිසාධනය, status polling හා අවසන් state ගැළපීම ක්‍රියාත්මක කරන්න.
- [x] දෝෂවලදී drafts/අර්ධ ප්‍රතිචාර රඳවා, අතින් තෝරාගත් scroll පිහිටීම සුරකින්න. වෙනත් සංවාද events ක්‍රියාකාරී දර්ශනයට යෙදීම වළක්වන්න.
- [x] පැරණි පණිවිඩ පිටුගත කර, සංචාලනය/refresh පසු තවත් generation ඉල්ලීමක් නොයවා active runs යළි ලබාගන්න.

පිළිගැනීම: එක් වටයකින් එක් සුරැකි user message සහ එක් assistant response ලැබේ. Streaming, Stop, refresh, chat මාරුව, තහවුරු කිරීම් නොලැබීම හා ජාල බිඳවැටීම් අනුපිටපත් වැඩ හෝ ව්‍යාජ සම්පූර්ණ බවක් නොසාදයි. අනාරක්ෂිත HTML/URL ක්‍රියාත්මක නොවේ.

### T05 — මාදිලි තේරීම (FR-05)

වගකීම: frontend. පූර්වාවශ්‍යතා: T02; සැබෑ පිළිගැනීමට B02. අවසන් T04 ඒකාබද්ධ කිරීමට පෙර කරන්න.

- [x] අවසර ලත් model catalog ලබාගෙන වලංගු කරන්න. නිශ්චිත API ID රඳවා නාම පෙන්වන්න.
- [x] Loading/error/empty/unavailable තත්ත්ව සහිත, ප්‍රවේශයට පහසු searchable selector එකක් සාදන්න.
- [x] නව chats සඳහා වලංගු server default යොදා, සුරැකි තේරීම යළි ලබාදී, chat-version පරීක්ෂණ සමඟ වෙනස්කම් සුරකින්න.
- [x] Run ක්‍රියාකාරී විට model මාරු කිරීම අක්‍රිය කරන්න. එක් එක් පිළිතුර භාවිත කළ model එක නොවෙනස්ව රඳවා ලේබල් කරන්න.
- [x] සුරැකි model නොලැබේ නම් පැහැදිලි ආදේශක තේරීමක් අවශ්‍ය කර, backend ප්‍රතික්ෂේපයකදී නැවත තහවුරු කරන්න.

පිළිගැනීම: අවසර ලත් fixture මාදිලි දෙක සමඟ තෝරාගත් ID භාරගත් run එකට යයි. Reload පසු chat තේරීම රඳවයි. අවසර නැති/ලබාගත නොහැකි models යැවිය නොහැක. එක් model පමණක් ඇති සැබෑ පරිසරයකටත් සහාය තිබිය යුතුය.

### T06 — පළමු අදියර තහවුරු කිරීම

වගකීම: frontend හා backend සමාලෝචකයන්. පූර්වාවශ්‍යතා: T01–T05; සැබෑ පරීක්ෂණ සඳහා B01–B05.

- [x] Unit/integration tests API/session state, පැරණි ප්‍රතිචාර, chat versions, idempotency හැසිරවීම සහ turn reducer ආවරණය කරයි.
- [x] SSE tests අහඹු කොටස්වලට බෙදී ඇති UTF-8 හා frames පරීක්ෂා කරයි. CRLF, පේළි කිහිපයක data, heartbeats, අනුපිටපත්/හිඩැස්, වැරදි payload, EOF, replay expiry, message watermark අනුව state ලබාගැනීම හා සියලු අවසන් තත්ත්ව ආවරණය කරයි.
- [x] Playwright ක්‍රියාමාර්ග වලංගු/වැරදි login, refresh, expiry/logout, නව/සුරැකි chat, පිටුගත කිරීම/සෙවීම, model තේරීම, send/stream/Stop, generation අතර සංචාලනය හා ප්‍රතිසාධනය ආවරණය කරයි.
- [ ] සැබෑ BFF එකට එරෙහිව පරිශීලකයන් දෙදෙනෙකුගේ සම්පත් අවසර පරීක්ෂා කරන්න; event streams හා model ප්‍රතිපත්ති ද ඇතුළත් කරන්න. UI fixtures පමණක් සාක්ෂි ලෙස ප්‍රමාණවත් නොවේ.
- [x] යතුරුපුවරු සංචාලනය, focus, contrast, reduced motion, ආරක්ෂිත Markdown හා 360/768/1440px සැකැස්ම සමාලෝචනය කර screenshots සහ බ්‍රවුසර අනුවාද සටහන් කරන්න.
- [x] PRD පරීක්ෂණ කොන්දේසි යටතේ ආරම්භක හා stream-render ප්‍රතිචාර වේගය මනින්න. සැබෑ inference ප්‍රමාදය වෙනම සටහන් කරන්න.
- [x] Type, lint, formatting, unit coverage, browser tests හා production build සමත් කරන්න. API/stream/state මොඩියුල සඳහා 80% statement/branch ආවරණය ඉලක්ක කරන්න.

පිළිගැනීම: ප්‍රතිඵල හා වැදගත් අසමත් වීම් සටහන්ය; අවශ්‍ය ක්‍රියාමාර්ග අනුකරණ හා සැබෑ පරිසර දෙකෙහිම සමත්ය. නොවිසඳුණු සැසි/අවසර/අනුපිටපත්-run දෝෂ නොමැත.

### T07 — v0.1.0 නිකුතු අපේක්ෂකය සූදානම් කිරීම

වගකීම: frontend/platform. පූර්වාවශ්‍යතා: T06 සහ සියලු අවශ්‍ය සැබෑ සේවා dependencies.

- [ ] [RELEASE](RELEASE.si.md) කොන්දේසි සම්පූර්ණ කර build, contract, backend හා model අනුවාද සටහන් කරන්න.
- [ ] නිෂ්පාදන රටාවේ HTTPS edge හරහා deep links, API දෝෂ routing, cookie flags, private-data caching හා buffering නොකරන SSE තහවුරු කරන්න.
- [ ] Backend/worker restart පසු භාරගත් run ප්‍රතිසාධනය, සීමිත timeout, cancel තරග හා model නොලැබීම තහවුරු කරන්න.
- [ ] Release notes, screenshots, දන්නා සීමා, වින්‍යාස නාම සහ rollback ක්‍රියාමාර්ගය සකස් කරන්න.
- [ ] සමාලෝචනය කළ හැකි artifact හා staging සාක්ෂි සපයන්න. Deployment/publishing පරිශීලකයා අවසර දුන් නිකුතු විෂය පථයට අනුව කරන්න.

පිළිගැනීම: නිකුතු ලැයිස්තුවට සාක්ෂි ඇත; සැපයූ ප්‍රතිදානය නිවැරදිව හඳුන්වා ඇත. අනුකරණ ආදර්ශනයක් සැබෑ v0.1 නිකුතුවක් ලෙස සලකුණු කළ නොහැක.

## 4. අවශ්‍ය backend/platform වැඩ

| කාර්යය | අවශ්‍ය සැපයීම                                                                                                                            | පිළිගැනීමේ සාක්ෂි                                                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| B01   | සපයා ඇති username/password ගිණුම්, password තහවුරු කිරීම, server සැසි, cookie/CSRF ජීවන චක්‍රය, rate limits, owner/tenant සීමාව                    | Auth/rotation/revocation tests, HTTPS cookie පරීක්ෂාව, පරිශීලකයන් දෙදෙනෙකුගේ අවසර-ප්‍රතික්ෂේප tests                              |
| B02   | අවසර ලත් model catalog සහ එකඟ පුද්ගලික inference මාර්ගයට adapter                                                                            | සැබෑ catalog ID/සීමා තහවුරුය; අවසර නැති/නොලැබෙන ID ප්‍රතික්ෂේප වේ; credentials ලබා නොදෙයි                                       |
| B03   | කල්පවත්නා chats/messages, මාතෘකා සෙවීම/පිටුගත කිරීම, optimistic versions, idempotent creation/submission                                      | Reload/restart පසු දත්ත පැවැත්ම, නැතිවූ ප්‍රතිචාර නැවත ලබාගැනීම, සමකාලීන updates හා ownership tests                              |
| B04   | කල්පවත්නා එක්-වට execution, atomic dispatch අභිප්‍රාය, duplicate-delivery ආරක්ෂාව, cancellation, මුල් තත්පර 120 සීමාව හා පාලනයෙන් ගිලිහුණු runs ගැළපීම | භාරගත් වැඩ restart පසු පවතී; දෙවරක් commit නොවේ; අවසන් failure/cancel/completion තරග පරීක්ෂණ                                   |
| B05   | සුරැකි අනුපිළිවෙළ SSE events, atomic message watermarks, replay/snapshot ප්‍රතිසාධනය, සැසි නැවත තහවුරු කිරීම හා එකම origin HTTPS edge routing      | ප්‍රමාද subscription හා විසන්ධි ප්‍රතිසාධනයේදී අනුපිටපත්/නැති පෙළ නැත; edge buffering නැත; expired/foreign subscribers ප්‍රතික්ෂේප වේ |

මෙම backend කාර්යයන් සියල්ල තවමත් ඉතිරිය. වගකීම හා හැසිරීම තහවුරු කළහොත් පවතින සේවාවක ඒවා තැබිය හැක. Inference gateway එකක් දැනටමත් ඒවා සපයන බව උපකල්පනය නොකරන්න.

## 5. පසුවට කල් දැමූ වැඩ

### v0.2 අපේක්ෂකයන්: භාවිත පහසුව සහ agent ක්‍රියාකාරකම් දැකීම

- [ ] F01: Retention හා තහවුරු කිරීමේ හැසිරීම නිර්වචනය කර chat rename/delete/archive එක් කිරීම.
- [ ] F02: Agent ක්‍රියාකාරකම් හා කල්පවත්නා run විස්තර දර්ශනය; ස්ථාවර පොදු event පදමාලාවක් තෝරාගැනීම.
- [ ] F03: Backend checkpoint/resume අර්ථ නිර්වචනයෙන් පසු අනුවාදයට බැඳුණු approve/reject/expiry UI එකක්.
- [ ] F04: නිෂ්පාදන අවශ්‍යතා එකඟ වූ පසු පමණක් account settings හා සත්‍යාපනය පුළුල් කිරීම.
- [ ] F05: විකල්ප සංවාද branching, sharing, folders හා බහු-මාදිලි සැසඳීම වෙනම ප්‍රමුඛතාගත කිරීම.

### RAG අදියර: R01–R05

- [ ] R01: ලේඛන එකතුවේ විෂය පථය, parsers, embedding model, index, ප්‍රවේශ/මැකීමේ ප්‍රතිපත්තිය හා ඇගයීම් කොන්දේසි තෝරාගැනීම.
- [ ] R02: අවසර ලත් uploads, වෙනස් කළ නොහැකි document versions, ingestion jobs, status හා cleanup ක්‍රියාත්මක කිරීම.
- [ ] R03: අවසර අනුව පෙරූ retrieval/reranking, context සීමා හා මූලාශ්‍ර පසුබිම සුරැකීම ක්‍රියාත්මක කිරීම.
- [ ] R04: අනුවාදගත API/event schema සමඟ knowledge තේරීම සහ වලංගු citations/source viewer එක් කිරීම.
- [ ] R05: [RAG_DESIGN](RAG_DESIGN.si.md) හි ලේබල් කළ retrieval ඇගයීම හා පරිශීලකයන් අතර ආරක්ෂක පරීක්ෂණ ධාවනය කිරීම.

## 6. සම්පූර්ණ කළ බව සැලකීමේ නිර්ණායක

සලකුණු කළ කාර්යයක ක්‍රියාත්මක හැසිරීම, සපුරා ඇති පිළිගැනීමේ කොන්දේසි, අදාළ පරීක්ෂණ සාක්ෂි සහ සමමුහුර්ත ලේඛන/ගිවිසුම් තිබිය යුතුය. ඉතිරි සීමා පැහැදිලිව සටහන් කරන්න. සැකිල්ලක් තිබීම, mocks සාර්ථක ප්‍රතිචාර දීම හෝ සැලසුම් ලේඛනයක විශේෂාංගය විස්තර වීම නිසා පමණක් කාර්ය සම්පූර්ණ බව සලකුණු නොකරන්න.
