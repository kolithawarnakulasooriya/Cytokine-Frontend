# Cytokine Frontend නිකුතු මාර්ගෝපදේශය

> සිංහල පරිවර්තනය · [English](RELEASE.md)

තත්ත්වය: දේශීය ආදර්ශන මූලාශ්‍රය සහ නිෂ්පාදන static build ලබාගත හැක, 2026-12-05. දේශීය CI වින්‍යාසය හා සාක්ෂි සටහන් කර ඇත. GitHub CI, සැබෑ සේවා, deployment සහ rollback තහවුරු කිරීම ධාවනය කර නැත. **v0.1.0 තවමත් ඉලක්කයකි; නිකුත් කළ අනුවාදයක් නොවේ.** [අපේක්ෂක වාර්තාව](../specs/001-initialize-frontend/validation/release-candidate.md) බලන්න.

## 1. නිකුතු විෂය පථය සහ හඳුන්වීම්

v0.1.0 මඟින් [PRD](PRD.si.md) හි හැකියාවන් පහ සපයයි: ක්‍රියාකරන frontend ආකෘතිය, cookie මත username/password sign-in, සංවාද ලැයිස්තුව, සංවාද අතුරුමුහුණත හා මාදිලි තේරීම. RAG, agent approvals, uploads සහ බහු-මාදිලි සැසඳීම ඇතුළත් නොවේ.

සැපයූ ප්‍රතිදානය පහත වෙනස් හඳුන්වීම්වලින් දක්වන්න:

- **ලේඛන මූලික පදනම:** ව්‍යුහය/නිෂ්පාදනය/ගිවිසුම් හා කාර්ය ලේඛන පමණි; මෙය පෙර පැවති ලේඛන අදියරයි.
- **අනුකරණ සේවාව මත ආකෘතිය/ආදර්ශනය:** පැහැදිලිව හඳුන්වා ඇති සංවර්ධන HTTP BFF සමඟ අන්තර්ක්‍රියාකාරී frontend එකකි. මෙය නිෂ්පාදන දත්ත කල්පැවැත්ම, අවසර පාලනය හෝ inference ඒකාබද්ධතාව තහවුරු නොකරයි.
- **සැබෑ සේවා නිකුතු අපේක්ෂකය:** නිෂ්පාදන රටාවේ routing හරහා සැබෑ යෙදුම් BFF/inference මාර්ගය සමඟ frontend අවශ්‍ය ක්‍රියාමාර්ග සමත් වී ඇත.
- **නිකුත් කළ අනුවාදය:** සමාලෝචනය කළ අපේක්ෂකයක් අවසර ලත් නිකුතු විෂය පථය තුළ deployment කර ඇති අතර එහි මූලික smoke පරීක්ෂණ සමත්ය.

## 2. අනුවාද සහ ගැළපීමේ ප්‍රතිපත්තිය

`package.json` තිබෙන විට frontend සඳහා semantic versioning භාවිත කරන්න. මුල් අපේක්ෂකය `0.1.0-rc.1`; ඉලක්ක නිකුතුව `0.1.0` ය. Frontend commit/build ID, dependency lockfile, Node අනුවාදය, BFF අනුවාදය, ගිවිසුම් සංශෝධනය සහ model catalog/served-model වින්‍යාසය සටහන් කරන්න.

සහාය දක්වන නිකුතු කාල පරාසය තුළ `/api/v1` වෙනස්කම් පෙර අනුවාදවලට ගැළපෙන ලෙස තබන්න. නව විකල්ප fields/events නොදන්නා දත්ත ඉවසන clients අවශ්‍ය කරයි. අත්‍යවශ්‍ය payload, සැසි අර්ථ හෝ event අනුපිළිවෙළ වෙනස් කිරීම සඳහා පැහැදිලි compatibility සැලැස්මක් අවශ්‍යය. Rollback කරන්නෙත් දැනට deployment කර ඇති BFF සහාය දක්වන frontend build එකකට පමණි.

## 3. නිකුතුවට පෙර අත්‍යවශ්‍ය කොන්දේසි

