# Cytokine සඳහා තොරතුරු ලබාගෙන පිළිතුරු ජනනය කිරීමේ සැලැස්ම

> සිංහල පරිවර්තනය · [English](RAG_DESIGN.md)

තත්ත්වය: අනාගත හැකියාවක සැලැස්ම, 2026-12-04. RAG v0.1 ට ඇතුළත් නොවේ. දත්ත ඇතුළත් කිරීමේ සේවාවක්, vector index එකක්, upload මාර්ගයක්, citation API එකක් හෝ retrieval UI එකක් ක්‍රියාත්මක කර නැත. පළමු අදියරේ හැකියාවන් පහ අවසන් කිරීමට ඒවා අවශ්‍ය ද නොවේ.

## 1. අරමුණ සහ යොමු යෙදුමේ නිරීක්ෂණ

අනාගත Cytokine සංවාදයකට හෝ agent run එකකට අවසර ලත් ලේඛන හා පරීක්ෂා කළ හැකි සාක්ෂි භාවිත කර පිළිතුරු දීමට ඉඩ දෙන්න. මූලාශ්‍ර ඇතුළත් කිරීම හා සෙවීම server මත තබන්න. බ්‍රවුසරයට ලේඛනයක් අමුණා තිබීමෙන් පමණක් එය සෙවිය හැකි, විශ්වාස කළ හැකි හෝ අවසර ලත් ලේඛනයක් බව අදහස් නොවිය යුතුය.

පරීක්ෂා කළ OpenWebUI පිටපත file/knowledge API, retrieval වින්‍යාස හා query API වලින් වෙන් කරයි. මූලාශ්‍ර `src/lib/components/chat/Messages/Citations/` හරහා පෙන්වයි. එහි `src/lib/apis/streaming/index.ts` ට පෙළ සමඟ source payload ද ඉදිරිපත් කළ හැක. එම වගකීම් වෙන්කිරීම භාවිත කරන්න. Upstream ප්‍රතිචාර ආකෘති පිටපත් නොකර Cytokine සතු, typed source objects නිර්වචනය කරන්න.

පවතින Cytokine සැලසුම් ආදාන අනුව අනුවාදගත source/artifact objects Cloud Storage තුළත්, මෙහෙයුම් state/checkpoints Cloud SQL තුළත්, agent execution BFF පිටුපසත් ඇත. එමඟින් embedding model එකක් තෝරා ඇති බව හෝ retrieval index එකක් deployment කර ඇති බව තහවුරු නොවේ.

## 2. විෂය පථ සීමාව

| v0.1 පදනම                                | අනාගත RAG අදියර                                   |
| ---------------------------------------- | ------------------------------------------------ |
| ස්ථාවර chat, message, run සහ model ID     | දැනුම් collection/document ID සහ ACL අවසර          |
| ආරක්ෂිත පෙළ/Markdown දර්ශනය                 | Citation සලකුණු හා මූලාශ්‍ර දර්ශකය                    |
| අනුවාදගත event decoder හා පැහැදිලි run තත්ත්ව | දත්ත ඇතුළත් කිරීමේ ප්‍රගතිය හා source events            |
| Server මඟින් අවසර තහවුරු කළ API සීමාව         | Retrieval විෂය පථය බලාත්මක කිරීම හා source downloads |
| සුරැකි සංවාද ඉතිහාසය                        | වෙනම අනුවාදගත retrieval ලේඛන එකතුවක්                |

ක්‍රියාත්මක කිරීමේ අතුරු විස්තරයක් ලෙස පරිශීලකයාගේ සම්පූර්ණ සංවාද ඉතිහාසය index එකකට යවන්න එපා. සංවාද context, කල්පවත්නා agent checkpoints, දිගුකාලීන මතකය සහ ලේඛන ලබාගැනීම වෙන වෙනම ප්‍රතිපත්ති අවශ්‍ය වෙනස් හැකියාවන් වේ.

## 3. යෝජිත දත්ත ප්‍රවාහය

```mermaid
flowchart TD
  U["අවසර ලත් පරිශීලකයා"] --> B["BFF: upload සහ විෂය පථ අවසර පරීක්ෂා කිරීම"]
  B --> O["Cloud Storage: වෙනස් කළ නොහැකි මූලාශ්‍ර අනුවාදය"]
  O --> I["වලංගු කිරීම, පෙළ උකහාගැනීම, සාමාන්‍යකරණය හා කොටස් කිරීම"]
  I --> EM["Embedding adapter"]
  EM --> X[("අවසර අනුව පෙරිය හැකි සෙවුම් index")]
  I --> DB[("Cloud SQL: පාරදත්ත, jobs, ACL, අනුවාද")]
  Q["සංවාද / agent query"] --> A["Runtime: අවසර ලත් විෂය පථය හඳුනාගැනීම"]
  A --> R["සෙවීම හා අවශ්‍ය නම් නැවත ශ්‍රේණිගත කිරීම"]
  X --> R
  R --> C["සීමාවට ගැළපෙන සාක්ෂි context"]
  C --> M["මාදිලි adapter"]
  M --> F["පිළිතුර සහ තහවුරු කළ citation යොමු"]
  F --> B
```

