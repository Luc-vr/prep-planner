# Roadmap MVP

Elke stap levert iets op wat in de app werkt, en wordt direct op `main` gecommit. De volgorde is zo gekozen dat elke stap voortbouwt op de vorige. Details staan in [de spec](../uitgewerkte-spec.md).

## 0. Fundament

- [x] Vitest, `pnpm check`, vercel.json
- [x] Supabase-client en env-variabelen
- [ ] Repo koppelen aan Vercel en env-variabelen daar instellen *(handmatig, eigen account)*
- [ ] Supabase-project aanmaken *(handmatig, eigen account)*
- [ ] Supabase CLI: migraties in `supabase/migrations/` en `supabase gen types` voor `Database`-types
- [ ] Toegang beveiligen: één account (Supabase Auth) en RLS op alle tabellen. De spec zegt "MVP zonder login", maar met een publieke URL is een login nodig om je data af te schermen. Zie "Open beslissingen".

## 1. App-skelet

- [ ] Routing (React Router of vergelijkbaar, eerst overleggen)
- [ ] Layout met hoofdnavigatie: Planner, Recepten, Prepvoorraad, Boodschappen, plus een instellingen-icoon
- [ ] Kiezen hoe data wordt opgehaald: zelf met hooks of met TanStack Query (eerst overleggen)

## 2. Instellingen: maaltijdmomenten

- [ ] Tabel en scherm: ontbijt, lunch en diner aan- en uitzetten, met een tijdstip per moment

## 3. Ingrediënten en recepten

- [ ] Datamodel: `ingredients`, `recipes`, `recipe_ingredients` (hoeveelheid per portie) en `recipe_steps` (volgorde)
- [ ] Domein: porties omrekenen en stuks afgerond weergeven (bijv. ¼ ui)
- [ ] Recept aanmaken en bewerken: formulier, ingrediënt-suggesties, nieuw ingrediënt ter plekke, stappen herordenen
- [ ] Foto-upload naar Supabase Storage
- [ ] Receptenlijst (zoeken, gearchiveerd apart) en receptdetail
- [ ] Archiveren, en verwijderen alleen zonder bereidingen of bakjes

## 4. Planner (weekoverzicht)

- [ ] Weekoverzicht ma–zo met maaltijdmomenten, bladeren per week, op desktop drie weken naast elkaar
- [ ] Datamodel: `batches` en `containers`
- [ ] Bereiding plannen: recept, datum en porties, per portie inplannen of vrij laten
- [ ] Bereiding verplaatsen, aanpassen en annuleren zolang hij niet bevestigd is
- [ ] Kookdagen gemarkeerd in het overzicht

## 5. Boodschappenlijst

- [ ] Handmatige items: gekoppeld aan een ingrediënt of vrije tekst, en optellen bij hetzelfde ingrediënt
- [ ] Ingrediënten van een bereiding toevoegen (× porties)
- [ ] Afvinken en weer aanvinken; afgevinkte items na een dag automatisch weg
- [ ] Annuleren van een bereiding haalt de niet-afgevinkte items van die bereiding weg

## 6. Kookdag bevestigen

- [ ] Melding bovenaan het weekoverzicht bij onbevestigde kookdagen in het verleden
- [ ] Dialoog: echt aantal porties invullen, bij minder porties bakjes kiezen die vervallen (laatst ingeplande voorgeselecteerd)
- [ ] Bakjes waarvan het moment al voorbij is direct op "gegeten" zetten

## 7. Prepvoorraad en bakjes

- [ ] Overzicht per recept: totaal, ingepland en vrij, uitklapbaar met kookdatum
- [ ] Vrij bakje inplannen, zowel vanuit de voorraad als vanuit het weekoverzicht
- [ ] Bakje-dialoog: verplaatsen, terugzetten als vrij bakje, weggooien (ook achteraf)
- [ ] Automatisch "gegeten" na het tijdstip van het maaltijdmoment
- [ ] Voorraad handmatig corrigeren

## 8. Afronding MVP

- [ ] PWA (installeerbaar op telefoon)
- [ ] GitHub Action die `pnpm check` op elke push naar `main` draait

## Open beslissingen

- **Login.** De spec plant accounts pas in V2, maar met Supabase en een publieke Vercel-URL is minimaal één account met RLS nodig. Anders is de database open voor iedereen die de URL vindt. Voorstel: in stap 0 één e-mail/wachtwoord-account, zonder registratiescherm.
- **Automatisch "gegeten" en het wissen van afgevinkte items.** Doen we dit bij het openen van de app (client-side), of met een databasefunctie of cron (`pg_cron`)?
