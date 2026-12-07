# Cytokine Frontend මෘදුකාංග ව්‍යුහ සැලැස්ම

> සිංහල පරිවර්තනය · [English](Architecture.md)

තත්ත්වය: දේශීය frontend සහ HTTP අනුකරණ සේවාව ක්‍රියාත්මක කර ඇත, 2026-12-05. නිෂ්පාදන BFF, inference, දත්තවල කල්පැවැත්ම සහ hosting තවමත් බාහිර dependencies වේ. [ක්‍රියාත්මක කිරීමේ සාක්ෂි](../specs/001-initialize-frontend/validation/acceptance.md) බලන්න.

## 1. ව්‍යුහ සැලැස්මේ අරමුණ

OpenWebUI හි හුරුපුරුදු අන්තර්ක්‍රියා රටාව සහිත ස්වාධීන Cytokine වෙබ් යෙදුමක් සාදන්න: පැති තීරුවක සංවාද ඉතිහාසය, මැද සංවාදය, පහළ පණිවිඩ ලිවීමේ කොටස සහ මාදිලි තේරීම. මුල් නිකුතුව සත්‍යාපනය කළ පරිශීලකයන්ගේ පෙළ සංවාදවලට සීමා කරන්න. මුල් අතුරුමුහුණතේ කාර්ය සම්බන්ධීකරණ විස්තර නොපෙන්වා, පසුව කල්පවත්නා agent ධාවන, තොරතුරු ලබාගැනීම සහ මිනිස් අනුමැතිය එක් කිරීමට ඉඩ තබන්න.

නිෂ්පාදන විෂය පථය [PRD](PRD.si.md) හි ද, බ්‍රවුසර ගිවිසුම් [APIS](APIS.si.md) හි ද, ක්‍රියාත්මක කිරීමේ අනුපිළිවෙළ [TASKS](TASKS.si.md) හි ද ඇත.

## 2. යොමු යෙදුමෙන් ලබාගත් සාක්ෂි

පරීක්ෂා කළ යොමු පිටපත `/Users/kolithawarnakulasooriya/Projects/open-webui` ය. එහි worktree එක වෙනස්කම් රහිතව, `0666e59d26a4d056e0bacee41742486badd71cf8` commit එකේ තිබුණි. එහි `package.json` අනුව යෙදුම් අනුවාදය `0.13.4` ය. මේවා එම පිටපත පිළිබඳ නිරීක්ෂණ මිස නවතම upstream නිකුතුව පිළිබඳ ප්‍රකාශ නොවේ.

