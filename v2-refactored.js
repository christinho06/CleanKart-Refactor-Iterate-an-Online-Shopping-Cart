// ============================================================
//  VERSION 2 — CODE REFACTORISÉ (sans patterns encore)
//
//  Changements par rapport à V1 :
//  ✅ Noms clairs : items, quantity, price, name, total
//  ✅ Calcul du total extrait dans calculateTotal() — plus de duplication
//  ✅ show() découpée en displayItems() + displaySummary()
//  ✅ Logique de remise extraite dans applyDiscount()
//  ✅ Bug corrigé dans notifyPriceDrop() (newPrice < oldPrice)
//  ✅ Code mort supprimé (x, calc(), clr() inutilisée)
//  ✅ === partout à la place de ==
//  ✅ État encapsulé dans un objet cart (plus de globaux éparpillés)
// ============================================================

// État centralisé — un seul objet au lieu de variables globales éparpillées
const cart = {
  items: [],
};

// ── Calcul (extrait — plus jamais dupliqué) ───────────────────

function calculateTotal() {
  return cart.items.reduce((sum, item) => sum + item.quantity * item.price, 0);
}

function calculateSubtotal(item) {
  return item.quantity * item.price;
}

// ── Gestion du panier ─────────────────────────────────────────

function addItem(name, quantity, price) {
  const existing = cart.items.find(item => item.name === name);
  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ name, quantity, price });
  }
}

function removeItem(name) {
  cart.items = cart.items.filter(item => item.name !== name);
}

function clearCart() {
  cart.items = [];
}

// ── Affichage (découpé en sous-fonctions) ─────────────────────

function displayItems() {
  if (cart.items.length === 0) {
    console.log("  (panier vide)");
    return;
  }
  cart.items.forEach(item => {
    const subtotal = calculateSubtotal(item).toFixed(2);
    console.log(`  ${item.name} x${item.quantity} = ${subtotal} TND`);
  });
}

function applyDiscount(total) {
  if (total > 100) return { rate: 0.10, label: "10% (> 100 TND)" };
  if (total > 50)  return { rate: 0.05, label: "5%  (> 50 TND)"  };
  return { rate: 0, label: "Aucune remise" };
}

function displaySummary() {
  const total    = calculateTotal();
  const discount = applyDiscount(total);
  const saving   = total * discount.rate;
  const final    = total - saving;

  console.log(`  ─────────────────────────`);
  console.log(`  Sous-total : ${total.toFixed(2)} TND`);
  console.log(`  Remise     : ${discount.label}`);
  if (saving > 0) console.log(`  Économie   : -${saving.toFixed(2)} TND`);
  console.log(`  Total final: ${final.toFixed(2)} TND`);
}

function viewCart() {
  console.log("\n🛒 Panier :");
  displayItems();
  displaySummary();
}

// ── Notifications (bug corrigé + séparée du reste) ────────────

function notifyPriceDrop(productName, oldPrice, newPrice) {
  if (newPrice < oldPrice) {   // ✅ BUG CORRIGÉ (était > en V1)
    const saving = (oldPrice - newPrice).toFixed(2);
    console.log(`📉 Baisse de prix : ${productName} | ${oldPrice} → ${newPrice} TND (-${saving} TND)`);
  }
}

// ── Démo ─────────────────────────────────────────────────────
console.log("=== V2 : CODE REFACTORISÉ ===\n");

addItem("Apple",    3,  5.0);
addItem("Orange",   5,  8.0);
addItem("Banana",   2,  3.5);
addItem("Mango",    4, 12.0);  // total > 100 → remise 10%

viewCart();

removeItem("Apple");
viewCart();

notifyPriceDrop("Orange", 8.0, 6.5);
notifyPriceDrop("Apple",  5.0, 6.0); // pas de notification (prix monte)
