# Begrippen

| **Begrip** | **Betekenis** |
|---|---|
| Recept | Naam, foto, ingrediënten (per portie) en bereidingsstappen |
| Ingrediënt | Een item uit de vaste ingrediëntenlijst: naam en een vaste eenheid (g, ml of stuk). Een recept noemt per ingrediënt de hoeveelheid per portie |
| Bereiding | Een kookmoment: een recept × aantal porties op een datum |
| Bakje | Eén portie uit een bereiding, met een status: gepland, op voorraad, gegeten of weggegooid. Is ingepland (gekoppeld aan een dag en maaltijdmoment) of vrij |
| Maaltijdmoment | Ontbijt, lunch of diner, elk met een tijdstip. Je stelt zelf in welke je gebruikt en hoe laat ze zijn |
| Prepvoorraad | Alle bakjes die je in huis hebt |
| Ingrediëntenvoorraad | (V2) Hoeveel je in huis hebt van je voorraadartikelen: ingrediënten die je in bulk koopt, zoals kip en rijst |

# MVP

## Recepten

*Als gebruiker wil ik recepten opslaan, zodat ik ze later kan inplannen.*

- Een recept heeft een naam (verplicht), een foto (optioneel), minimaal één ingrediënt en nul of meer stappen.
- Stappen staan in een vaste volgorde die je kunt aanpassen.
- Je voert een recept in voor een aantal porties naar keuze. De app rekent de hoeveelheden om naar 1 portie en slaat ze zo op. Hoeveelheden in stuks worden alleen in de weergave afgerond, bijvoorbeeld ¼ ui.
- Ingrediënten komen uit een vaste ingrediëntenlijst. Elk ingrediënt heeft een naam en één vaste eenheid: g, ml of stuk (standaard g). Bij het invoeren krijg je suggesties uit die lijst, en een nieuw ingrediënt maak je ter plekke aan. Die eenheid geldt overal: in recepten, voorraad en boodschappenlijst.
- Je kunt een recept bewerken. Wijzigingen gelden alleen voor bereidingen die nog niet bevestigd zijn. Een recept met bereidingen of bakjes kun je niet verwijderen, alleen archiveren.

## Planner

*Als gebruiker wil ik per week zien wat ik eet en wanneer ik kook.*

- Het weekoverzicht toont maandag tot en met zondag, met per dag de maaltijdmomenten en de geplande bakjes. De dagen staan onder elkaar. Op mobiel zie je één week, op desktop staan drie weken naast elkaar.
- Op een maaltijdmoment kunnen meerdere bakjes staan. Standaard plan je er één in.
- Je stelt zelf in welke maaltijdmomenten je gebruikt (ontbijt, lunch en/of diner) en op welk tijdstip ze zijn.
- Kookdagen (bereidingen) zijn zichtbaar in het overzicht.
- Je kunt naar de vorige en de volgende week bladeren.

*Als gebruiker wil ik een bereiding plannen, zodat ik weet wat ik moet koken en wanneer ik wat eet.*

- Je kiest een recept, een datum en het aantal porties.
- Per portie kies je: direct inplannen op een dag en maaltijdmoment, of als vrij bakje naar de prepvoorraad.
- Je kunt de ingrediënten met één knop op de boodschappenlijst zetten.

## Kookdag bevestigen

Als gebruiker wil ik bevestigen dat ik gekookt heb, zodat mijn prepvoorraad klopt met wat ik echt in huis heb.

- Open je de app na de kookdag van een bereiding die nog niet bevestigd is, dan krijg je een reminder om de kookdag te bevestigen.
- Bij het bevestigen geef je het echte aantal porties op. Pas dan komen de bakjes in de prepvoorraad.
- Bevestig je minder porties dan gepland, dan kies je zelf welke bakjes vervallen. De laatst ingeplande bakjes staan alvast geselecteerd.
- Is het tijdstip van een ingepland bakje al voorbij voordat je de kookdag bevestigt, dan blijft het bakje staan. Bij het bevestigen wordt het direct als gegeten gemarkeerd.
- Zolang een bereiding niet bevestigd is, kun je hem verplaatsen, het aantal porties aanpassen of annuleren.
- Annuleer je een bereiding, dan verdwijnen de ingeplande bakjes. Items die door deze bereiding op de boodschappenlijst kwamen en nog niet zijn afgevinkt, worden verwijderd.