නිකුතු අනුමැති සලකුණු තවමත් විවෘතය. දේශීය සාක්ෂි සැබෑ සේවා නිකුතු අනුමැතියක් නොවේ.

- [ ] සැබෑ නිකුතුව සඳහා [TASKS](TASKS.si.md) හි T00–T06 හා B00–B05 පිළිගැනීමේ කොන්දේසි සපුරා ඇත. T07 පැකේජගත කිරීම හා තහවුරු කිරීම මෙම පිරික්සුම් ලැයිස්තුව භාවිත කරයි. ඉතිරි පසුකාලීන වැඩ පැහැදිලිව වෙන් කර ඇත.
- [ ] Package/Node අනුවාද නිශ්චිතව බැඳ ඇත; lockfile commit කර ඇත; වෙනස්කම් රහිත checkout එකක setup උපදෙස් ක්‍රියා කරයි.
- [ ] API/event schema, ජනිත types, mocks හා BFF හැසිරීම ගැළපේ. ලේඛනගත නොකළ production endpoint උපකල්පන නැත.
- [ ] පහත ක්‍රියාත්මක කළ පරීක්ෂණ ධාවනය කරන්න. `contracts:check`, `contracts:check-generated`, `contracts:compat` සහ build පසු `test:host` ද ධාවනය කරන්න:

  ```bash
  npm ci
  npm run check
  npm run lint
  npm run format:check
  npm run test:unit
  npm run test:coverage
  npm run test:e2e
  npm run build
  ```

- [ ] අවශ්‍ය හැසිරීම් පරීක්ෂණ සමත්ය; API/stream/state මොඩියුලවල අවම 80% statement/branch ආවරණය ඇත. පරීක්ෂණ නැතිව සාර්ථකත්වය වාර්තා කරන ක්‍රමයක් මෙම කොන්දේසිය සපුරන්නේ නැත.
- [ ] Production dependencies හා bundle අන්තර්ගතය සමාලෝචනය කරන්න. අදාළ, ප්‍රයෝජනයට ගත හැකි ආරක්ෂක ගැටලු විසඳා, mock credentials, fixtures, tokens හෝ පුද්ගලික වින්‍යාස නිකුතුවට ඇතුළත් නැති බව තහවුරු කරන්න.
- [ ] යතුරුපුවරු/accessibility සමාලෝචනය, ප්‍රතිචාරී screenshots, බ්‍රවුසර අනුවාද හා PRD කාර්යසාධන මිනුම් සටහන් කරන්න. Inference ප්‍රමාදය frontend දර්ශන කාලයෙන් වෙන් කරන්න.
- [ ] ඉතිරි දෝෂවල බලපෑම හා වගකීම ලේඛනගත කරන්න. සැසි/අවසර දෝෂ, දත්ත අහිමිවීම, දෙවරක් භාරගත් වට හා ව්‍යාජ සම්පූර්ණ වීම නිකුතුව අවහිර කරයි.

## 4. පැකේජගත කිරීම සහ පරිසරය

තහවුරු කළ මෙවලම් කට්ටලයෙන් static assets build කරන්න. අවසන් build නාමාවලිය හා SPA fallback ගොනු නාමය සැබෑ adapter වින්‍යාසයට ගැළපිය යුතුය. යොමු repository හි `index.html` fallback එක මෙම යෙදුමටත් නිවැරදි බව උපකල්පනය නොකරන්න.

Frontend සහ `/api/v1` එකම HTTPS origin යටතේ සපයන්න. SPA fallback ට පෙර API ඉල්ලීම් යවන්න. නොමැති assets සඳහා 404 දෙන්න; නොදන්නා API මාර්ග HTML වෙනුවට API දෝෂ දෙන්න. Content hash සහිත පොදු assets වෙනස් නොවන cache ලෙස තබා, යෙදුම් සැකිල්ල නැවත වලංගු කරන්න. පුද්ගලික API ප්‍රතිචාර සඳහා no-store භාවිත කරන්න. v0.1 හි service worker/offline සංවාද cache අක්‍රියව තබන්න.