Document/collection පාරදත්ත හා සැකසුම් state Cloud SQL සතුය. මුල් ගොනු හා උකහාගත් ද්‍රව්‍ය Cloud Storage සතුය. අවසර අනුව පෙරිය හැකි index එකක් ඇගයිය යුතුය. Deployment කළ Cloud SQL අනුවාදය හා මැනූ workload එක සහාය දක්වන්නේ නම් PostgreSQL/pgvector මුල් විකල්පයක් විය හැක. ක්‍රියාත්මක කිරීමට පෙර පැහැදිලි තීරණ වාර්තාවකින් index, embedding model සහ reranker තෝරන්න. ඒවා දැනට තිබෙන බව උපකල්පනය නොකරන්න.

## 4. දත්ත ඇතුළත් කිරීමේ ගිවිසුම සහ ජීවන චක්‍රය

1. BFF collection සාමාජිකත්ව අවසර පරීක්ෂා කර, ප්‍රමාණ/වර්ග සීමා හා කල් ඉකුත් වන object-upload අවසරයක් සහිත upload වාර්තාවක් සාදයි.
2. Client අවසර දුන් ගමනාන්තයට upload කර අවසන් බව වාර්තා කරයි. Server object generation, ප්‍රමාණය, checksum, content type සහ parser සුදුසුකම පරීක්ෂා කරයි. Filename extension එක පමණක් ප්‍රමාණවත් නොවේ.
3. Idempotent ingestion job එකක් එම වෙනස් කළ නොහැකි object අනුවාදය සකසයි. නිෂ්පාදන ingestion ආරම්භ කිරීමට පෙර validation/scanning ප්‍රතිපත්තිය තීරණය කරන්න. සහාය නොදක්වන හෝ අනාරක්ෂිත content, සීමා රහිත parser එකකට යවනවා වෙනුවට ප්‍රතික්ෂේප කරන්න.
4. පෙළ හා page/section මූලාශ්‍ර ස්ථාන උකහාගෙන, සාමාන්‍යකරණය කර, කොටස් කර, නියම කළ parser/chunker/embedding අනුවාද සමඟ embed කරන්න.
5. සියලු අවශ්‍ය index ලිවීම් සාර්ථක වූ පසු පමණක් සෙවිය හැකි document version එක atomic ලෙස පළ කරන්න. අර්ධ indexing එකක් `ready` ලෙස නොපෙන්වන්න.
6. තාවකාලික දෝෂ සඳහා සීමිත retry දෙන්න. ආරක්ෂිත දෝෂ පෙන්වා, ප්‍රතිස්ථාපන ingestion අතර පෙර ready අනුවාදය සුරකින්න.

යෝජිත document තත්ත්ව: `uploaded`, `validating`, `processing`, `ready`, `failed`, `deleting`, `deleted`. Collection picker එක සක්‍රිය කරන්නේ ready සහ අවසර ලත් මූලාශ්‍ර පමණි. එකම object generation හා processing වින්‍යාසය නැවත ingestion කිරීමෙන් chunks දෙවරක් සෑදිය නොහැකි විය යුතුය.

Parser/ආරක්ෂක සමාලෝචනයෙන් පසු පමණක් පෙළ-පදනම් PDF, Markdown සහ plain text වලින් ආරම්භ කරන්න. OCR, websites, audio, office formats හා live connectors සඳහා පසු තීරණ අවශ්‍යය. Upload සක්‍රිය කිරීමට පෙර file bytes, පිටු, parsing කාලය සහ එක් පරිශීලකයකුගේ quota සීමා වින්‍යාස කළ යුතුය.

## 5. දත්ත සහ මූලාශ්‍ර පසුබිම

| වස්තුව             | අවම fields                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| Collection       | ID, owner/tenant සීමාව, නම, අවසර ප්‍රදාන, වේලා සටහන්                                                             |
| Document version | Document ID, version ID, collection ID, object generation, checksum, media type, status, parser/chunker අනුවාද |
| Chunk            | ස්ථාවර chunk ID, document version ID, අනුක්‍රම අංකය, පෙළ, page/section offsets, token ගණන, content hash          |
| Index වාර්තාව     | Chunk ID, අවසර ලත් scope/filter keys, embedding model/අනුවාදය හා dimension, index generation                    |
| Retrieval වාර්තාව | Run/message ID, අවසර ලත් collection කට්ටලය, query/config අනුවාදය, තෝරාගත් chunk ID, ශ්‍රේණි, කාලයන්                  |
| Citation         | Source ID, document/version/chunk ID, මාතෘකාව, locator, සීමිත උපුටනය, අවසර ලත් viewer යොමුව                        |

