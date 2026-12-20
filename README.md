# FarmMatch

FarmMatch is een mobiele demo voor veehouders die runderen zoeken voor fokkerij, aankoop of verkoop. Twee fictieve gebruikers kunnen op één toestel wederzijdse interesse tonen en een tekstgesprek voeren.

**Groep:** de groepsvermelding staat in de indienings-README.

## Starten

Gebruik Node.js 24 LTS met npm en Expo Go dat Expo SDK 57 ondersteunt. Open een terminal in de projectmap met `package.json`.

```sh
npm install
npx expo start
```

Open de QR-code met Expo Go op een Android-toestel op hetzelfde lokale netwerk. Voor een reeds gestarte Android-emulator druk je op `a`. Op iOS kun je met een compatibele Expo Go-versie de QR-code via de camera openen. Voor de eerste installatie heb je internet nodig. Expo serveert de app tijdens ontwikkeling. De appgegevens worden rechtstreeks op het toestel opgeslagen.

## Demo met twee accounts

| Account | E-mailadres | Democode |
| --- | --- | --- |
| Noor Demo · Hoeve De Linde | `demo-a@example.test` | `farmmatch` |
| Sam Demo · Hoeve Het Veld | `demo-b@example.test` | `farmmatch` |

1. Meld aan als Noor. Open Bella in **Ontdek** en toon interesse. Je kunt vanuit de kaart ook naar rechts swipen voor interesse of naar links om over te slaan.
2. Meld af in **Mijn profiel**. Meld aan als Sam en toon interesse in Bruno. De wederzijdse match verschijnt op het tabblad **Matches**.
3. Open de match, verstuur een bericht en wissel terug naar Noor om het te lezen en te beantwoorden. Bekijk ontvangen interesses en matches van deze maand bij **Mijn dieren**.
4. Maak via **Mijn dieren** een concept aan, sla het opnieuw als actief dier op en bekijk het vanuit het andere account. Gebruik bij registratie fictieve gegevens met een adres dat eindigt op `@example.test`.

## Wat werkt

- Fictieve profielen registreren, lokaal aanmelden en afmelden, profiel en standaardzoekregio aanpassen.
- Runderen aanmaken, bewerken, verwijderen en publiceren als actief dier of bewaren als concept. Elk rund heeft een rasillustratie.
- Ontdekken, dierdetails bekijken, swipen en filteren op ras, leeftijd, regio, geslacht en doel.
- Per dier interesse tonen of overslaan, wederzijdse matches vormen, lokaal chatten, ongelezen berichten weergeven en activiteitsstatistieken bekijken.

React Native en Expo Router verzorgen de schermen en navigatie. Een gedeelde Context laadt de fictieve startgegevens bij de eerste start. AsyncStorage bewaart wijzigingen aan profielen, dieren, filters, likes, matches en berichten. Na het volledig sluiten van de app meld je opnieuw aan om de gegevens te bekijken.

## Grenzen van deze versie

- Aanmelding is een lokale demoselectie met een gedeelde code. Gebruik uitsluitend fictieve gegevens. Echte authenticatie, online communicatie, accountsynchronisatie en pushmeldingen tussen toestellen vallen buiten deze versie.
- Fase 1 voorzag een backend, gebruikerscommunicatie en eigen dierfoto’s. De lokale uitvoering bewaart alle gegevens en tekstgesprekken op één toestel en gebruikt meegeleverde rasillustraties. Chat ondersteunt tekstberichten.
- De filters werken met provincies en gewesten. De kilometerstraal uit het ontwerp van fase 2 is niet geïmplementeerd.
- Gegevens uit de vroegere Spring Boot-versie worden niet geïmporteerd. De demo start met eigen fictieve gegevens.