| පරීක්ෂා කළ මූලාශ්‍රය                                                                               | නිරීක්ෂණය                                                                                      | Cytokine තීරණය                                                               |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `package.json`, `svelte.config.js`, `src/routes/+layout.js`                                    | Svelte/SvelteKit, TypeScript, Vite, Tailwind; static adapter සහ බ්‍රවුසරයේ පමණක් දර්ශනය කිරීම     | එම framework පවුලම භාවිත කර, වෙනම BFF එකක් සහිත static SPA එකක් සාදන්න            |
| `src/routes/(app)/+layout.svelte`, `(app)/+page.svelte`, `(app)/c/[id]/+page.svelte`           | පොදු layout එක තුළ සංවාද/tab හැසිරීම් බොහොමයක් ඇත; සංවාද පිටු සරලය                                  | Route සංරචක සරලව තබා, chat විශේෂාංගයට එක් ක්‍රියාකාරී සංවාද controller එකක් තබන්න  |
| `src/lib/components/layout/Sidebar.svelte`, `src/lib/stores/chatList.ts`                       | නොකඩවා පවතින සංචාලනය; අනුපිටපත් ඉවත් කිරීම හා request-generation ආරක්ෂණ සහිත පිටුගත ලැයිස්තුව             | පැති තීරු රටාව සහ පැරණි ප්‍රතිචාර ආරක්ෂණ තබා, folders, pins සහ tabs පසුවට කල් දමන්න   |
| `src/routes/auth/+page.svelte`, `src/lib/apis/auths/index.ts`                                  | සාමාන්‍ය sign-in එක email/password සහ credentials යවයි; bearer tokens `localStorage` හි ද සුරකියි | Username/password සහ server කළමනාකරණය කරන HttpOnly සැසි cookie එකක් භාවිත කරන්න |
| `src/lib/apis/index.ts`, `src/lib/components/chat/ModelSelector.svelte`                        | මාදිලි නාමාවලිය, අවසර, defaults සහ විකල්ප බහු-මාදිලි සැසඳීම                                          | Server මඟින් පෙරූ නාමාවලියක් හා එක් වටයකට එක් මාදිලියක් භාවිත කරන්න                     |
| `src/lib/components/chat/Chat.svelte`, `src/lib/apis/openai/index.ts`                          | විශාල coordinator එක ඉතිහාසය, මෙවලම්, completion ඉල්ලීම්, දත්ත සුරැකීම හා කාර්ය පාලන එකට ගොනු කරයි      | දත්ත ප්‍රවාහනය, state මාරුවීම් හා දර්ශනය කුඩා මොඩියුලවලට වෙන් කරන්න                    |
| `src/lib/apis/streaming/index.ts`, `src/routes/+layout.svelte`                                 | OpenAI රටාවේ SSE විග්‍රහය සහ Socket.IO සිදුවීම් යටිතල පහසුකම් දෙකම ඇත                                | v0.1 සඳහා ලේඛනගත එක් SSE ප්‍රවාහන ක්‍රමයක් පමණක් භාවිත කරන්න                       |
| `src/lib/components/chat/Messages/Markdown.svelte`                                             | පුළුල් Markdown දිගු සහ streaming අතර animation-frame මට්ටමින් යාවත්කාලීන එකතු කිරීම                     | සීමා කළ Markdown renderer එකකින් ආරම්භ කර දෘශ්‍ය යාවත්කාලීන කාණ්ඩගත කරන්න            |
| `src/lib/apis/knowledge/index.ts`, `retrieval/index.ts`, `components/chat/Messages/Citations/` | දැනුම/තොරතුරු ලබාගැනීම සඳහා වෙනම API සහ මූලාශ්‍ර උපුටා දැක්වීම්                                       | අනාගත retrieval සීමාවක් වෙන් කරන්න; [RAG සැලැස්ම](RAG_DESIGN.si.md) බලන්න         |
| `package.json`, `src/lib/components/workspace/common/versionDiff.test.ts`                      | Vitest, Cypress dependency/scripts, ESLint සහ Prettier භාවිතය                                | නව යෙදුමට Vitest හා Playwright භාවිත කරන්න; සම්පූර්ණ dependency කට්ටලය පිටපත් නොකරන්න |

මෙය හැසිරීම් සහ ව්‍යුහය අවබෝධ කරගැනීමේ යොමුවකි. Cytokine කේතය, ශෛලිය හා සන්නාමය ස්වාධීනව සාදනු ඇත. පසුව කේත හෝ assets නැවත භාවිත කරන්නේ නම්, මුලින් යොමු ව්‍යාපෘතියේ `LICENSE` සහ `LICENSE_NOTICE` සමාලෝචනය කළ යුතුය.

## 3. පවතින Cytokine පසුබිම

අසල්වැසි `Cytokine-llm-service/README.md`, සේවාව ආරම්භ කරන කේතය සහ workload Terraform අනුව vLLM අභ්‍යන්තර GKE load balancer එකක් පිටුපස ඇත. README හි `/v1/chat/completions` උදාහරණයක් ඇත. Deployment කළ endpoint එක මත මාදිලි හඳුනාගැනීම හා streaming තවමත් පරීක්ෂා කළ යුතුය. වින්‍යාසයේ සේවාවට අදාළ මාදිලි alias එකක් ඇත; එම API ID වෙනුවට ප්‍රදර්ශන නාම නොයොදන්න.