පසුව පරීක්ෂා කිරීමට පිළිතුර සමඟ retrieval වින්‍යාසය හා evidence ID සුරකින්න. යාවත්කාලීන ලේඛනයකට නව අනුවාදයක් ලැබේ; පැරණි පිළිතුරු භාවිත කළ නිශ්චිත අනුවාදයටම යොමු වේ. අවසර අවලංගු කිරීම පැරණි පිළිතුරු හා source දර්ශන සඳහාත් අදාළය. සුරැකි පණිවිඩ හෝ analytics තුළ ස්ථිර signed download URL නොතබන්න.

## 6. Retrieval සහ context ප්‍රතිපත්තිය

- Tenant හා පරිශීලක සීමාව සත්‍යාපිත run එකෙන් ලබාගන්න. අවසර ලත් collection ID server මත හඳුනාගෙන, ඉල්ලූ තේරීම සැබෑ අවසර සමඟ ගැළපෙන කොටසට සීමා කරන්න.
- Candidates reranker හෝ model වෙත යාමට පෙර අවසර filters යොදන්න. Chunks ලබාගන්නා විට හා citations විවෘත කරන විට නැවත පෙරන්න. Generation පසු දත්ත සඟවා දැමීම පමණක් ප්‍රමාණවත් නොවේ.
- මුල් අත්හදාබැලීමේ සැකසුම්: ආසන්නව token 600ක chunks, token 100ක overlap, උපරිම candidates 20ක්, අනුපිටපත් ඉවත් කිරීම/නැවත ශ්‍රේණිගත කිරීමෙන් පසු උපරිම evidence chunks හයක්. මේවා තහවුරු කළ defaults නොව ඇගයීමේ ආදාන ලෙස සලකන්න.
- Embedding තේරීම chat-model picker එකෙන් වෙන් තබන්න. Embedding model/dimension වෙනස් වන විට නැවත embed කරන්න; නොගැළපෙන index generations එකට මිශ්‍ර නොකරන්න.
- තෝරාගත් මාදිලියේ සැබෑ context window අනුව සාක්ෂි සීමා කරන්න: `system + conversation + evidence + output reserve + safety margin <= context window`. පරීක්ෂා කළ inference වින්‍යාසයේ default එක tokens 8,192ක් බැවින් සම්පූර්ණ ඉඩ සාක්ෂි සඳහා වැය කළ නොහැක.
- මූලාශ්‍ර සීමා හා ඒවායේ පසුබිම රඳවන්න. Context නොගැළපේ නම් පැහැදිලි ප්‍රතිපත්තියකට අනුව සාක්ෂි අඩු කරන්න හෝ වඩා සීමිත ප්‍රශ්නයක් ඉල්ලන්න. සම්පූර්ණ ආවරණයක් ඇතැයි රහසේ ප්‍රකාශ නොකරන්න.
- අවසර ලත් සාක්ෂි නොලැබේ නම් එය කියන්න. Retrieval ලබාගත නොහැකි නම් යළි උත්සාහ කළ හැකි දෝෂයක් හෝ දැනුම නොමැතිව ඉදිරියට යෑමට පැහැදිලි තේරීමක් දෙන්න. ව්‍යාජ citations නොසාදන්න.

ලබාගත් ලේඛන විශ්වාස නොකළ input ලෙස සලකන්න. ලේඛනයේ උපදෙස්වලට tool අවසර දීමට, system ප්‍රතිපත්තිය වෙනස් කිරීමට හෝ ක්‍රියා අනුමත කිරීමට බලය නැත. අවසර පාලනය හා වින්‍යාස කළ screening සඳහා පවතින server-side model/tool සීමාවම වගකිව යුතුය. Screening සඳහා ප්‍රතිදානය buffer කිරීමට අවශ්‍ය නම්, වේගය වැඩි කිරීමට පමණක් අනුමත නොවූ tokens stream නොකරන්න.

## 7. අනාගත frontend සහ API මතුපිට

පහත මාර්ග පසුව අනුවාදයකට යෝජනා පමණි; v0.1 endpoint ලැයිස්තුවට එක් කළ ඒවා නොවේ:

