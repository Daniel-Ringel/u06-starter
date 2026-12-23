# Min vecka

## Om appen

Min vecka är en app där användaren kan spara olika aktiviteter med tider. Appen säger till om olika aktiviteter krockar på grund av tiderna. Användaren kan också ta bort sparade aktiviteter.

[Min vecka live](https://daniel-ringel.github.io/u06-starter/)

Kör lokalt:

    npm install
    npm run dev

Öppna sedan localhost:5173/u06-starter/

## Plan

1. Först bytte jag ut ListItem mot min egen typ CalendarEvent och lade till kontroller för de nya fälten i parse.ts.

2. Sedan gjorde jag priset till en union, PriceStatus, med paid, free och soldOut, och byggde den i parse.ts med toPriceStatus.

3. Sedan byggde jag kortet. Jag lade till datum och tid, plats, kategori och pris. Knappen för att spara och ta bort kom senare, eftersom resten av kortet behövde vara klart först.

4. Efter det gjorde jag så att man kan spara. När man klickar på Spara läggs evenemangets id i en array med nummer, som sparas i localStorage. Klickar man igen tas det bort med filter. När sidan laddas om läses listan tillbaka från localStorage och kontrolleras först. Sparade evenemang visar Sparad på knappen.

5. Sedan fick de sparade evenemangen en egen lista, sorterad efter tid. Om två sparade aktiviteter överlappar, så att man inte hinner med båda, visar appen en röd varning om att de krockar.

6. Jag lade också till VG-delarna, som Pick, Readonly och SavedEvent. Sedan testade jag med trasig data. Ett kort visade Invalid Date, eftersom starttiden inte var ett riktigt datum, så jag lade till en kontroll som hoppar över sådana evenemang.

7. Sist publicerade jag appen med GitHub Pages.

Det som ändrades på vägen var att sparade evenemang först visades två gånger, både i den sparade listan och i listan under. Korten i den sparade listan gick inte att klicka av, så det blev förvirrande. Därför ändrade jag det så att ett sparat evenemang flyttas upp till sin egen lista i stället för att visas dubbelt.

## Typerna i min app

### Datans väg

Datan hämtas med fetchJson i api.ts och kommer tillbaka som unknown. I parse.ts kollar parseList först att datan är ett objekt och inte null. Om listan events saknas kastas ett fel, och appen visar felmeddelandet. Sedan kontrolleras varje del i parseItem. Ett giltigt evenemang blir en CalendarEvent, och ett trasigt blir null och hoppas över. Här blir också price och soldOut ett enda fält, PriceStatus. Jag gjorde det till ett fält, eftersom två fält kan säga emot varandra, till exempel gratis och fullbokat samtidigt. Med PriceStatus kan det bara vara ett av dem. I main.ts läggs evenemangen i state.items som en array, och render delar upp dem i min vecka och resten. Sist gör render.ts ett kort av varje evenemang, och då får det också veta om det är sparat, som en SavedEvent.

### De sju delarna

#### 1. Egna typer

CalendarEvent är min egen typ för ett evenemang. Den har id, title, category, start, end, place och price. Jag valde type i stället för interface, eftersom jag också behövde unions som PriceStatus, och det går bara med type.

- [CalendarEvent](src/types.ts#L27)

#### 2. Discriminated union med switch och assertNever

PriceStatus är en union med tre lägen: paid med ett belopp, free och soldOut. Den byggs i parse.ts med toPriceStatus, där fullbokat går först, eftersom ett fullbokat evenemang inte går att boka även om det är gratis. Sedan kommer gratis, annars betalt. I render.ts visar priceLabel rätt text för varje läge med en switch. Om ett läge saknas i switchen ger assertNever ett fel, så att jag inte glömmer något.

- [PriceStatus](src/types.ts#L37)
- [toPriceStatus](src/parse.ts#L71)
- [priceLabel](src/render.ts#L92)

#### 3. Type guard för unknown

isNumberArray är en type guard som kollar att värdet är en array med bara nummer. Jag använder den när savedIds läses från localStorage med readStored. När jag testade att skriva banana i localStorage kraschade inte appen, utan listan blev tom i stället.

- [isNumberArray](src/parse.ts#L77)
- [readStored](src/parse.ts#L85)
- [savedIds](src/main.ts#L46)

#### 4. import type

I render.ts hämtar jag CalendarEvent, PriceStatus och SavedEvent med import type. Typerna finns bara när jag skriver koden, och försvinner när Vite gör om den till JavaScript. Med import type tas de bort helt, och verbatimModuleSyntax i tsconfig kräver det.

- [import type i render.ts](src/render.ts#L6)

#### 5. Intersection

SavedEvent är en CalendarEvent och { saved: boolean } ihopsatta med &. Kortet får en SavedEvent, så att det vet om evenemanget är sparat. Då visar knappen Spara eller Sparad.

- [SavedEvent](src/types.ts#L48)
- [itemToElement](src/render.ts#L10)

#### 6. Egen generisk funktion

readStored är en generisk funktion som läser ett värde från localStorage och kollar det med en type guard. Om värdet är fel används ett reservvärde i stället. Jag använder den två gånger i main.ts. TypeScript räknar själv ut T, så för savedIds blir T en lista med nummer, och för lastLoaded blir T text.

- [readStored](src/parse.ts#L85)
- [savedIds och lastLoaded](src/main.ts#L46)

#### 7. Utility types

Jag använder två utility types. I week.ts är TimeSlot en Pick av CalendarEvent, som bara tar start och end, eftersom det är allt hasClash behöver. I render.ts får kortet en Readonly SavedEvent, så att kortet bara kan läsa evenemanget och inte ändra det.

- [TimeSlot](src/week.ts#L3)
- [itemToElement](src/render.ts#L10)

### tsconfig.json

- strict: TypeScript kollar extra noga. Utan den hade jag inte fått en varning när end kan vara null, och felet hade märkts först i webbläsaren.
- noUnusedLocals: Varnar när en variabel aldrig används. Utan den hade gammal kod legat kvar utan att jag märkte det, som när hasClash inte användes än.
- verbatimModuleSyntax: Kräver att typer hämtas med import type. Utan den hade jag kunnat blanda ihop typer och vanlig kod i mina imports.

[tsconfig.json](tsconfig.json)

## Reflektion

**TypeScript-bugg:** TypeScript gav felet Expected 2 arguments, but got 3, när jag skickade de sparade id:n till renderList. Funktionen tog bara emot två saker, så jag lade till en tredje parameter för de sparade id:n.

**DevTools-bugg:** Med ?source=trasig och DevTools såg jag ett kort som visade Invalid Date, eftersom starttiden inte var ett riktigt datum. Jag lade till en kontroll i parseItem som hoppar över sådana evenemang.

**Nästa gång:** Nästa gång skulle jag göra fler små övningar på de nya TypeScript-delarna tidigare, innan jag bygger, så att jag förstår dem bättre när jag fastnar.

**Eget beslut:** Jag bestämde att ett evenemang utan sluttid aldrig räknas som en krock, eftersom man inte vet hur länge det håller på.

**AI-hjälp:** Jag fick hjälp av AI med typen för end, hur dagen visas på kortet, insidan av isNumberArray, krock-loopen i render och uppsättningen av GitHub Pages.