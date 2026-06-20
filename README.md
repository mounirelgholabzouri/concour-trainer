# Concours Trainer — Version Portable Hors-Ligne

Plateforme d'entraînement aux concours d'accès marocains (ENSAM, Médecine, ENSA).
Version statique : aucun serveur, aucune base de données. S'ouvre directement dans un navigateur.

---

## Contenu

| Concours | Questions | Barème | Sessions |
|----------|-----------|--------|----------|
| **ENSAM** — Sciences Math A & B | 110 | +2 / −1 | 2012, 2014, 2015, 2024, 2025 |
| **Médecine** — Physique, Chimie, Maths, Bio | 50 | +1 / 0 (sans pénalité) | Juillet 2021, Sujet entraînement |
| **ENSA** — Maths & Physique-Chimie | 142 | +1 / −0,25 | 2019, 2021, 2022, 2023, 2025 |

---

## Comment utiliser

1. Copier le dossier `CONCOUR` n'importe où (Bureau, clé USB, disque dur…)
2. Double-cliquer sur **`index.html`**
3. Choisir un concours → configurer les filtres → **Démarrer l'entraînement**

Aucune installation requise. Fonctionne sur Windows, Mac et Linux.

---

## Prérequis

| Élément | Requis |
|---------|--------|
| Navigateur web (Chrome, Firefox, Edge, Safari) | ✅ Oui |
| Connexion internet | ⚡ Optionnelle (voir ci-dessous) |
| PHP / MySQL / Node.js / serveur | ❌ Non |

### Connexion internet

KaTeX (rendu des formules mathématiques) est chargé depuis un CDN.

- **Avec internet** → formules LaTeX affichées proprement (fractions, intégrales, racines…)
- **Sans internet** → formules en texte brut (`$\frac{1}{2}$`) — le quiz reste entièrement jouable

---

## Mode 100 % hors-ligne (KaTeX local)

Pour utiliser sans aucune connexion internet :

1. Télécharger KaTeX v0.16.9 : https://github.com/KaTeX/KaTeX/releases/tag/v0.16.9
2. Extraire et placer dans `CONCOUR/katex/` (doit contenir `katex.min.css`, `katex.min.js`, `auto-render.min.js` et le dossier `fonts/`)
3. Dans chaque fichier `ensam/index.html`, `medecine/index.html` et `ensa/index.html`, remplacer les 3 lignes CDN :

```html
<!-- Remplacer ceci : -->
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css" crossorigin="anonymous">
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.js" crossorigin="anonymous"></script>
<script defer src="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/contrib/auto-render.min.js" crossorigin="anonymous"></script>

<!-- Par ceci : -->
<link rel="stylesheet" href="../katex/katex.min.css">
<script defer src="../katex/katex.min.js"></script>
<script defer src="../katex/auto-render.min.js"></script>
```

---

## Structure des fichiers

```
CONCOUR/
├── index.html              ← Page d'accueil (choix du concours)
│
├── ensam/
│   ├── index.html          ← Interface quiz ENSAM
│   ├── style.css           ← Palette bleue marine / or
│   ├── questions.js        ← 110 questions (données JSON embarquées)
│   └── app.js              ← Logique quiz (filtres, timer, barème, résultats)
│
├── medecine/
│   ├── index.html          ← Interface quiz Médecine
│   ├── style.css           ← Palette teal / rouge
│   ├── questions.js        ← 50 questions
│   └── app.js
│
└── ensa/
    ├── index.html          ← Interface quiz ENSA
    ├── style.css           ← Palette verte
    ├── questions.js        ← 142 questions
    └── app.js
```

---

## Fonctionnalités

- **Filtres** : matière, session, nombre de questions (10 / 20 / 40 / toutes)
- **Modes** : Examen (chrono + barème réel) ou Entraînement libre (sans chrono)
- **Validation par question** : verdict immédiat + correction détaillée après chaque réponse
- **Formules LaTeX** : rendu mathématique via KaTeX (CDN ou local)
- **Revue finale** : récapitulatif complet avec toutes les corrections en fin de session
- **Responsive** : fonctionne sur smartphone et tablette

---

## Source des données

Les questions proviennent du site [concours-trainer.test](http://concours-trainer.test) (base MySQL locale, Laragon).
Cette version portable est un export statique généré le **20 juin 2026**.

> ⚠️ Outil d'entraînement personnel, non officiel. Les corrigés ont été établis par calcul ou
> retranscrits depuis des annales — en cas de doute, recouper avec un corrigé officiel.