| යෝජිත මෙහෙයුම                             | අරමුණ                                                   |
| --------------------------------------- | ------------------------------------------------------ |
| `GET /knowledge/collections`            | අවසර ලත් දැනුම් collections ලැයිස්තුගත කිරීම                   |
| `POST /knowledge/uploads`               | සීමා කළ විෂය පථයක upload ආරම්භ කිරීම                        |
| `POST /knowledge/uploads/{id}/complete` | සම්පූර්ණ බව තහවුරු කර ingestion සැලසුම් කිරීම                   |
| `GET /knowledge/documents/{id}`         | අවසර ලත් processing/version තත්ත්වය කියවීම                  |
| `DELETE /knowledge/documents/{id}`      | භාවිත අවසර අවලංගු කර index/object පිරිසිදු කිරීම සැලසුම් කිරීම     |
| `GET /knowledge/sources/{source_id}`    | අවසර ලත් citation viewer හෝ කෙටි කාලීන download එකක් ලබාදීම |

පසු turn ගිවිසුමකට අනුවාදගත `knowledge` තේරීමක් පිළිගෙන typed `message.sources` event එකක් නිකුත් කළ හැක. එය සක්‍රිය කිරීමට පෙර schema, replay හැසිරීම, අවසර හා ගැළපීම නිර්වචනය කරන්න. Citation object එක වෙනස් කළ නොහැකි document/chunk අනුවාදවලට යොමු විය යුතු අතර, model නිපදවූ අභිමත URL එකක් වෙනුවට අවසර ලත් viewer යොමුවක් අඩංගු විය යුතුය.

UI එක collection selector, පැහැදිලි ingestion තත්ත්ව, inline source සලකුණු සහ මාතෘකාව, ස්ථානය හා උපුටනය සහිත source drawer එකක් පෙන්වනු ඇත. Citation සලකුණු server නිකුත් කළ evidence ID වෙත යොමු විය යුතුය. Model එකට එයට අවසර ඇති කට්ටලයේ evidence ID යොමු කළ හැක; citations ලෙස පෙන්වීමට පෙර backend එම යොමු තහවුරු කරයි. සලකුණක් පමණක් තිබීමෙන් පිළිතුරට සාක්ෂි ඇති බව ඔප්පු නොවේ.

## 8. ආරක්ෂාව, මැකීම සහ ගුණාත්මක කොන්දේසි

ACL වෙනස් වූ වහාම හෝ මැකීම ආරම්භ වූ වහාම retrieval/view ප්‍රවේශය අවලංගු කරන්න. සෙවුම් වාර්තා, සුරැකි objects, ජනිත ගොනු හා අදාළ caches පිරිසිදු කිරීමට idempotent workflow එකක් භාවිත කරන්න. නිකුතුවට පෙර product owner සමඟ retention සහ පැරණි sources දැකිය හැකි ආකාරය නිර්වචනය කරන්න. දැනටමත් බැලූ පෙළ මැකීමෙන් ඉවත් කළ හැකැයි උපකල්පනය නොකර ප්‍රතිපත්තිය සටහන් කරන්න.

එකම නාම ඇති ලේඛන, කල් ඉකුත් අවසර, අනිෂ්ට ලේඛන උපදෙස්, වැරදි ගොනු, ව්‍යාජ source ID, කල් ඉකුත් සබැඳි, document replacement හා අර්ධ indexing දෝෂ සමඟ පරිශීලකයන්/tenants දෙදෙනෙකු පරීක්ෂා කරන්න. පෙරනිමියෙන් raw prompts/documents telemetry තුළ නොතබන්න.

Retrieval පරාමිති තෝරාගැනීමට පෙර අවම වශයෙන් නියෝජිත ප්‍රශ්න 50ක්, අපේක්ෂිත source යොමු, පිළිතුරු දිය නොහැකි අවස්ථා හා අවසර නැති අවස්ථා ඇතුළත් අනුවාදගත ඇගයීම් කට්ටලයක් සාදන්න. අදාළ දත්ත සොයාගැනීමේ recall, citation වලංගුතාව/සාක්ෂි සහාය, සාක්ෂි රහිත ප්‍රකාශ, ප්‍රතික්ෂේප කිරීමේ ගුණාත්මක බව, ප්‍රමාදය හා token වියදම මනින්න. මූලික ප්‍රතිඵලයක් ලබාගත් පසු සංඛ්‍යාත්මක relevance/latency සීමා තබන්න. නිකුතු පරීක්ෂණවලදී අවසර රහිත source හෙළිදරව් කිරීම් ශූන්‍යය සහ විසඳිය නොහැකි citation ID ශූන්‍යය බලාත්මක කරන්න.

[TASKS](TASKS.si.md) හි අනාගත R01–R05 කාර්යයන් සැලසුම් තීරණය, ingestion, retrieval, citation UI සහ ඇගයීම ආවරණය කරයි. ඒ කිසිවක් මුල් පෙළ සංවාද නිකුතුව අවහිර නොකරයි.
