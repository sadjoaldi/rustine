# Rustine — atelier vélo associatif

Application de gestion d'un atelier associatif de réparation de vélos (3 postes, 1 responsable, 3 mécaniciens bénévoles) : réservation de rendez-vous, suivi de réparation (dépôt → diagnostic → devis → réparation → restitution), gestion du catalogue de prestations et du stock de pièces.

Projet réalisé dans le cadre de l'évaluation CDA (2iAcademy). Backlog produit et règles métier : voir le cahier des charges du projet (ClickUp).

## Stack

- **Front** : Vue 3, TypeScript, Tailwind CSS, Naive UI, Pinia, Vue Router
- **Back** : Fastify (TypeScript), architecture en couches (routes → controllers → services → repositories), orientée objet (entités qui protègent leurs règles métier, repositories derrière une interface, services avec injection de dépendances par constructeur)
- **Stockage** : fichiers JSON (`backend/data/*.json`) pour ce MVP. Le repository de chaque domaine est défini par une interface ; passer à une vraie base de données plus tard ne demande qu'une nouvelle implémentation de cette interface et un changement dans `app.ts`, sans toucher aux services ni aux contrôleurs.

## Démarrage

Prérequis : Node.js ≥ 22.

```bash
# à la racine du dépôt
npm install
```

Crée le fichier `backend/.env` (non commité) à partir du modèle :

```bash
cp backend/.env.example backend/.env
```

puis renseigne une vraie valeur pour `JWT_SECRET` (une chaîne aléatoire longue).

### Lancer front et back ensemble

```bash
npm run dev
```

- Back : http://localhost:3000
- Front : http://localhost:5173 (ou le port indiqué par Vite)

### Données de démonstration

Pour remplir le projet avec un jeu de données de démo (1 responsable, 3 mécaniciens, 5 prestations, horaires par défaut) :

```bash
cd backend
npm run seed
```

Mot de passe commun à tous les comptes de démo : `motdepasse1234`.

⚠️ Ne relance pas `npm run seed` sur des données déjà existantes (ça créerait des doublons). Pour repartir de zéro, vide d'abord `backend/data/*.json`.

## Comptes de démo (après seed)

| Rôle        | E-mail                 | Mot de passe   |
| ----------- | ---------------------- | -------------- |
| Responsable | responsable@rustine.fr | motdepasse1234 |
| Mécanicien  | mecano1@rustine.fr     | motdepasse1234 |
| Mécanicien  | mecano2@rustine.fr     | motdepasse1234 |
| Mécanicien  | mecano3@rustine.fr     | motdepasse1234 |

Un compte client se crée depuis la page d'inscription (`/register`).

## Choix et simplifications assumés pour le MVP

- **Horaires d'ouverture** : une seule plage horaire (par défaut 9h-18h), valable tous les jours, configurable par le responsable via `PUT /settings`. Le sujet envisage des horaires différents par jour de la semaine (US17) ; ce point a été simplifié pour tenir les délais du MVP, le modèle de données (settings) peut être étendu plus tard sans tout réécrire.
- **Notifications (US34, US35)** : simulées (affichées dans la console du serveur) plutôt qu'envoyées par un vrai service SMTP, pour ne pas dépendre d'un compte externe pendant la démo. Le code est isolé dans `NotificationService`, prêt à être branché sur `nodemailer` et un vrai SMTP.
- **Concurrence sur les réservations** : le stockage en fichier JSON ne protège pas parfaitement contre deux réservations simultanées sur le tout dernier créneau libre (lecture puis écriture non atomiques). Une vraie base de données avec transactions réglerait ce point ; documenté comme limite connue du MVP.
- **Réservation de stock à l'acceptation du devis (US14)** et **historique des mouvements (US16)** : hors MVP, non implémentés, conformément au périmètre du cahier des charges.
- **Docker** : non prioritaire pour cette phase solo, l'application se lance avec `npm run dev`. À ajouter en fin de parcours si le temps le permet.

## Structure du dépôt

```
backend/
  src/
    entities/       # règles métier (User, Prestation, Piece, RendezVous, Reparation)
    repositories/    # interfaces + implémentations JSON (repositories/json/)
    services/        # logique métier, orchestrent les repositories
    controllers/      # traduisent HTTP <-> services
    routes/          # déclarent les endpoints Fastify
    middlewares/      # authenticate (JWT), requireRole (contrôle d'accès)
    schemas/         # validation des entrées (Zod)
    errors/          # hiérarchie d'erreurs de domaine
    scripts/seed.ts   # jeu de données de démo
  data/              # fichiers JSON (non commités, générés au runtime)
frontend/
  src/
    api/             # client HTTP + appels par domaine
    stores/          # état global (Pinia)
    views/           # pages
    router/          # routes Vue Router
```

## Principales routes de l'API

| Domaine     | Routes                                                                                                                                                                                                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comptes     | `POST /users/register`, `POST /users/login`, `POST /users/logout`, `GET /users`, `POST /users/mecaniciens`, `PUT /users/:id/active`                                                                                                                                                                      |
| Catalogue   | `GET /prestations`, `GET /prestations/admin`, `POST/PUT/DELETE /prestations[/:id]`                                                                                                                                                                                                                       |
| Stock       | `GET /pieces`, `POST /pieces`, `POST /pieces/:id/receive`                                                                                                                                                                                                                                                |
| Rendez-vous | `GET /rendezvous/slots`, `POST /rendezvous`, `GET /rendezvous/me`, `GET /rendezvous/day`                                                                                                                                                                                                                 |
| Réglages    | `GET/PUT /settings`                                                                                                                                                                                                                                                                                      |
| Réparation  | `POST /reparations`, `PUT /reparations/:id/diagnostic`, `POST /reparations/:id/devis`, `POST /reparations/:id/accepter`, `POST /reparations/:id/refuser`, `PUT /reparations/:id/demarrer`, `PUT /reparations/:id/prete`, `PUT /reparations/:id/restituer`, `GET /reparations/me`, `GET /reparations/:id` |

Toutes les routes protégées attendent un en-tête `Authorization: Bearer <token>` obtenu via `/users/login`.
