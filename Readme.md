# WebalProd — Application de Gestion de Projets Clients

> Plateforme web collaborative pour centraliser le cycle de vie complet d'un projet client : du brief initial jusqu'à la livraison finale.

---

## Table des matières

1. [Présentation du projet](#présentation-du-projet)
2. [Stack technique](#stack-technique)
3. [Architecture du projet](#architecture-du-projet)
4. [Base de données](#base-de-données)
5. [Installation](#installation)
6. [Guide d'utilisation — Responsable (Admin)](#guide-dutilisation--responsable-admin)
7. [Guide d'utilisation — Client](#guide-dutilisation--client)
8. [Scénario complet bout en bout](#scénario-complet-bout-en-bout)
9. [Structure des fichiers](#structure-des-fichiers)
10. [API — Endpoints disponibles](#api--endpoints-disponibles)

---

## Présentation du projet

### Contexte

WebalProd est une agence de développement web. Avant cette application, la gestion des projets clients était fragmentée : échanges sur WhatsApp, emails, fichiers dispersés, aucun suivi centralisé. Le client ne savait jamais où en était son projet.

### Solution

Une application web full-stack avec deux espaces distincts :

- **Espace Client** — le client suit son projet en temps réel, remplit son brief, valide les livrables et échange avec le responsable.
- **Espace Responsable** — l'équipe WebalProd crée les projets, gère les tâches, planifie les réunions, envoie les livrables et répond aux clients.

### Problèmes résolus

| Problème | Solution apportée |
|---|---|
| Suivi non centralisé | Dashboard unique par projet |
| Communication dispersée (WhatsApp, email) | Messagerie interne par projet |
| Client sans visibilité sur l'avancement | Timeline et barre de progression en temps réel |
| Validation des livrables lente | Module validation avec Valider / Rejeter + commentaire |
| Respect des délais difficile | Gestion des tâches avec deadlines et statuts |

---

## Stack technique

### Backend
| Technologie | Version | Rôle |
|---|---|---|
| PHP | 8.2 | Langage serveur |
| Laravel | 11 | Framework API REST |
| Laravel Sanctum | — | Authentification par token |
| MySQL | 8 | Base de données |

### Frontend
| Technologie | Version | Rôle |
|---|---|---|
| React.js | 18 | Interface utilisateur |
| Vite | — | Bundler + proxy dev |
| Axios | — | Appels HTTP vers l'API |
| Zustand | — | Gestion d'état global (auth) |
| React Router v6 | — | Navigation SPA |

### Communication
Le frontend React (port **5173**) communique avec le backend Laravel (port **8000**) via un **proxy Vite** — toutes les requêtes `/api/*` sont redirigées automatiquement, ce qui élimine les erreurs CORS.

---

## Architecture du projet

```
projet-stage/
├── backend/                    ← Laravel (API REST)
│   ├── app/
│   │   ├── Http/Controllers/Api/
│   │   │   ├── AuthController.php
│   │   │   ├── ProjectController.php
│   │   │   ├── TaskController.php
│   │   │   ├── MessageController.php
│   │   │   ├── MeetingController.php
│   │   │   ├── DeliverableController.php
│   │   │   └── BriefController.php
│   │   └── Models/
│   │       ├── User.php
│   │       ├── Project.php
│   │       ├── Task.php
│   │       ├── Message.php
│   │       ├── Meeting.php
│   │       ├── Deliverable.php
│   │       └── ProjectBrief.php
│   ├── database/migrations/
│   └── routes/api.php
│
└── frontend/                   ← React (Interface)
    └── src/
        ├── lib/axios.js        ← Instance Axios partagée
        ├── store/authStore.js  ← État global (Zustand)
        ├── components/
        │   └── Layout.jsx      ← Sidebar + Header (partagés)
        └── pages/
            ├── LoginPage.jsx
            ├── admin/
            │   ├── Dashboard.jsx
            │   ├── AdminHome.jsx
            │   └── AdminPages.jsx
            └── client/
                ├── Dashboard.jsx
                ├── ClientHome.jsx
                ├── ClientBrief.jsx
                └── ClientPages.jsx
```

---

## Base de données

### Schéma des tables

#### `users`
| Colonne | Type | Description |
|---|---|---|
| id | bigint PK | Identifiant unique |
| name | string | Nom complet |
| email | string UNIQUE | Email (identifiant de connexion) |
| password | string | Mot de passe hashé (bcrypt) |
| role | enum('admin','client') | Rôle dans l'application |
| phone | string nullable | Téléphone |
| company | string nullable | Entreprise |
| avatar | string nullable | Photo de profil |

#### `projects` — Table centrale
| Colonne | Type | Description |
|---|---|---|
| id | bigint PK | Identifiant unique |
| name | string | Nom du projet |
| description | text nullable | Description |
| status | enum | `brief` → `planning` → `in_progress` → `review` → `delivered` → `archived` |
| priority | enum('low','medium','high') | Priorité |
| start_date | date nullable | Date de début |
| deadline | date nullable | Date limite |
| progress | integer (0-100) | Progression en % |
| client_id | FK → users | Le client propriétaire |
| manager_id | FK → users | Le responsable WebalProd |

#### `project_briefs` — Brief client
| Colonne | Type | Description |
|---|---|---|
| project_id | FK → projects | Projet associé (1 seul brief par projet) |
| project_type | string | Type : site web, app mobile, etc. |
| objectives | text | Objectifs du projet |
| target_audience | text | Cible visée |
| technologies | json | Ex. : `["React", "Laravel"]` |
| design_preferences | text | Style visuel souhaité |
| budget | decimal | Budget estimé |
| status | enum('draft','submitted','validated') | Statut du brief |
| submitted_at | timestamp | Date de soumission par le client |
| validated_at | timestamp | Date de validation par le responsable |

#### `tasks` — Tâches du projet
| Colonne | Type | Description |
|---|---|---|
| project_id | FK → projects | Projet parent |
| title | string | Intitulé de la tâche |
| status | enum | `todo` / `in_progress` / `done` / `blocked` |
| priority | enum | `low` / `medium` / `high` |
| due_date | date | Deadline de la tâche |
| progress | integer | Avancement (0-100%) |

#### `messages` — Messagerie interne
| Colonne | Type | Description |
|---|---|---|
| project_id | FK → projects | Conversation du projet |
| sender_id | FK → users | Expéditeur (client ou responsable) |
| content | text | Contenu du message |
| is_read | boolean | Lu ou non |

#### `meetings` — Réunions
| Colonne | Type | Description |
|---|---|---|
| project_id | FK → projects | Projet associé |
| created_by | FK → users | Créateur (responsable) |
| title | string | Titre de la réunion |
| scheduled_at | datetime | Date et heure |
| duration_minutes | integer | Durée (défaut : 60 min) |
| location | string | Lien Zoom / Google Meet / adresse |
| agenda | text | Ordre du jour |
| summary | text | Compte-rendu (rempli après la réunion) |
| status | enum | `scheduled` / `in_progress` / `completed` / `cancelled` |

#### `deliverables` — Livrables
| Colonne | Type | Description |
|---|---|---|
| project_id | FK → projects | Projet associé |
| uploaded_by | FK → users | Responsable qui a uploadé |
| title | string | Nom du livrable |
| file_path | string | Chemin dans `storage/public/deliverables/` |
| file_name | string | Nom original du fichier |
| file_type | string | Type MIME (pdf, image, etc.) |
| status | enum | `pending` / `approved` / `rejected` / `revision` |
| client_feedback | text | Commentaire du client si rejet |
| reviewed_by | FK → users | Client qui a validé/rejeté |
| reviewed_at | timestamp | Date de la décision |

### Relations entre tables

```
users (1) ──────── (N) projects   [via client_id]
users (1) ──────── (N) projects   [via manager_id]
projects (1) ───── (1) project_briefs
projects (1) ───── (N) tasks
projects (1) ───── (N) messages
projects (1) ───── (N) meetings
projects (1) ───── (N) deliverables
users (1) ──────── (N) messages   [via sender_id]
```

---

## Installation

### Prérequis
- PHP 8.2+, Composer
- Node.js 18+, npm
- MySQL 8 (XAMPP, Laragon ou MySQL Workbench)

### 1. Cloner le projet
```bash
git clone <url-du-repo> projet-stage
cd projet-stage
```

### 2. Backend Laravel

```bash
cd backend
composer install
cp .env.example .env
```

Modifier `.env` :
```env
APP_URL=http://127.0.0.1:8000
DB_CONNECTION=mysql
DB_HOST=localhost
DB_PORT=3306
DB_DATABASE=projet-stage
DB_USERNAME=root
DB_PASSWORD=
```

```bash
php artisan key:generate
php artisan migrate:fresh
php artisan storage:link
php artisan serve
```

### 3. Créer le compte responsable
```bash
php artisan tinker
```
```php
User::create([
    'name'     => 'WebalProd',
    'email'    => 'webalrod@contact.com',
    'password' => Hash::make('webal2024'),
    'role'     => 'admin',
]);
exit
```

### 4. Frontend React

```bash
cd ../frontend
npm install
npm run dev
```

### 5. Accès
| Serveur | URL |
|---|---|
| Backend (API) | http://127.0.0.1:8000 |
| Frontend (App) | http://localhost:5173 |

---

## Guide d'utilisation — Responsable (Admin)

### Connexion
1. Ouvrir http://localhost:5173
2. Saisir : `webalrod@contact.com` / `webal2024`
3. Redirection automatique vers le **Dashboard Admin**

---

### Page : Vue globale
La première page affichée après connexion.

- **Statistiques** : nombre total de projets, projets en cours, livrés, en attente
- **Répartition par statut** : barres visuelles par catégorie
- **Projets récents** : liste des 5 derniers projets avec leur progression
- **Bouton "Nouveau projet"** : ouvre un modal de création

---

### Page : Projets
Liste tous les projets clients avec :
- Nom, statut, priorité, progression, deadline
- Bouton **Changer le statut** pour faire avancer un projet dans son cycle :
  `Brief → Planification → En cours → Validation → Livré`

**Créer un projet :**
1. Cliquer **+ Nouveau projet**
2. Remplir : nom, description, choisir le client dans la liste déroulante, deadline, priorité
3. Cliquer **Créer** — le projet apparaît immédiatement dans le dashboard du client

---

### Page : Brief client
Consulter le brief rempli par un client :
1. Sélectionner un projet dans la sidebar
2. La page affiche les 4 sections : Informations générales, Technique, Design, Budget
3. Le badge indique le statut : **Brouillon** (gris), **Soumis** (bleu), **Validé** (vert)
4. Si statut = Soumis → bouton **Valider le brief** disponible
5. Cliquer **Valider** → le badge passe à Validé, le client est informé

---

### Page : Tâches (Kanban)
Board en 4 colonnes : **À faire** / **En cours** / **Terminé** / **Bloqué**

**Créer une tâche :**
1. Cliquer **+ Nouvelle tâche**
2. Remplir titre, description, priorité, deadline
3. La tâche apparaît dans **À faire** et est visible par le client dans son avancement

**Déplacer une tâche :**
- Cliquer **Démarrer** → passe en **En cours**
- Cliquer **Terminer** → passe en **Terminé**
- Cliquer **Bloquer** → passe en **Bloqué**
- Cliquer la corbeille → supprimer

---

### Page : Messages
Répondre aux messages du client :
1. Vérifier que le bon projet est sélectionné dans la sidebar
2. Lire les messages du client (bulles à gauche)
3. Taper la réponse dans le champ en bas
4. Appuyer sur **Entrée** ou cliquer **Envoyer**

---

### Page : Réunions
**Planifier une réunion :**
1. Cliquer **+ Planifier une réunion**
2. Remplir : titre, date et heure, durée, lien Zoom/Meet ou adresse, ordre du jour
3. Cliquer **Planifier** — la réunion apparaît chez le client

**Ajouter un compte-rendu :**
1. Après la réunion, cliquer sur la réunion dans la liste
2. Remplir le champ **Compte-rendu**
3. Enregistrer — le client peut le consulter

---

### Page : Livrables
**Envoyer un fichier au client :**
1. Cliquer **Choisir un fichier**
2. Sélectionner le fichier (PDF, image, ZIP... — max 20 Mo)
3. Le fichier est uploadé et apparaît chez le client avec le statut **En attente**

**Suivre les décisions :**
- **Validé** (vert) → le client a approuvé
- **Refusé** (rouge) → le client a rejeté, lire son commentaire
- **Révision** (violet) → des modifications sont demandées

---

### Page : Clients
Vue d'ensemble de tous les clients inscrits :
- Nom, email, nombre de projets
- Cliquer sur un client pour voir ses projets

---

## Guide d'utilisation — Client

### Inscription
1. Ouvrir http://localhost:5173
2. Cliquer sur l'onglet **Inscription**
3. Remplir : Nom complet, Email, Mot de passe
4. Cliquer **Créer mon compte** → redirection vers le dashboard client

> **Important :** Le compte est créé mais aucun projet n'est encore assigné. C'est le responsable WebalProd qui crée et assigne le projet au client.

---

### Page : Accueil
Première page après connexion.

- **Message de bienvenue** personnalisé avec le prénom
- **Timeline du projet** : affiche à quelle étape se trouve le projet (Brief → Planification → En cours → Validation → Livré), avec l'étape actuelle mise en valeur
- **Barre de progression** : pourcentage d'avancement global
- **Cartes rapides** : dernier message reçu, prochaine réunion planifiée, dernier livrable envoyé
- **Boutons d'actions rapides** : accès direct aux autres pages

> Si aucun projet n'est encore assigné, un message l'indique et invite à contacter WebalProd.

---

### Page : Mon Brief
Le brief est le formulaire que le client remplit pour décrire son projet à WebalProd.

**Première visite — page d'accueil du brief :**
- Définition expliquée de ce qu'est un brief
- Bouton **Commencer mon brief**

**Remplissage en 4 étapes :**

| Étape | Contenu |
|---|---|
| 1 — Informations générales | Type de projet (site web, app mobile, e-commerce...), objectifs, audience cible, concurrents |
| 2 — Technique | Fonctionnalités souhaitées, intégrations (WhatsApp, Maps, paiement...), technologies préférées |
| 3 — Design | Style visuel (moderne, minimaliste, coloré...), palette de couleurs, sites inspirants |
| 4 — Budget | Fourchette de budget, contraintes de délais, notes supplémentaires |

**Navigation :**
- Cliquer **Suivant** pour passer à l'étape suivante
- Cliquer **Précédent** pour revenir
- Cliquer **Sauvegarder** à tout moment → enregistre en brouillon, le client peut revenir plus tard

**Soumettre à WebalProd :**
1. Une fois l'étape 4 atteinte, cliquer **Soumettre à WebalProd**
2. Le brief est envoyé avec le statut **Soumis**
3. Le responsable peut le consulter et le valider
4. Une fois validé par le responsable, le badge passe à **Validé** (vert)

---

### Page : Avancement
Le client consulte l'état de son projet sans pouvoir modifier quoi que ce soit.

- **Timeline verticale** des tâches avec leur statut coloré :
  - Gris → À faire
  - Bleu → En cours
  - Vert → Terminé
  - Rouge → Bloqué
- **Barre de progression globale** calculée automatiquement
- Cliquer sur une tâche pour voir sa description et sa deadline

---

### Page : Messages
Échanges directs avec le responsable WebalProd.

- Les messages du responsable apparaissent à **gauche**
- Les messages du client apparaissent à **droite**
- Taper dans le champ en bas et appuyer **Entrée** ou cliquer **Envoyer**
- Chaque message affiche l'heure d'envoi

> Remplace les échanges WhatsApp / email. Tout est centralisé et tracé par projet.

---

### Page : Réunions
Le client consulte les réunions planifiées par le responsable.

Pour chaque réunion :
- **Titre** et description
- **Date, heure** et durée
- **Lien ou lieu** (Zoom, Google Meet, adresse physique) — cliquable pour rejoindre directement
- **Ordre du jour** préparé par le responsable
- **Compte-rendu** (disponible après la réunion)

---

### Page : Livrables
Le responsable envoie des fichiers (maquettes, designs, exports...). Le client les valide ici.

Pour chaque livrable :
1. Cliquer **Ouvrir le fichier** pour voir son contenu dans un nouvel onglet
2. Si le fichier convient → cliquer **Valider** (bouton vert)
3. Si des modifications sont nécessaires → écrire un commentaire dans le champ texte, puis cliquer **Rejeter** (bouton rouge)

**Cycle de validation :**
```
Responsable uploade → En attente (jaune)
                             ↓
Client valide      → Validé (vert)
Client rejette     → Refusé (rouge) + commentaire visible par le responsable
```

---

## Scénario complet bout en bout

```
1.  Client contacte WebalProd (WhatsApp / LinkedIn)
         ↓
2.  WebalProd envoie le lien de l'application
         ↓
3.  Client s'inscrit sur l'application
         ↓
4.  Responsable crée le projet et l'assigne au client
         ↓
5.  Client remplit son brief (4 étapes)
         ↓
6.  Client soumet le brief → Responsable le reçoit
         ↓
7.  Responsable valide le brief et commence la planification
         ↓
8.  Responsable crée les tâches dans le Kanban
         ↓
9.  Échanges de messages entre client et responsable
         ↓
10. Responsable planifie une réunion de suivi
         ↓
11. Réunion → Responsable rédige le compte-rendu
         ↓
12. Responsable uploade les livrables (maquettes, dev...)
         ↓
13. Client valide ou rejette les livrables
         ↓
14. Responsable marque le projet comme "Livré"
         ↓
15. Client voit "Livré" dans sa timeline
```

---

## Structure des fichiers

### Frontend — fichiers clés

| Fichier | Rôle |
|---|---|
| `src/lib/axios.js` | Instance Axios avec intercepteur token Bearer |
| `src/store/authStore.js` | État global : user, token, login(), logout() |
| `src/App.jsx` | Routes et protection par rôle (PrivateRoute) |
| `src/components/Layout.jsx` | Sidebar collapsable + Header + dark/light mode |
| `src/pages/LoginPage.jsx` | Page connexion / inscription (style WebalProd) |
| `src/pages/client/Dashboard.jsx` | Orchestrateur dashboard client |
| `src/pages/client/ClientHome.jsx` | Accueil client : timeline, progression, raccourcis |
| `src/pages/client/ClientBrief.jsx` | Formulaire brief 4 étapes |
| `src/pages/client/ClientPages.jsx` | Avancement, Messages, Réunions, Livrables client |
| `src/pages/admin/Dashboard.jsx` | Orchestrateur dashboard admin |
| `src/pages/admin/AdminHome.jsx` | Vue globale admin + modal nouveau projet |
| `src/pages/admin/AdminPages.jsx` | Projets, Tâches, Messages, Réunions, Livrables, Clients, Brief admin |

### Backend — fichiers clés

| Fichier | Rôle |
|---|---|
| `routes/api.php` | Toutes les routes API REST |
| `bootstrap/app.php` | Config Laravel 11 (routing, Sanctum) |
| `config/cors.php` | Origines autorisées pour les requêtes cross-origin |
| `AuthController.php` | register, login, logout, me |
| `ProjectController.php` | CRUD projets (filtrés par rôle) |
| `TaskController.php` | CRUD tâches |
| `MessageController.php` | Liste et envoi de messages |
| `MeetingController.php` | CRUD réunions + compte-rendu |
| `DeliverableController.php` | Upload, validate, reject |
| `BriefController.php` | Lecture, sauvegarde, soumission, validation du brief |

---

## API — Endpoints disponibles

### Authentification (public)
```
POST /api/login      → { user, token }
POST /api/register   → { user, token }   (crée toujours un client)
```

### Authentification (protégé — Bearer token requis)
```
POST /api/logout
GET  /api/me
GET  /api/users-clients   → liste des clients pour le modal admin
```

### Projets
```
GET    /api/projects          → liste (tous si admin, les siens si client)
POST   /api/projects          → créer (admin seulement)
GET    /api/projects/{id}     → détail
PUT    /api/projects/{id}     → modifier
DELETE /api/projects/{id}     → supprimer
```

### Brief
```
GET  /api/projects/{id}/brief   → lire le brief
POST /api/projects/{id}/brief   → créer ou mettre à jour
PUT  /api/projects/{id}/brief   → modifier (ex. valider)
```

### Tâches
```
GET    /api/projects/{id}/tasks
POST   /api/projects/{id}/tasks
PUT    /api/tasks/{id}
DELETE /api/tasks/{id}
```

### Messages
```
GET  /api/projects/{id}/messages
POST /api/projects/{id}/messages
```

### Réunions
```
GET    /api/projects/{id}/meetings
POST   /api/projects/{id}/meetings
PUT    /api/meetings/{id}
DELETE /api/meetings/{id}
```

### Livrables
```
GET    /api/projects/{id}/deliverables
POST   /api/projects/{id}/deliverables   → upload (multipart/form-data)
POST   /api/deliverables/{id}/validate   → approuver
POST   /api/deliverables/{id}/reject     → refuser + feedback
DELETE /api/deliverables/{id}
```

---

## Comptes de test

| Rôle | Email | Mot de passe |
|---|---|---|
| Responsable (Admin) | webalrod@contact.com | webal2024 |
| Client (exemple) | client@test.com | password |

> Le responsable ne peut pas s'inscrire via le formulaire — son compte est créé manuellement une seule fois via `php artisan tinker`.

---

## Auteur

Projet développé dans le cadre d'un stage de fin d'études (2ème année Développement Web Full Stack).  
Organisme d'accueil : **WebalProd**  
Encadrant : **M. Youssef Taouil**

---

*README généré pour le projet de stage WebalProd — Application de Gestion de Projets Clients*