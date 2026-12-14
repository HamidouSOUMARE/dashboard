# Ma journée

Petite app web pour noter ses tâches du jour et sa liste d'achats, classées par priorité.

- Deux listes : **Tâches du jour** et **Achats** (avec prix estimé et total restant)
- Priorité Haute / Moyenne / Basse, modifiable d'un clic
- Réordonnancement par glisser-déposer, à la souris, au tactile ou au clavier (Espace puis ↑ ↓)
- Sauvegarde automatique dans le navigateur (`localStorage`)
- Thème clair / sombre selon le système

## Stack

React, TypeScript, Vite, [dnd-kit](https://dndkit.com), Vitest, Oxlint.

## Démarrer

```bash
npm install
npm run dev
```

## Scripts

| Commande            | Rôle                          |
| ------------------- | ----------------------------- |
| `npm run dev`       | Serveur de développement      |
| `npm run build`     | Vérification des types + build |
| `npm run lint`      | Lint (Oxlint)                 |
| `npm test`          | Tests unitaires (Vitest)      |
| `npm run preview`   | Prévisualise le build         |