`SystemDiagrams/Full-architecture.drawio` සහ `Architecture-Review-v3.md` තුළ BFF, Cloud Tasks, GKE මත ADK runtime, Cloud SQL, Cloud Storage, model/tool adapters සහ execution analytics විස්තර වේ. මේවා ව්‍යුහ සැලසුම් ආදාන මිස සියල්ල deployment කර ඇති බවට සාක්ෂි නොවේ. අසල්වැසි LiteLLM Terraform README තවත් gateway deployment විකල්පයක් විස්තර කරයි; එය තහවුරු කළ Cytokine යෙදුම් API එකක් නොවේ.

පරීක්ෂා කළ ද්‍රව්‍ය තුළ යෙදුම් සැසි, පරිශීලක නාමාවලි, සංවාද ගබඩා හෝ run/event API ක්‍රියාත්මක කිරීමක් හමු නොවීය. එබැවින් backend සැපයීම පැහැදිලි v0.1 dependency එකකි.

## 4. පද්ධති සීමා

```mermaid
flowchart LR
  U["බ්‍රවුසරය: SvelteKit SPA"] -->|එකම origin යටතේ HTTPS| E["Edge / reverse proxy"]
  E -->|Static ගොනු සහ SPA මාර්ග| W["Frontend static host"]
  E -->|/api/v1/*| B["Cytokine BFF"]
  B --> D[("Cloud SQL: පරිශීලකයන්, සැසි, සංවාද, ධාවන, සිදුවීම්")]
  B --> Q["කල්පවත්නා කාර්ය භාරදීම / Cloud Tasks"]
  Q --> A["Agent worker: මුලදී එක් පණිවිඩ වටයක handler"]
  A --> D
  A --> M["මාදිලි adapter"]
  M --> V["පුද්ගලික vLLM / වින්‍යාස කළ gateway"]
  A -. අනාගත retrieval සහ නිර්මිත ගොනු .-> G[("Cloud Storage / retrieval index")]
```

සංචාලනය, ප්‍රවේශ පහසුකම්, server තහවුරු කිරීමට පෙර තාවකාලික දර්ශනය, වලංගු කළ API භාවිතය සහ stream subscriptions frontend වගකීම් වේ. සත්‍යාපනය, අවසර පාලනය, chat/model ප්‍රතිපත්ති, දත්ත සුරැකීම හා පොදු run ගිවිසුම BFF වගකීම් වේ. Inference සහ අනාගත සම්බන්ධීකරණය workers සතුය. vLLM, LiteLLM, ADK, MCP servers හෝ ගබඩා සේවා වෙත සම්බන්ධ වන්නේ server-side adapters පමණි.

මුල් worker එක පෙළ ජනනය කරන එක් වටයක් ක්‍රියාත්මක කරයි. බහු-agent සම්බන්ධීකරණය හා අනුමැති පසුවට කල් දමා ඇත. භාරගත් ධාවන process restart පසුත් පවතින තෙක්, නව සේවාවක් වෙනුවට පවතින කල්පවත්නා dispatcher එකක් backend නඩත්තුකරුවන්ට භාවිත කළ හැක. බ්‍රවුසර ගිවිසුම නොවෙනස්ව පවතී.

## 5. තාක්ෂණික හා deployment තීරණ

