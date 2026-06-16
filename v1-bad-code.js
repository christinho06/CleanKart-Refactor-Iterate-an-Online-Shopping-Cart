// ============================================================
//  VERSION 1 — MAUVAIS CODE (intentionnel)
//  Code smells identifiés :
//  [1] Noms de variables/fonctions incompréhensibles (c, q, p, n, tot, x)
//  [2] Variables globales exposées partout
//  [3] Calcul du total dupliqué 3 fois
//  [4] Fonctions trop longues (font tout en même temps)
//  [5] Logique de remise hard-codée dans show()
//  [6] Bug : condition inversée dans notif() (newP > oldP au lieu de <)
//  [7] Code mort : x, calc(), clr() ne sont pas utilisés
//  [8] == au lieu de ===
//  [9] Couplage fort : notification mélangée avec la logique panier
// ============================================================

var c   = [];   // [1][2] nom incompréhensible, global
var tot = 0;    // [1][2]
var x   = 0;    // [7] dead code — jamais utilisé

function add(n, q, p) {   // [1] paramètres à une lettre
  var found = false;
  for (var i = 0; i < c.length; i++) {
    if (c[i].n == n) {    // [8] == au lieu de ===
      c[i].q = c[i].q + q;
      found = true;
    }
  }
  if (!found) {
    c.push({ n: n, q: q, p: p });
  }
  // [3] Calcul du total dupliqué (#1)
  tot = 0;
  for (var i = 0; i < c.length; i++) {
    tot = tot + c[i].q * c[i].p;
  }
}

function show() {   // [4] fonction trop longue — affiche ET calcule ET applique remise
  console.log("Cart:");
  for (var i = 0; i < c.length; i++) {
    var s = c[i].q * c[i].p;
    console.log(c[i].n + " x" + c[i].q + " = " + s);
  }
  // [3] Calcul du total dupliqué (#2)
  var t = 0;
  for (var i = 0; i < c.length; i++) {
    t = t + c[i].q * c[i].p;
  }
  console.log("Total: " + t);
  // [5] Logique de remise hard-codée ici
  if (t > 100) {
    console.log("Discount: 10%");
    console.log("Final: " + (t * 0.9).toFixed(2));
  } else if (t > 50) {
    console.log("Discount: 5%");
    console.log("Final: " + (t * 0.95).toFixed(2));
  } else {
    console.log("No discount");
    console.log("Final: " + t.toFixed(2));
  }
}

function del(n) {
  for (var i = 0; i < c.length; i++) {
    if (c[i].n == n) {   // [8]
      c.splice(i, 1);
    }
  }
  // [3] Calcul du total dupliqué (#3)
  tot = 0;
  for (var i = 0; i < c.length; i++) {
    tot = tot + c[i].q * c[i].p;
  }
}

function clr() {  // [7] dead code — jamais appelée dans la démo
  c   = [];
  tot = 0;
  x   = 0;  // [7]
}

// [6] Bug : condition inversée — notifie quand prix MONTE pas quand il BAISSE
// [9] Notification couplée au reste sans aucune abstraction
function notif(item, oldP, newP) {
  if (newP > oldP) {   // [6] BUG: devrait être newP < oldP
    console.log("Price dropped for " + item);
  }
}

// [7] Fonction inutilisée — dead code
function calc(a, b) {
  return a + b;
}

// ── Démo ─────────────────────────────────────────────────────
console.log("=== V1 : MAUVAIS CODE ===\n");
add("Apple",  3, 5.0);
add("Orange", 5, 8.0);
add("Banana", 2, 3.5);
show();
console.log("");
del("Apple");
show();
