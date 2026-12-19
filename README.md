# FarmMatch

FarmMatch helpt veehouders runderen te vinden voor fokkerij, aankoop of verkoop. Bij wederzijdse interesse kunnen ze een tekstgesprek starten.

**Groep:** de groepsvermelding staat in de indienings-README. Eén familienaam moet nog worden aangevuld.

## Benodigdheden

- Node.js 24 LTS met npm.
- JDK 21 en Apache Maven 3.9 of nieuwer. Controleer met `mvn -version` welke Java-versie Maven gebruikt.
- Android Studio met Android SDK, een gestarte Android-emulator en Expo Go voor Expo SDK 57 op de emulator.
- Internet voor de eerste installatie van de npm- en Maven-pakketten.

## Starten op de Android-emulator

Open twee terminals in de projectmap. Start de backend in terminal 1.

```powershell
cd backend
mvn spring-boot:run
```

Wacht tot de backend op poort 8080 draait. Start daarna Expo in terminal 2 vanuit de projectmap.

```powershell
npm install
npx expo start --localhost
```

Druk op `a` wanneer Expo gestart is. De emulator bereikt de lokale API via `http://10.0.2.2:8080/api`. Zorg dat poort 8080 vrij is.

## Demo met twee accounts

Maak in de app twee fictieve accounts en per account een actief dier aan. Of voer in PowerShell vanuit de projectmap `& .\backend\demo.ps1` uit nadat de backend gestart is. Het script maakt twee fictieve accounts met elk een actief dier aan en toont de inloggegevens.

1. Bij **Mijn dieren** kun je een dier toevoegen of bewerken. Vul naam, leeftijd, gewicht en gezondheidsstatus in, kies een ras, laat de standaardillustratie staan en sla het dier actief op.
2. Bekijk het dier vanuit het andere account in **Ontdek**. Probeer de filters en toon met beide accounts interesse in elkaars dier. Swipe naar rechts voor interesse en naar links om over te slaan.
3. Open de wederzijdse match en verstuur een bericht. Sluit op Android zo nodig eerst het toetsenbord om **Verstuur** te bereiken. Bekijk het ongelezen bericht vanuit het andere account.

## Wat werkt

- Registreren, inloggen, afmelden en profiel en standaardzoekregio aanpassen.
- Dieren ontdekken, details bekijken, filteren, swipen, interesse tonen en overslaan.
- Dieren aanmaken, bewerken en verwijderen met een rasillustratie, als actief dier of als concept.
- Wederzijdse matches, tekstgesprekken, ongelezen berichten en activiteitsstatistieken.

De mobiele app gebruikt React Native, Expo Router, TypeScript, Fetch en AsyncStorage. Spring Boot en Spring Security verzorgen de API. Bij bovenstaande start bewaart H2 accounts, dieren, beoordelingen, matches, berichten en fotoreferenties onder `backend/data`. Eventuele eigen fotobestanden staan in `backend/data/photos`. Na een backendherstart meld je opnieuw aan. De lokale filters blijven per account op het toestel beschikbaar.

## Bekende beperkingen

- Eigen foto's werken gedeeltelijk op Android. De systeemfotokiezer en miniaturen zijn getest. Opslaan met geselecteerde bestanden mislukte in de praktijktest. Bij het ophalen van eigen foto's kreeg Android HTTP 401 en verscheen de rasillustratie.
- Het Android-toetsenbord kan in chat de invoerbalk en verzendknop bedekken. Sluit het toetsenbord om het getypte bericht te versturen.
- De zoekfilter gebruikt provincie of gewest. Chat ondersteunt tekstberichten.