## Prepvoorraad

*Als gebruiker wil ik zien hoeveel bakjes ik van elk gerecht heb, zodat ik niets vergeet of weggooi.*

- Bakjes komen in de prepvoorraad zodra je de kookdag van hun bereiding hebt bevestigd.
- Je ziet per recept het aantal bakjes: totaal, ingepland en vrij. Per recept klap je de bakjes uit, met hun kookdatum.
- Een vrij bakje kun je later alsnog inplannen.
- Een ingepland bakje wordt automatisch als gegeten gemarkeerd na het tijdstip van het maaltijdmoment waarop het staat. Die tijdstippen pas je aan in de instellingen.
- Een bakje dat je niet hebt opgegeten, zet je terug in de voorraad als vrij bakje of gooi je weg. Dat kan ook achteraf.
- Je kunt de voorraad handmatig corrigeren, bijvoorbeeld als je een bakje hebt weggegooid of extra hebt gegeten.

## Boodschappenlijst

*Als gebruiker wil ik een boodschappenlijst, zodat ik in één keer alles haal.*

- Je kunt handmatig items toevoegen. Komt de naam overeen met een ingrediënt, dan wordt het item daaraan gekoppeld en opgeteld. Anders blijft het vrije tekst, zoals wc-papier.
- Vanuit een bereiding worden de ingrediënten × het aantal porties toegevoegd.
- Een ingrediënt dat al op de lijst staat, wordt opgeteld in plaats van dubbel getoond.
- Afgevinkte items worden een dag na het afvinken automatisch van de lijst gewist.

# V2

1. **Recept importeren via URL.** Naam, foto, ingrediënten en stappen worden zo veel mogelijk automatisch overgenomen. Je controleert het resultaat altijd voor het opslaan, en hoeveelheden worden omgerekend naar 1 portie. De meeste receptensites bevatten schema.org Recipe-data, wat het scrapen makkelijker maakt.
1. **Kookmodus.** Je loopt stap voor stap door het recept en het scherm blijft aan (via de Wake Lock API). Een stap kan een optionele timer hebben die je per stap start.
1. **Macro's.** Ingrediënten zijn gekoppeld aan een voedingsdatabase, en de macro's per portie worden automatisch berekend.
1. **Tags.** Er is een lijst met standaardtags en je kunt eigen tags toevoegen. In de receptenlijst kun je op tags filteren.
1. **Eetlepel en theelepel.** Extra eenheden in recepten, omgerekend naar de vaste eenheid van het ingrediënt.
1. **Ingrediëntenvoorraad.** Je markeert ingrediënten die je in bulk koopt als voorraadartikel (zoals kip, rijst of havermout) en ziet hoeveel je ervan in huis hebt. Per voorraadartikel stel je een minimumvoorraad in; zakt de voorraad daaronder, dan komt het artikel automatisch op de boodschappenlijst. Op de kookdag wordt het verbruik afgeboekt, en afgevinkte voorraadartikelen op de boodschappenlijst worden bij de voorraad opgeteld. Bij het plannen van een bereiding krijg je een waarschuwing als de voorraad tekortschiet, inclusief bereidingen die al gepland staan. De hoeveelheid kun je altijd handmatig corrigeren.
1. **Houdbaarheid.** Per recept leg je vast hoeveel dagen het houdbaar is in de koelkast en in de vriezer. Per bakje zie je of het in de koelkast of de vriezer staat en tot wanneer het houdbaar is, gerekend vanaf de kookdatum. Plan je een bakje in na die datum, dan krijg je een waarschuwing. Nog open: wat er met de houdbaarheid gebeurt als je een bakje uit de vriezer naar de koelkast haalt.
1. **Onboarding.** Een welkomstflow als je de app voor het eerst opent, waarin je bijvoorbeeld je maaltijdmomenten instelt.
1. **Ingrediëntenbeheer.** Een scherm onder Instellingen om ingrediënten te hernoemen, samen te voegen en te verwijderen als ze nergens worden gebruikt. Nog open: samenvoegen van ingrediënten met verschillende eenheden.
1. **Login.** Accounts met inloggen. Het MVP werkt zonder login, voor één gebruiker.