| ක්ෂේත්‍රය    | තීරණය සහ හේතුව                                                                                                         |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| UI/runtime | Svelte, SvelteKit සහ strict TypeScript; පරීක්ෂා කළ frontend සමඟ ගැළපෙන අතර විශේෂාංග අනුව සංරචක වෙන් කළ හැක                |
| ශෛලිය       | වර්ණ, ඉඩ, අකුරු, focus සහ පසුබිම් සඳහා Tailwind හා CSS design tokens                                                       |
| දර්ශනය කිරීම  | Static SPA; සත්‍යාපිත සංවාද පොදු සෙවුම් යන්ත්‍රවලට index කිරීම අවශ්‍ය නැත. මුලදී JavaScript අවශ්‍ය බව පිළිගෙන ආරම්භක වේගය පරීක්ෂා කරන්න |
| Hosting    | BFF සමඟ එකම origin පිටුපස static host; නිෂ්පාදන host එක T00 හිදී platform වගකිවයුතු පාර්ශ්වය තෝරයි                               |
| State      | විශේෂාංගයට සීමිත කුඩා Svelte stores/controllers; සියල්ල රඳවන එක් global store එකක් නොයොදන්න                                   |
| HTTP       | `credentials: 'include'` සහිත typed `fetch` wrapper එකක්; සාපේක්ෂ `/api/v1` URL                                         |
| Streaming  | අවලංගු කිරීම, replay සහ snapshots සමඟ state ගැළපීම පැහැදිලිව හැසිරවන fetch මත SSE reader එකක්                                |
| වලංගුකරණය   | HTTP/event සීමාවල ධාවන කාලීන schema; එකඟ ගිවිසුමෙන් වර්ග නිපදවීම හෝ ජනනය කිරීම                                                  |
| පරීක්ෂණ      | Vitest, Svelte Testing Library සහ Playwright; බ්‍රවුසර මට්ටමේ cookie තහවුරු කිරීම අවශ්‍යය                                    |
| මෙවලම්      | npm lockfile, ESLint හා Prettier; T01 හිදී සහාය ලැබෙන ගැළපෙන අනුවාද නිශ්චිතව බැඳ තබයි                                       |

යොමු යෙදුම Svelte `^5.53.10` සහ SvelteKit `^2.5.27` දක්වයි. එහි පැරණි engine පරාස හෝ dependencies විමසීමකින් තොරව පිටපත් නොකරන්න. තෝරාගත් Node/මෙවලම් අනුවාද සහ ගැළපීමේ සාක්ෂි T01 සටහන් කළ යුතුය.