BFF තුළ session storage, username තහවුරු කිරීම/ගිණුම් සැපයීම, database migrations, allowed-origin වින්‍යාසය, පුද්ගලික inference සම්බන්ධතාව සහ කල්පවත්නා run/event යටිතල පහසුකම් වින්‍යාස කර තිබිය යුතුය. රහස් server මත තබන්න. `CYTOKINE_BFF_ORIGIN` සංවර්ධන proxy සඳහා පමණි; production edge routing භාවිත කරයි. පරීක්ෂණයට පමණක් අදාළ HTTP cookie සැකසුම් production වින්‍යාස පරීක්ෂාවේදී අසමත් විය යුතුය.

Edge එක buffering නොකරන `text/event-stream`, heartbeat ලබාදීම හා run/session ප්‍රතිපත්තිවලට ගැළපෙන සම්බන්ධතා කාලයන්ට ඉඩ දෙන බව තහවුරු කරන්න. Staging HTTPS හරහා බ්‍රවුසරයකින් එම ගුණාංග පරීක්ෂා කරන්න.

## 5. සැබෑ සේවා මූලික පරීක්ෂණ ලැයිස්තුව

- [ ] වලංගු username/password මඟින් production HttpOnly/Secure/SameSite cookie සකසයි; auth token බ්‍රවුසර ගබඩාවේ නැත. වැරදි credentials සඳහා පොදු දෝෂයක් පවතී.
- [ ] Refresh සැසිය යළි ලබාදෙයි. Timeout සහ තහවුරු කළ logout පසු පුද්ගලික API/event ප්‍රවේශය නවතී. වෙනත් පරිශීලකයෙකු ලෙස පිවිසී පෙර පරිශීලක දත්ත නොමැති බව තහවුරු කරන්න.
- [ ] `/` සහ සුරැකි `/c/{id}` සෘජුව විවෘත කරන්න. ඉතිහාස පිටුගත කිරීම/සෙවීම හා mobile drawer පරීක්ෂා කරන්න.
- [ ] අවසර ලත් model එකක් තෝරා පණිවිඩයක් යවන්න. වර්ධනය වන ප්‍රතිදානය නිරීක්ෂණය කර refresh කර, සුරැකි පණිවිඩ හා model ලේබල් තහවුරු කරන්න.
- [ ] Generation අතර වෙනත් සංවාදයකට ගොස් නැවත පැමිණෙන්න; වෙනත් run එකක් නොඇරඹිය යුතුය. බිඳුණු SSE, ප්‍රමාද subscription, කල් ඉකුත් replay හා snapshot ප්‍රතිසාධනය පරීක්ෂා කරන්න.
- [ ] Stop, cancel/completion තරගය, rate limits, ලබාගත නොහැකි models, timeout හා inference දෝෂ පරීක්ෂා කරන්න. අර්ධ පෙළට නිවැරදි status රඳවා තිබිය යුතුය.
- [ ] තහවුරු කිරීම නොලැබුණු submission එකම idempotency key සමඟ නැවත යවා අනුපිටපත් වටයක් නැති බව තහවුරු කරන්න. භාරගත් run අතර backend/worker restart කර ප්‍රතිසාධනය හෝ ස්ථිරව සුරැකි අසමත් තත්ත්වය තහවුරු කරන්න.
- [ ] පරිශීලකයන් දෙදෙනෙකු සමඟ වෙනත් අයගේ chat/message/run/event ප්‍රවේශය හා අවසර නැති model තේරීම උත්සාහ කරන්න. UI සැඟවීමෙන් පමණක් නොව BFF තුළම ප්‍රතික්ෂේප වන බව තහවුරු කරන්න.
- [ ] ආරක්ෂිත Markdown, රහස්/prompt logging නොමැති බව, පුද්ගලික ප්‍රතිචාර cache headers සහ සැබෑ edge stream හැසිරීම තහවුරු කරන්න.

## 6. නිකුත් කිරීම සහ පෙර අනුවාදයකට ආපසු යෑම

