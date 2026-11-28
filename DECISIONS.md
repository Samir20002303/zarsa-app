@'

# Décisions techniques du projet POS

## Stack (figée pour le MVP)

- Frontend : React + TypeScript
- Build : Vite
- Design : Tailwind CSS v4 + shadcn/ui
- Base de données locale : Dexie.js + IndexedDB
- Icônes : Lucide
- Routage : React Router

## Ce qui N'EST PAS dans le MVP

- Backend Django + PostgreSQL (future version)
- Impression thermique native (58/80mm)
- Multi-utilisateurs avec rôles granulaires
- Synchronisation multi-appareils
- Sauvegarde cloud

## Règles non négociables

1. Aucune fonctionnalité fictive
2. Aucune perte de données après actualisation
3. Aucun passage au jour suivant sans validation des tests
4. Code simple, pas de sur-ingénierie
5. Un commit Git par jour minimum
6. Tests avec données réalistes
7. Corrections avant de poursuivre

## Arborescence adoptée (Jour 1)

- `src/app/` : routing, providers, layouts
- `src/modules/` : un dossier par domaine métier (12 modules)
- `src/core/` : database, services, repositories, validation, security, utils
- `src/shared/` : components (dont ui/), hooks, types, constants, lib
- `src/styles/` : CSS additionnels (thèmes, print)
- `tests/` : unit, integration, e2e

### Migration shadcn/ui
- `src/components/ui/` → `src/shared/components/ui/`
- `src/lib/utils.ts` → `src/shared/lib/utils.ts`
- `components.json` mis à jour en conséquence
- Imports dans `App.tsx` mis à jour

## Environnement de développement (Windows)

### ⚠️ Problème Node.js détecté le Jour 1

Deux installations Node coexistent sur la machine :

- ✅ **Officielle** : `C:\Program Files\nodejs\` → Node v24.14.0 (celle qu'on UTILISE)
- ⚠️ **Parasite** : `C:\Users\ASUS\AppData\Roaming\npm\nodejs\` → Node v24.11.1 (à supprimer)

**Protection en place :** le script `set-env.ps1` force le Node officiel au début de chaque session PowerShell.

**Action à faire plus tard :** supprimer proprement le Node parasite (voir procédure Phase B/C dans les notes du Jour 1).
'@ | Out-File -FilePath ".\DECISIONS.md" -Encoding UTF8

## Fonctionnalités reportées après le MVP

- **Historique des modifications de dépense** : ajouté après le Jour 15.
  Raison : prioriser le MVP fonctionnel, l'historique est une évolution post-MVP.
- **Mobile money (MVola, Huri)** : reporté après le MVP, en même temps que le backend.
- **Impression thermique native** : reporté après le MVP (le reçu HTML via window.print() suffit).
- **Multi-utilisateurs avec rôles** : reporté après le MVP.
- **Sauvegarde cloud** : reporté après le MVP.

## Abonnement et monétisation (préparation)

### Décision
- Jour 10 : clôture de caisse (pas d'abonnement)
- Jour 11 : ajout des 4 éléments de préparation (champs Settings, subscriptionService vide, SubscriptionGuard, page Abonnement)
- Post-MVP : Firebase + paiement mobile money

### Éléments préparés au Jour 11
- Champs `subscriptionStatus`, `subscriptionEndDate`, `lastVerifiedAt`, `deviceId` dans Settings
- `subscriptionService.checkSubscription()` qui retourne `active` pour l'instant
- `SubscriptionGuard` qui laisse passer (MVP) ou bloque (post-MVP)
- Page Abonnement avec statut et bouton "Payer 5000 FC/mois"

### Post-MVP
- Firebase Firestore pour stocker le statut par numéro de téléphone
- Vérification serveur au démarrage
- Période de grâce hors ligne (7 jours)
- Paiement manuel via MVola/Huri, puis intégration Simiz

## Sauvegarde et restauration (Jour 13)

### Procédure utilisateur
1. **Sauvegarder** : Paramètres → "Sauvegarder mes données" → télécharge un fichier `.json`
2. **Sauvegarde chiffrée** : Paramètres → "Sauvegarde chiffrée" → télécharge un fichier `.enc`
3. **Restaurer** : Paramètres → "Restaurer une sauvegarde" → sélectionner un `.json` ou `.enc`

### Choix technique
- **Format** : JSON (lisible) ou `.enc` (chiffré XOR + base64)
- **Chiffrement** : XOR simple avec clé fixe (`pos-backup-2026`).
  Ce n'est PAS du chiffrement fort, juste une obfuscation.
  Pour un vrai chiffrement : Web Crypto API (AES-GCM) post-MVP.
- **Restauration** : écrase TOUTES les données existantes (confirmation demandée).
- **Validation** : `validateBackup()` vérifie que les 12 tables sont présentes.

### Tests à faire
- [ ] Export JSON → fichier téléchargé
- [ ] Export chiffré → fichier .enc téléchargé
- [ ] Supprimer une catégorie
- [ ] Restaurer le JSON → catégorie de retour
- [ ] Restaurer le .enc → catégorie de retour


## Sécurité — améliorations post-MVP

- [ ] PIN demandé à chaque action sensible (suppression, clôture, crédit)
- [ ] Rôles multi-utilisateurs (caissier, gérant, admin)
- [ ] Journal d'audit (qui a fait quoi, quand)