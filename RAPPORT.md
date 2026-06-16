# Rapport de refactorisation — Shopping Cart System

---

## Itération 1 → 2 : Refactorisation de base

### Code smells identifiés dans V1

| # | Code smell | Exemple dans V1 | Impact |
|---|---|---|---|
| 1 | **Noms incompréhensibles** | `c`, `q`, `p`, `n`, `tot`, `x` | Illisible sans contexte |
| 2 | **Variables globales exposées** | `var c = []`, `var tot = 0` | N'importe qui peut les modifier |
| 3 | **Duplication de code** | Calcul du total copié 3 fois | Un bug corrigé à un endroit, oublié ailleurs |
| 4 | **Fonctions trop longues** | `show()` affiche, calcule ET applique la remise | Impossible à tester unitairement |
| 5 | **Logique métier hard-codée** | Remises `if (t > 100)` dans `show()` | Changer une remise = toucher à l'affichage |
| 6 | **Bug** | `if (newP > oldP)` notifie quand le prix monte | Comportement inversé |
| 7 | **Code mort** | `x`, `calc()`, `clr()` jamais utilisés | Confusion, bruit |
| 8 | **Comparaison faible** | `==` au lieu de `===` | Bugs de type silencieux |

### Techniques de refactorisation appliquées (V2)

- **Extract Method** : `calculateTotal()`, `calculateSubtotal()`, `applyDiscount()`, `displayItems()`, `displaySummary()`
- **Rename Variable/Method** : `c` → `cart.items`, `add` → `addItem`, `del` → `removeItem`
- **Remove Dead Code** : suppression de `x`, `calc()`, variable `tot` orpheline
- **Encapsulate Data** : état regroupé dans un objet `cart` au lieu de globaux éparpillés
- **Fix Bug** : condition `newPrice < oldPrice` corrigée dans `notifyPriceDrop()`

---

## Itération 2 → 3 : Intégration des design patterns

### Strategy — Calcul de remise

**Problème V2** : `applyDiscount()` est une fonction isolée avec une logique fixe. Changer le système de remise oblige à modifier le code existant (violation du principe Open/Closed).

**Solution V3** : Chaque règle de remise devient une classe indépendante :

| Stratégie | Comportement |
|---|---|
| `NoDiscount` | Aucune remise |
| `TieredDiscount` | 5% ou 10% selon le total |
| `PercentageDiscount` | N% configurable |
| `FixedDiscount` | Montant fixe déduit |

Le panier reçoit une stratégie via `setStrategy()` — on peut la changer à la volée sans toucher au code du `Cart`.

### Observer — Notifications de baisse de prix

**Problème V2** : `notifyPriceDrop()` est appelée manuellement. Si on oublie de l'appeler, aucune notification n'est envoyée. De plus, elle n'est pas liée au produit.

**Solution V3** : `Product` gère sa propre liste d'abonnés. Quand `updatePrice()` détecte une baisse, il notifie automatiquement chaque `PriceDropObserver`. Le code client n'a pas à s'en souvenir.

### Builder — Création de Product

**Problème V2** : un produit est un objet littéral `{ name, quantity, price }` — simple mais limité. Si on ajoute une catégorie, description, stock, taxe, le constructeur devient `new Product("Apple", 5.0, "Fruits", "Bio", 100, 0.07)` — illisible.

**Solution V3** : le `ProductBuilder` permet une construction lisible étape par étape :
```js
new ProductBuilder("Apple")
  .withPrice(5.0)
  .withCategory("Fruits")
  .withStock(100)
  .build();
```

---

## Principes de clean code respectés

- **Single Responsibility** : chaque classe fait une seule chose (Cart gère les articles, DiscountStrategy calcule les remises, PriceDropObserver envoie des alertes)
- **Open/Closed** : ajouter une nouvelle remise = créer une nouvelle classe, pas modifier `Cart`
- **DRY** (Don't Repeat Yourself) : `calculateTotal()` appelé une seule fois, pas copié
- **Naming** : noms explicites, méthodes courtes, aucun commentaire pour expliquer *quoi* (le code se lit seul)

---

## Conclusion

Le code procédural de V1 fonctionne mais est fragile : un bug ou un changement de règle métier peut casser plusieurs endroits à la fois. Après refactorisation (V2), le code est lisible et sans duplication. Après l'ajout des patterns (V3), le code est **extensible sans modification** : on peut ajouter une promotion, un nouveau canal de notification, ou un nouveau champ produit sans toucher aux classes existantes.
