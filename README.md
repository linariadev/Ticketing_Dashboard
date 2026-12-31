# Concurrent Ticket Booking System

Application universitaire de reservation de places avec gestion des reservations simultanees
(Spring Boot 3, Java 21, MySQL, BlockingQueue, ExecutorService, WebSocket).

## Prerequis
- JDK 21
- Maven 3.9+ (ou le Maven integre a Eclipse / m2e)
- MySQL 8 sur le port 3306

## Importer dans Eclipse
1. File > Import > Maven > Existing Maven Projects
2. Choisir le dossier `concurrent-ticket-booking` (celui qui contient pom.xml) > Finish
3. Attendre la fin du telechargement des dependances
4. Clic droit sur le projet > Properties > Java Compiler : verifier "21"

## Lancement
1. Definir l'acces MySQL (defaut : root / root) via variables d'environnement
   DB_USERNAME et DB_PASSWORD, ou modifier src/main/resources/application.properties.
   Dans Eclipse : Run > Run Configurations > Java Application > onglet Environment.
2. Lancer `ConcurrentTicketBookingApplication` (Run As > Java Application)
   ou `mvn spring-boot:run`.
3. Le site React est dans `Front/`.

### Developpement complet (site + API + base)
```
docker compose up -d                          # MySQL local
mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8081
cd Front && npm install && npm run dev        # http://localhost:8080
```
Le `Dockerfile` construit le site et l'API dans une seule application.

## Tests
`mvn test` (H2 en memoire, MySQL non necessaire) ou clic droit > Run As > JUnit Test.

## API REST (etape 5)

| Methode | URL | Role |
|---|---|---|
| POST | /api/users | Creer un utilisateur |
| GET | /api/users, /api/users/{id}, /api/users/by-email?email= | Consulter |
| POST | /api/rooms | Creer une salle (genere les sieges) |
| GET | /api/rooms, /api/rooms/{id}, /api/rooms/{id}/seats | Consulter |
| POST | /api/events | Creer un evenement (DRAFT) |
| GET | /api/events?status=PUBLISHED, /api/events/{id} | Consulter |
| POST | /api/events/{id}/publish, /api/events/{id}/cancel | Publier / annuler |
| GET | /api/events/{id}/seats, /api/events/{id}/seats/available | Plan de salle |
| POST, GET, DELETE | /api/bookings/admission/{userId} | Demander / consulter / quitter l'admission |
| POST | /api/bookings | Creer une reservation (PENDING), admission requise |
| POST | /api/bookings/{id}/confirm, /api/bookings/{id}/cancel | Confirmer / annuler |
| GET | /api/bookings/{id}, /api/bookings/user/{userId} | Consulter |
| GET | /api/tickets/{code}, /api/tickets/{code}/verify | Consulter / verifier |
| POST | /api/tickets/{code}/use | Valider un billet |
| GET | /api/tickets/user/{userId}, /api/tickets/reservation/{id} | Lister |
| GET | /api/statistics | Statistiques |

Erreurs : 400 (donnees invalides), 404 (introuvable), 409 (regle metier violee), 500.

## Temps reel

`WebSocket /api/ws` : occupation (`usage` : admis, en attente, capacite), changements de places (`seats`) et liste des evenements (`events`, relue toutes les 2 s en base car le dashboard y ecrit directement).

## Concurrence

`AdmissionGate` : `Semaphore(10, true)`, expiration apres 3 minutes, les threads HTTP attendent avec `acquire()`.
A l'expiration : reservation en cours annulee (rollback) et utilisateur remis en fin de file.
`BookingExecutor` : pool de 4 threads (`booking.worker-count`) qui cree les reservations.
La base verrouille les places (`PESSIMISTIC_WRITE`). Test sur MariaDB : variable `MARIADB_TEST=true`.