# Besluiten

1. **Ingrediëntenvoorraad.** Verplaatst naar V2, om het MVP klein te houden. Besluiten die alleen daarvoor gelden, zijn gemarkeerd met (V2).
1. **Eenheden en voorraad.** Elk ingrediënt krijgt één vaste eenheid (g, ml of stuk) die overal geldt. Eetlepel en theelepel komen in V2.
1. **Bakjes.** Een bakje heeft een status: gepland, op voorraad, gegeten of weggegooid. Het komt pas op voorraad als je de kookdag bevestigt.
1. **Afboeken ingrediëntenvoorraad (V2).** Het verbruik wordt op de kookdag afgeboekt.
1. **Voorraad aanvullen (V2).** Via afvinken van voorraadartikelen op de boodschappenlijst, of handmatig.
1. **Houdbaarheid (V2).** Per recept leg je vast hoeveel dagen het houdbaar is in de koelkast en in de vriezer. Per bakje staat of het in de koelkast of de vriezer staat. Inplannen na de houdbaarheidsdatum geeft een waarschuwing.
1. **Kookdag bevestigen.** Bakjes komen pas op voorraad als je de kookdag bevestigt. Na de kookdag krijg je bij het openen van de app een reminder.
1. **Bereiding wijzigen.** Tot het bevestigen kun je een bereiding verplaatsen, aanpassen of annuleren. Annuleren verwijdert ook de niet-afgevinkte items die deze bereiding op de boodschappenlijst zette.
1. **Ingrediëntenlijst.** Ingrediënten staan in één vaste lijst met naam en eenheid. Recepten verwijzen ernaar. Nieuwe ingrediënten maak je ter plekke aan.
1. **Recept wijzigen en verwijderen.** Wijzigingen gelden alleen voor bereidingen die nog niet bevestigd zijn. Een recept met bereidingen of bakjes kun je alleen archiveren.
1. **Gegeten.** Een ingepland bakje wordt automatisch als gegeten gemarkeerd na het tijdstip van zijn maaltijdmoment.
1. **Bakjes per maaltijdmoment.** Meerdere bakjes mogelijk, standaard één.
1. **Recepten invoeren.** Je voert een recept in voor een aantal porties naar keuze. Het wordt opgeslagen per portie. Stuks worden alleen in de weergave afgerond.
1. **Boodschappenlijst.** Handmatige items worden aan een ingrediënt gekoppeld als de naam overeenkomt, anders zijn ze vrije tekst. Afgevinkte items verdwijnen na een dag.
1. **Minder porties bevestigen.** Je kiest zelf welke bakjes vervallen. De laatst ingeplande staan alvast geselecteerd.
1. **Maaltijd voorbij voor bevestiging.** Het bakje blijft staan tot je de kookdag bevestigt en wordt dan direct als gegeten gemarkeerd.
1. **Ingrediëntenbeheer (V2).** Een apart scherm om ingrediënten te hernoemen, samen te voegen en te verwijderen. In het MVP pas je een fout aan in het recept.
1. **Eerste keer openen.** Het MVP heeft geen aparte lege staat of welkomstflow. Onboarding komt in V2.
1. **Weekoverzicht.** De dagen staan onder elkaar. Op desktop staan drie weken naast elkaar.
1. **Niet opgegeten bakjes.** Je zet ze terug in de voorraad of gooit ze weg. Dat kan ook achteraf.
1. **Maaltijdmomenten.** Zelf in te stellen, met drie keuzes: ontbijt, lunch en diner. Elk moment heeft een tijdstip dat je in de instellingen aanpast.
1. **Login.** Het MVP werkt zonder login, voor één gebruiker. Accounts komen in V2.
1. **Bulkvoorraad (V2).** Alleen voorraadartikelen (zoals kip en rijst) worden bijgehouden. Zakt een artikel onder zijn minimumvoorraad, dan komt het automatisch op de boodschappenlijst.

# Scope

