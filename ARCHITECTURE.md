# Architecture : monolithe modulaire

- src/modules/ : profile, repos, activity, stats
- src/shared/ : code commun, sans dépendance vers les modules
- api/ : fonction serveur Vercel
- Hors d'un module, on importe seulement son index.ts
- App.tsx assemble les modules