ඉදිරියට ප්‍රවර්ධනය කිරීමට පෙර වෙනස් කළ නොහැකි artifact එකක්, staging සාක්ෂි හා release notes සකස් කරන්න. ව්‍යාපෘතිය තෝරාගත් hosting workflow භාවිත කරන්න. T00 තෝරාගන්නා තෙක් cloud CLI විධානයක් හෝ deployment pipeline එකක් නියම කර නැත.

අදාළ clients ට පෙර ගැළපෙන BFF ගිවිසුම deployment කරන්න. පෙර frontend artifact ලබාගත හැකිව තබා එය සහාය දක්වන BFF සංශෝධනය සටහන් කරන්න. පෙර අනුවාදවලට ගැළපෙන database වෙනස්කම් භාවිත කරන්න. Frontend rollback සඳහා දත්ත විනාශකාරී ලෙස ප්‍රතිස්ථාපනය කිරීම අවශ්‍ය නොවිය යුතුය.

Request/run ID යොදා request දෝෂ, auth දෝෂ, stream විසන්ධි වීම්, queue/run timeout, cancel ප්‍රමාදය හා අනුපිටපත් run සලකුණු නිරීක්ෂණය කරන්න. පෙරනිමියෙන් raw සංවාද content සටහන් නොකරන්න. Client වෙනස්කමකින් පසු හැසිරීම වැරදුණේ නම් frontend rollback කරන්න. Service/contract වෙනස්කමක් හේතු වූ විට backend rollback වෙනම සම්බන්ධීකරණය කරන්න. Rollback පසු login, සුරැකි සංවාදයක් හා streaming නැවත පරීක්ෂා කරන්න. පෙර frontend ලබාදීමට පෙර නොගැළපෙන backend එක ප්‍රතිස්ථාපනය කිරීම හෝ අනුවර්තනය කිරීම අවශ්‍යය.

## 7. නිකුතු සාක්ෂි ආකෘතිය

```text
අනුවාදය / නිකුතු හඳුන්වීම:
Frontend commit සහ artifact ID:
Node / lockfile / build පරිසරය:
BFF අනුවාදය / API හා event ගිවිසුම් සංශෝධනය:
Model catalog ID / backend adapter වින්‍යාසය:
ධාවනය කළ පරීක්ෂණ සහ ප්‍රතිඵල සබැඳි:
අනුකරණ හා සැබෑ පරිසර ප්‍රතිඵල:
HTTPS cookie / පරිශීලකයන් දෙදෙනාගේ අවසර / restart ප්‍රතිසාධන සාක්ෂි:
Screenshots / බ්‍රවුසර / accessibility / කාර්යසාධන ප්‍රතිඵල:
දන්නා සීමා සහ පසුවට කල් දැමූ විශේෂාංග:
Rollback artifact සහ ගැළපෙන BFF සංශෝධනය:
නිකුතු වගකීම / deployment අවසරය / deployment වේලාව:
Deployment පසු මූලික smoke පරීක්ෂණ ප්‍රතිඵලය:
```

සාර්ථක ප්‍රතිඵල කලින් පුරවන්න එපා. නිරීක්ෂණය කළ පරීක්ෂණ හා සැබෑ නිකුතු ක්‍රියාවලින් පමණක් මෙම වාර්තාව සම්පූර්ණ කරන්න.

## 8. දේශීය ආදර්ශන සාක්ෂි

දේශීය source අනුවාදය `0.1.0-dev.0` ය; ගිවිසුම තවමත් තාවකාලිකය. [පිළිගැනීම](../specs/001-initialize-frontend/validation/acceptance.md), [build අනන්‍යතාව](../specs/001-initialize-frontend/validation/build-artifact.json) සහ [සැබෑ සේවා බාධක](../specs/001-initialize-frontend/validation/live.md) නිරීක්ෂණය කළ සීමාව සටහන් කරයි. මෙහෙයුම් නිකුතුව හා සමාලෝචකයන්ට අයත් අවශ්‍යතා පිරික්සුම් ලැයිස්තු අනුමත වී නැත. Deployment, service restart, commit හෝ release tag කිසිවක් සිදු කර නැත.