Het MVP bestaat uit recepten, planner, prepvoorraad en de boodschappenlijst. De ingrediëntenvoorraad en de houdbaarheid komen in V2, zodat het MVP zonder voorraadlogica voor ingrediënten en zonder houdbaarheidsberekeningen af kan.

# Schermen

De app heeft een hoofdnavigatie met vier onderdelen: Planner, Recepten, Prepvoorraad en Boodschappen. Instellingen zitten achter een icoon. Dialogen openen bovenop een pagina.

## Pagina's

### 1. Weekoverzicht (startscherm)

- **Toont:** de dagen van maandag tot en met zondag onder elkaar, met per dag de gekozen maaltijdmomenten en de ingeplande bakjes. Op desktop staan drie weken naast elkaar. Kookdagen zijn gemarkeerd. Wacht er een kookdag op bevestiging, dan staat bovenaan een melding.
- **Acties:** naar de vorige of volgende week bladeren, een bereiding plannen, een vrij bakje inplannen op een leeg maaltijdmoment, een bakje openen en een kookdag openen.

### 2. Receptenlijst

- **Toont:** alle recepten met naam en foto. Gearchiveerde recepten staan apart.
- **Acties:** zoeken op naam, een nieuw recept toevoegen en een recept openen.

### 3. Recept

- **Toont:** foto, naam, ingrediënten met hoeveelheid per portie en de stappen in volgorde.
- **Acties:** bewerken, een bereiding plannen met dit recept, en archiveren. Verwijderen kan alleen als er geen bereidingen of bakjes van zijn.

### 4. Recept aanmaken en bewerken

- **Toont:** een formulier met naam, foto, het aantal porties waarvoor je het recept invoert, de ingrediënten met hoeveelheid en de stappen.
- **Acties:** een ingrediënt kiezen met suggesties uit de ingrediëntenlijst of ter plekke een nieuw aanmaken met eenheid, stappen toevoegen, verwijderen en van volgorde wisselen, en opslaan.

### 5. Prepvoorraad

- **Toont:** per recept het aantal bakjes (totaal, ingepland en vrij). Per recept klap je de bakjes uit, met hun kookdatum en waar ze zijn ingepland.
- **Acties:** een vrij bakje inplannen, een bakje openen en de voorraad handmatig corrigeren.

### 6. Boodschappenlijst

- **Toont:** alle items, met ingrediënten opgeteld en met hun eenheid. Afgevinkte items staan doorgestreept tot ze na een dag verdwijnen.
- **Acties:** een item toevoegen met suggesties uit de ingrediëntenlijst, items afvinken en weer aanvinken, en een item verwijderen.

### 7. Instellingen

- **Toont:** de maaltijdmomenten ontbijt, lunch en diner.
- **Acties:** maaltijdmomenten aan- en uitzetten en per moment het tijdstip instellen.

## Dialogen

### 8. Bereiding plannen en bewerken

- **Toont:** recept, datum, aantal porties, en per portie of hij wordt ingepland (dag en maaltijdmoment) of vrij blijft.
- **Acties:** opslaan en de ingrediënten op de boodschappenlijst zetten. Bij een bereiding die nog niet bevestigd is ook: verplaatsen, het aantal porties aanpassen en annuleren.

### 9. Kookdag bevestigen

- **Toont:** de bereiding met het geplande aantal porties.
- **Acties:** het echte aantal porties invullen en bevestigen. Bij minder porties kies je welke bakjes vervallen, met de laatst ingeplande alvast geselecteerd. Bakjes waarvan het tijdstip al voorbij is, worden direct als gegeten gemarkeerd.

### 10. Bakje inplannen

- **Toont:** vanuit het weekoverzicht de vrije bakjes per recept. Vanuit de prepvoorraad een keuze voor dag en maaltijdmoment.
- **Acties:** een bakje koppelen aan een dag en maaltijdmoment.

### 11. Bakje

- **Toont:** recept, kookdatum, status en het moment waarop het is ingepland.
- **Acties:** verplaatsen naar een ander moment, terugzetten als vrij bakje en weggooien. Dat laatste kan ook achteraf, voor een bakje dat al als gegeten is gemarkeerd.