SPA hosting සඳහා fallback ලේඛනයක් සහ client rendering අවශ්‍යය. `200.html` වැනි වෙන් කළ fallback එකක් සකසා `/c/{id}` වෙත සෘජු ඉල්ලීමක් පරීක්ෂා කරන්න. Edge එක SPA fallback ට පෙර `/api/*` යැවිය යුතුය; API දෝෂ API ප්‍රතිචාර ලෙසත් නොමැති assets සඳහා 404 ලෙසත් ලබාදිය යුතුය. [SvelteKit SPA උපදෙස්](https://svelte.dev/docs/kit/single-page-apps) බලන්න.

මෙම static යෙදුමට SvelteKit server routes හෝ server form actions එක් නොකරන්න. Server සීමාව BFF එකයි.

## 6. ඉලක්ක මොඩියුල සැකැස්ම

```text
src/
  routes/
    +layout.ts                 # බ්‍රවුසර දර්ශන වින්‍යාසය
    +layout.svelte             # වර්ණ තේමාව, දැනුම්දීම්, යෙදුම ආරම්භ කිරීම
    auth/+page.svelte          # username/password පිවිසුම
    (app)/+layout.svelte       # සැසි පරීක්ෂාව සහ ප්‍රතිචාරී ප්‍රධාන සැකිල්ල
    (app)/+page.svelte         # නොසුරැකි නව සංවාදය
    (app)/c/[id]/+page.svelte   # සුරැකි සංවාදය
  lib/
    api/                      # client, auth, chats, models, runs, SSE, schemas
    components/ui/            # බොත්තම්, dialogs, inputs, loading/error දර්ශන
    components/layout/        # ප්‍රධාන සැකිල්ල, පැති තීරුව, mobile drawer, පරිශීලක මෙනුව
    features/auth/            # සැසි store සහ sign-in හැසිරීම
    features/chats/           # ඉතිහාසය, පිටුගත කිරීම, මාතෘකා සෙවීම
    features/chat/            # සංවාද සටහන, පණිවිඩ ලිවීම, දර්ශනය, වට පාලනය
    features/models/          # නාමාවලිය, තේරීම, තේරීම් වලංගුකරණය
    assets/                   # import කරන assets
static/                       # පොදු assets
mocks/server/                 # දේශීය HTTP BFF, fixtures, පාලිත අවස්ථා
tests/e2e/                    # Playwright ක්‍රියාමාර්ග
docs/                         # නිෂ්පාදන හා ඉංජිනේරු නිර්වචන
```

දර්ශනයට පමණක් අදාළ සංරචකවල API ප්‍රවේශය නොතබන්න. Chat controller එක API adapters සහ අතුරු බලපෑම් නැති turn-state reducer එක සම්බන්ධ කරයි. සංරචක එම state දර්ශනය කර පරිශීලක ක්‍රියා යවයි. මුරපද, සැසි ID, prompts හෝ සංවාද සටහන් බ්‍රවුසර ගබඩාවේ සුරකින්න එපා. සංවේදී නොවන තේමා/පැති තීරු මනාප local storage හි තැබිය හැක.

## 7. සැසි හා සංචාලන ජීවන චක්‍රය

1. ආරක්ෂිත විශේෂාංග සංරචක පෙන්වීමට පෙර `GET /auth/session` ආරම්භ කරන්න. සැසිය නොදන්නා විට loading සැකිල්ලක් පෙන්වන්න; වෙනත් පරිශීලකයෙකුගේ cached දත්ත කිසිවිටෙක පෙන්වන්න එපා.
2. පිවිසී නැති පරිශීලකයා pre-login CSRF token එකක් ලබාගෙන username/password යවයි. සාර්ථක පිවිසුමකදී BFF සැසිය හා CSRF token අලුත් කරයි.
3. අවසර ඇති මාදිලි නාමාවලිය සහ සංවාද ලැයිස්තුව ලබාගන්න. සැසිය තහවුරු කළ පසුව පමණක් සුරැකි URL එක විවෘත කරන්න. නැවත යොමු කිරීමේ URL එකම origin යටතේ යෙදුම් මාර්ගයක්දැයි තහවුරු කරන්න.
4. 401 ලැබුණු විට subscriptions නවතා, පරිශීලකයට සීමිත state මකා, sign-in පෙන්වන්න. නැවත සත්‍යාපනය කර server දත්ත ලබාගන්න; generation එකක් ස්වයංක්‍රීයව නැවත ක්‍රියාත්මක නොකරන්න.
5. සාර්ථක logout එකකදී server සැසිය අවලංගු කර සියලු feature caches මකන්න. ජාල දෝෂයකදී retry ඉදිරිපත් කරන්න; server logout සාර්ථක බව නොපවසන්න.

නිෂ්පාදනයේදී `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` සහිත, `Domain` නොමැති opaque cookie එකක් භාවිත කරන්න. වෙනස්කම් සඳහා CSRF පරීක්ෂණ සහ සියලු සම්පත් අවසර BFF බලාත්මක කරයි. Client route guards දර්ශනය පමණක් පාලනය කරයි. ආරම්භය, rotation, කල් ඉකුත්වීම හා localhost හැසිරීම සඳහා [APIS](APIS.si.md) බලන්න. [OWASP සැසි උපදෙස්](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html) අනුව cookie ආරක්ෂාව සහ CSRF වෙනම පාලන වේ.

## 8. සංවාද හා ධාවන ජීවන චක්‍රය

හිස් `/` දර්ශනය නොසුරැකි කෙටුම්පතකි. මුල් ඉදිරිපත් කිරීමේදී chat එකක් සාදා, idempotency key සහ අපේක්ෂිත chat version සමඟ පණිවිඩය යවයි. 202 ලබාදීමට පෙර BFF එකම atomic ගනුදෙනුවකින් පරිශීලක පණිවිඩය, සහායක placeholder එක, run එක සහ කල්පවත්නා dispatch අභිප්‍රාය සුරකියි. අවසර ලත් ඉතිහාසය backend විසින්ම සකසයි; බලධාරී පෙර පණිවිඩ බ්‍රවුසරයෙන් ලබා නොගනී.

ලැබුණු run එකේ event stream එකට frontend සම්බන්ධ වේ. පසුව නාමාවලිය වෙනස් වුවත් run එකේ model ID නොවෙනස්ය. Server එක එක් chat එකකට එක් active run එකකට අවසර දෙයි; පළමු run එක ධාවනය වන අතර වෙනත් chat එකක් බැලිය හැක. Route මාරුවීම් කාර්යය අවලංගු නොකර subscription එකෙන් වෙන් වේ. නැවත එම සංවාදය විවෘත කිරීමේදී එහි snapshot හා active run ලබාගනී.

```mermaid
stateDiagram-v2
  [*] --> queued
  queued --> running
  queued --> cancelling
  running --> cancelling
  queued --> failed
  running --> failed
  running --> completed
  cancelling --> cancelled
  cancelling --> completed: සම්පූර්ණ වීම අවලංගු කිරීමට පෙර සිදුවිය
  cancelling --> failed
  completed --> [*]
  failed --> [*]
  cancelled --> [*]
```

Client එක `submitting`, `reconnecting` සහ `disconnected` දර්ශන තත්ත්ව ද වෙනම පවත්වා ගනී. ඒවා server run තත්ත්ව නොවේ. අවසන් server snapshots පිළිගත යුතු තත්ත්වය තීරණය කරයි. අර්ධ ප්‍රතිදානය failed/cancelled සලකුණක් සමඟ පවතී; එය සාර්ථකව සම්පූර්ණ වූ බව නොපෙන්වන්න.

Stop අවලංගු කිරීමේ ඉල්ලීමක් යවා අවසන් තත්ත්වය එන තෙක් රැඳෙයි. Fetch එක නවතා දැමීමෙන් දේශීය සම්බන්ධතාව පමණක් වැසේ. අවසන් වරට යෙදූ සිදුවීම් අනුක්‍රමයෙන් නැවත සම්බන්ධ වී replay අනුපිටපත් ඉවත් කරන්න. ලබාගත් message snapshot එකට එහිම event watermark ඇත; එබැවින් සුරැකි අර්ධ ප්‍රතිදානය දෙවරක් එකතු නොවේ. Replay කල් ඉකුත් වී ඇත්නම් පණිවිඩ නැවත ලබාගෙන run තත්ත්වය වරින්වර විමසන්න. නිශ්චිත event අර්ථ සඳහා [APIS](APIS.si.md) බලන්න.

## 9. ආරක්ෂාව, කාර්යසාධනය සහ මෙහෙයුම්

- සෑම chat, message, run, event subscription සහ model එකකටම server මත අවසර තහවුරු කරන්න. User/tenant සීමාව සැසියෙන් ගන්න; බ්‍රවුසරයෙන් එවන owner ID එකක් භාවිත නොකරන්න.
- Raw HTML අක්‍රිය කර, සබැඳි ආරක්ෂිත කර, මුලදී දුරස්ථ embedded අන්තර්ගතය අක්‍රිය කර Markdown දර්ශනය කරන්න. Code blocks ක්‍රියාත්මක නොවන පෙළ විය යුතුය.
- පුද්ගලික API ප්‍රතිචාර සඳහා no-store භාවිත කර offline සංවාද cache නොතබන්න. සීමාකාරී content security policy එකක් යොදා framing වැළැක්විය යුතුය.
- Provider keys, අභ්‍යන්තර service URL, මුරපද හා මූලාශ්‍ර ද්‍රව්‍ය බ්‍රවුසර bundles සහ logs වලින් ඉවත් තබන්න. දෝෂ විමර්ශනය සඳහා request/run ID, කාලය, තත්ත්වය හා model ID සටහන් කරන්න.
- Animation frame අනුව streaming දර්ශනය කාණ්ඩගත කරන්න. පරිශීලකයා ඉහළට ගිය විට scroll පිහිටීම රඳවන්න. මුළු ගිණුමම එක්වර නොගෙන ඉතිහාසය සහ පැරණි පණිවිඩ පිටු වශයෙන් ගන්න.
- භාරගත් runs සහ dispatch අභිප්‍රාය එකම ගනුදෙනුවකින් සුරකින්න. Replay ආරක්ෂිත workers භාවිත කර, පාලනයෙන් ගිලිහුණු runs නැවත ගළපන්න. මෙහෙයුම් state විශ්ලේෂණ event ගබඩාවක නොව Cloud SQL තුළ තබන්න.
- නිෂ්පාදන routing එක buffering නොකරන SSE හා heartbeat සඳහා ඉඩ දිය යුතුය. සැසි කල් ඉකුත්වීම, upstream දෝෂ හා timeout සැබෑ edge හරහා පරීක්ෂා කරන්න; Vite මත පමණක් නොකරන්න.

## 10. පසුවට කල් දැමූ තීරණ සහ පුළුල් කිරීමේ අවස්ථා

T00 යටතේ BFF repository/වගකීම, පරිශීලක නාමාවලිය/ගිණුම් සැපයීම, tenant මූලාශ්‍රය, frontend host හා සැබෑ inference මාර්ගය විසඳයි. සැබෑ සේවා නිකුතුවකට පෙර සහාය ලැබෙන backend execution ක්‍රමය සහ deployment කළ served-model ID තහවුරු කළ යුතුය.

RAG, uploads, run approvals, MCP tools සහ agent ක්‍රියාකාරකම් දර්ශනය අනාගත හැකියාවන් වේ. UI පාලන සක්‍රිය කිරීමට පෙර ඒවායේ backend අවසර සහ කල්පවත්නා workflow අර්ථ නිර්වචනය කළ යුතුය. [RAG_DESIGN](RAG_DESIGN.si.md) සහ [TASKS](TASKS.si.md) හි පසුවට කල් දැමූ වැඩ බලන්න.

## ක්‍රියාත්මක කළ දේශීය සංයුතිය (2026-12-05)

ස්වාධීන ක්‍රියාත්මක කිරීම `vite.config.ts` හි SvelteKit 3 වින්‍යාසය, `ssr=false`, adapter-static ප්‍රතිදානය `build/200.html` සහ `#lib/` imports භාවිත කරයි. ඉහත යොමු මාර්ග OpenWebUI පිළිබඳය; පිටපත් කළ යුතු ගොනු නොවේ. Design tokens `src/lib/styles/tokens.css` තුළ ඇත.

නිල metadata/messages state හිමිකරු `conversation-store.ts` ය. `submission-controller.ts` වෙනස් කළ නොහැකි, ප්‍රතිඵලය තහවුරු නොවූ ක්‍රියා රඳවයි. `run-controller.ts` දෘශ්‍ය ප්‍රවාහය හා සීමා කළ ප්‍රතිසාධනය පාලනය කරයි. සංචාලනය observers නවතයි; backend අවලංගු කිරීම ඉල්ලන්නේ Stop පමණි. Account epochs පැරණි ප්‍රතිචාර ප්‍රතික්ෂේප කරයි. Markdown raw HTML/images අක්‍රිය කර DOMPurify භාවිත කරයි.

සංවර්ධන BFF එක `mocks/server/` ය. නැවත භාවිත කළ හැකි දේශීය static පෙරදසුන `scripts/serve-static.ts` ය. මේවා සංවර්ධන/තහවුරු කිරීමේ මෙවලම් මිස බාහිර නිෂ්පාදන BFF එක නොවේ. ඉතිරි වගකිවයුතු පාර්ශ්ව හා සේවා කොන්දේසි [ඒකාබද්ධ කිරීමේ තීරණ](INTEGRATION_DECISIONS.si.md) තුළ ඇත.
