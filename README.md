# FarmMatch

FarmMatch is een mobiele demo voor veehouders die runderen zoeken voor fokkerij, aankoop of verkoop. Twee fictieve gebruikers kunnen op één toestel wederzijdse interesse tonen en een tekstgesprek voeren.

**Groep:** de groepsvermelding staat in de indienings-README.

## Starten

Gebruik Node.js 24 LTS met npm en Expo Go voor Expo SDK 58. Start de Android-emulator in Android Studio en verbind je laptop en iPhone met hetzelfde lokale netwerk. Voer vanuit de map met `package.json` uit.

```sh
npm ci
npx expo login
npx expo start --go --lan --port 8083
```

Meld je op je iPhone in Expo Go aan met hetzelfde Expo-account als in de terminal. Druk op `a` om FarmMatch op de emulator te openen. Scan de QR-code uit dezelfde terminal met de Camera-app op je iPhone en open de link in Expo Go. Geef Expo Go toegang tot het lokale netwerk als iOS daarom vraagt.

Laat de terminal open terwijl je op beide toestellen test. Elk toestel bewaart zijn eigen FarmMatch-gegevens. Het Expo-account staat los van de fictieve accounts waarmee je in FarmMatch aanmeldt.

## Demo met twee accounts

| Account | E-mailadres | Wachtwoord voor de demo |
| --- | --- | --- |
| Noor Demo · Hoeve De Linde | `demo-a@example.test` | `farmmatch` |
| Sam Demo · Hoeve Het Veld | `demo-b@example.test` | `farmmatch` |

De aanmelding is lokaal gesimuleerd. Gebruik uitsluitend fictieve gegevens. Een geldig adres zoals `test@test.com` en een willekeurig niet-leeg fictief wachtwoord volstaan. Bij de eerste aanmelding maakt FarmMatch een basisprofiel aan. Via **Maak een account** kun je naast het adres ook je profielgegevens meteen invullen. Het wachtwoord wordt niet bewaard.

1. Meld aan als Noor of Sam. Open **Matches** en verstuur een bericht in het bestaande gesprek. Wissel van account via **Profiel → Afmelden** om het bericht te lezen.
2. Bij een verse installatie staan voor elk demoaccount zonder filters minstens tien dieren klaar in **Ontdek**. Swipe rechts voor interesse en links om over te slaan.
3. Probeer een nieuwe match. Toon als Noor interesse in Sofie van Het Wilgenhof. Kies hiervoor **Antwerpen** en **Jersey** in de filters. Meld daarna aan als Ellis met `contact@wilgenhof.example` en een fictief wachtwoord. Toon interesse in Bruno van Hoeve De Linde om de wederzijdse match te vormen.
4. Maak in **Mijn dieren** een concept aan. Open **Concepten** en kies **Publiceren**. Andere accounts kunnen het dier daarna vinden in **Ontdek**. Via **Bewerk** kun je een actief dier terugzetten naar concept.

## Wat werkt

- Fictieve profielen registreren, lokaal aanmelden en afmelden, profiel en standaardzoekregio aanpassen.
- Runderen aanmaken, bewerken, verwijderen en publiceren als actief dier of bewaren als concept. Elk rund heeft een rasillustratie.
- Ontdekken, dierdetails bekijken, swipen en filteren op ras, leeftijd, regio, geslacht en doel.
- Per dier interesse tonen of overslaan, wederzijdse matches vormen, lokaal chatten, ongelezen berichten weergeven en activiteitsstatistieken bekijken.

React Native en Expo Router verzorgen de schermen en navigatie. Een gedeelde Context laadt de fictieve startgegevens bij de eerste start. Een oudere installatie wordt één keer aangevuld. Bestaande profielen, dieren, beoordelingen, filters, matches en berichten blijven bewaard. AsyncStorage bewaart wijzigingen aan profielen, dieren, filters, likes, matches en berichten. Na het volledig sluiten van de app meld je opnieuw aan om de gegevens te bekijken.

## Grenzen van deze versie

- Aanmelding is een lokale simulatie. Gebruik uitsluitend fictieve gegevens en wachtwoorden. Beveiligde productieauthenticatie, online communicatie, accountsynchronisatie en pushmeldingen tussen toestellen vallen buiten deze versie.
- Fase 1 voorzag een backend, gebruikerscommunicatie en eigen dierfoto’s. De lokale uitvoering bewaart alle gegevens en tekstgesprekken op één toestel en gebruikt meegeleverde rasillustraties. Chat ondersteunt tekstberichten.
- De filters werken met provincies en gewesten. De kilometerstraal uit het ontwerp van fase 2 is niet geïmplementeerd.
- Gegevens uit de vroegere Spring Boot-versie worden niet geïmporteerd. De demo start met eigen fictieve gegevens.
