// ============================================================
//  VERSION 3 — DESIGN PATTERNS INTÉGRÉS
//
//  ✅ STRATEGY  : calcul de remise interchangeable
//  ✅ OBSERVER  : notification automatique de baisse de prix
//  ✅ BUILDER   : création flexible de produits complexes
//  + Singleton pour le panier (une seule instance)
// ============================================================

// ─────────────────────────────────────────────────────────────
//  PATTERN STRATEGY — Calcul de remise
//  Chaque stratégie encapsule une règle de remise différente.
//  On peut en changer sans toucher au code du panier.
// ─────────────────────────────────────────────────────────────

class DiscountStrategy {
  apply(total) { throw new Error(`${this.constructor.name}.apply() not implemented`); }
}

class NoDiscount extends DiscountStrategy {
  apply(total) {
    return { saving: 0, final: total, label: "Aucune remise" };
  }
}

class TieredDiscount extends DiscountStrategy {
  // Remise par palier (logique de V1/V2 extraite ici)
  apply(total) {
    if (total > 100) return { saving: total * 0.10, final: total * 0.90, label: "10% (> 100 TND)" };
    if (total > 50)  return { saving: total * 0.05, final: total * 0.95, label: "5%  (> 50 TND)"  };
    return new NoDiscount().apply(total);
  }
}

class PercentageDiscount extends DiscountStrategy {
  constructor(rate, label) {
    super();
    this.rate  = rate;
    this.label = label ?? `${rate * 100}% de remise`;
  }
  apply(total) {
    const saving = total * this.rate;
    return { saving, final: total - saving, label: this.label };
  }
}

class FixedDiscount extends DiscountStrategy {
  constructor(amount) {
    super();
    this.amount = amount;
  }
  apply(total) {
    const saving = Math.min(this.amount, total);
    return { saving, final: total - saving, label: `-${this.amount.toFixed(2)} TND fixe` };
  }
}

// ─────────────────────────────────────────────────────────────
//  PATTERN OBSERVER — Notifications de baisse de prix
//  Un produit (Subject) notifie ses abonnés quand son prix baisse.
// ─────────────────────────────────────────────────────────────

class PriceDropObserver {
  constructor(name) { this.name = name; }

  update(product, oldPrice, newPrice) {
    const saved = (oldPrice - newPrice).toFixed(2);
    console.log(`📬 [${this.name}] Alerte : "${product.name}" a baissé de ${oldPrice} → ${newPrice} TND (économie : ${saved} TND)`);
  }
}

// ─────────────────────────────────────────────────────────────
//  PATTERN BUILDER — Création flexible de Product
//  Permet de construire un produit étape par étape,
//  sans constructeur à 6 arguments impossible à lire.
// ─────────────────────────────────────────────────────────────

class Product {
  #observers = [];

  constructor({ name, price, category, description, stock, taxRate }) {
    this.name        = name;
    this.price       = price;
    this.category    = category    ?? "Général";
    this.description = description ?? "";
    this.stock       = stock       ?? 0;
    this.taxRate     = taxRate     ?? 0;
  }

