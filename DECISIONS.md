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

## Environnement de développement (Windows)

### ⚠️ Problème Node.js détecté le Jour 1

Deux installations Node coexistent sur la machine :

- ✅ **Officielle** : `C:\Program Files\nodejs\` → Node v24.14.0 (celle qu'on UTILISE)
- ⚠️ **Parasite** : `C:\Users\ASUS\AppData\Roaming\npm\nodejs\` → Node v24.11.1 (à supprimer)

**Protection en place :** le script `set-env.ps1` force le Node officiel au début de chaque session PowerShell.

**Action à faire plus tard :** supprimer proprement le Node parasite (voir procédure Phase B/C dans les notes du Jour 1).
'@ | Out-File -FilePath ".\DECISIONS.md" -Encoding UTF8