  // Observer pattern — gestion des abonnés
  subscribe(observer)   { this.#observers.push(observer); }
  unsubscribe(observer) { this.#observers = this.#observers.filter(o => o !== observer); }

  // Met à jour le prix et notifie si baisse
  updatePrice(newPrice) {
    const oldPrice = this.price;
    this.price = newPrice;
    if (newPrice < oldPrice) {
      this.#observers.forEach(obs => obs.update(this, oldPrice, newPrice));
    }
  }

  priceWithTax() {
    return this.price * (1 + this.taxRate);
  }

  toString() {
    return `${this.name} — ${this.price.toFixed(2)} TND (${this.category})`;
  }
}

class ProductBuilder {
  constructor(name) {
    this._config = { name };
  }

  withPrice(price)            { this._config.price       = price;       return this; }
  withCategory(category)      { this._config.category    = category;    return this; }
  withDescription(description){ this._config.description = description; return this; }
  withStock(stock)            { this._config.stock       = stock;       return this; }
  withTaxRate(taxRate)        { this._config.taxRate     = taxRate;     return this; }

  build() {
    if (!this._config.price) throw new Error("Price is required");
    return new Product(this._config);
  }
}

// ─────────────────────────────────────────────────────────────
//  SINGLETON CART — intègre les 3 patterns
// ─────────────────────────────────────────────────────────────

class Cart {
  static #instance = null;

  #items    = [];
  #strategy;

  constructor(strategy = new TieredDiscount()) {
    this.#strategy = strategy;
  }

  static getInstance(strategy) {
    if (!Cart.#instance) Cart.#instance = new Cart(strategy);
    return Cart.#instance;
  }

  // Injection de stratégie à la volée (Strategy pattern)
  setStrategy(strategy) {
    this.#strategy = strategy;
    console.log(`\n🔄 Stratégie changée : ${strategy.constructor.name}`);
  }

  addItem(product, quantity) {
    const existing = this.#items.find(i => i.product.name === product.name);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.#items.push({ product, quantity });
    }
    console.log(`  ➕ ${product.name} x${quantity} ajouté`);
  }

  removeItem(productName) {
    this.#items = this.#items.filter(i => i.product.name !== productName);
    console.log(`  ➖ ${productName} supprimé`);
  }

  clearCart() {
    this.#items = [];
  }

  #calculateTotal() {
    return this.#items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  }

  viewCart() {
    console.log("\n🛒 Panier :");
    if (!this.#items.length) { console.log("  (vide)"); return; }

    this.#items.forEach(({ product, quantity }) => {
      const sub = (product.price * quantity).toFixed(2);
      console.log(`  ${product.name.padEnd(12)} x${quantity}  @${product.price.toFixed(2)} TND  = ${sub} TND`);
    });

    const total    = this.#calculateTotal();
    const result   = this.#strategy.apply(total);  // Strategy appliquée ici

    console.log(`  ${"─".repeat(50)}`);
    console.log(`  Sous-total : ${total.toFixed(2)} TND`);
    console.log(`  Remise     : ${result.label}`);
    if (result.saving > 0) console.log(`  Économie   : -${result.saving.toFixed(2)} TND`);
    console.log(`  TOTAL FINAL: ${result.final.toFixed(2)} TND`);
  }
}

// ─────────────────────────────────────────────────────────────
//  DÉMONSTRATION
// ─────────────────────────────────────────────────────────────
console.log("=== V3 : DESIGN PATTERNS ===\n");

// Builder — construction lisible et flexible
const apple = new ProductBuilder("Apple")
  .withPrice(5.0)
  .withCategory("Fruits")
  .withStock(100)
  .withTaxRate(0.07)
  .build();

const orange = new ProductBuilder("Orange")
  .withPrice(8.0)
  .withCategory("Fruits")
  .withDescription("Oranges de Sicile")
  .withStock(80)
  .build();

const mango = new ProductBuilder("Mango")
  .withPrice(12.0)
  .withCategory("Fruits exotiques")
  .withStock(30)
  .build();

// Observer — abonnement aux baisses de prix
const alice = new PriceDropObserver("Alice");
const bob   = new PriceDropObserver("Bob");

apple.subscribe(alice);
apple.subscribe(bob);
orange.subscribe(alice);

// Singleton cart avec stratégie par défaut (Tiered)
const cart = Cart.getInstance();

console.log("── Ajout d'articles ──");
cart.addItem(apple,  3);
cart.addItem(orange, 5);
cart.addItem(mango,  4);   // total > 100 → remise 10%
cart.viewCart();

// Changement de stratégie (Strategy pattern)
cart.setStrategy(new FixedDiscount(15));
cart.viewCart();

cart.setStrategy(new PercentageDiscount(0.20, "Promo spéciale 20%"));
cart.viewCart();

// Observer déclenché par baisse de prix
console.log("\n── Mise à jour des prix ──");
apple.updatePrice(3.5);   // baisse → notifie Alice et Bob
orange.updatePrice(10.0); // hausse → aucune notification
orange.updatePrice(6.0);  // baisse → notifie Alice

cart.viewCart();
