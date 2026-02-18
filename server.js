const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Stockage en mémoire (remplacer par base de données en production)
const orders = new Map();

// ==========================================
// ROUTES API
// ==========================================

// Health check
app.get('/', (req, res) => {
    res.json({ 
        status: 'OK',
        service: 'Sneaker Pro API',
        version: '1.0.0',
        timestamp: new Date().toISOString()
    });
});

// Créer une commande
app.post('/api/order/create', (req, res) => {
    const { items, total, clientPhone, paymentMethod } = req.body;
    
    const orderId = 'CMD' + Date.now();
    const confirmationCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    const order = {
        id: orderId,
        items,
        total,
        clientPhone,
        paymentMethod,
        confirmationCode,
        status: 'pending',
        createdAt: new Date().toISOString(),
        paidAt: null
    };
    
    orders.set(orderId, order);
    
    res.json({
        success: true,
        orderId,
        confirmationCode,
        merchantPhone: process.env.MERCHANT_PHONE || '93469090'
    });
});

// Confirmer un paiement (appelé par l'admin)
app.post('/api/order/confirm', (req, res) => {
    const { orderId, confirmationCode } = req.body;
    
    const order = orders.get(orderId);
    if (!order) {
        return res.status(404).json({ success: false, error: 'Commande non trouvée' });
    }
    
    if (order.confirmationCode !== confirmationCode) {
        return res.status(400).json({ success: false, error: 'Code invalide' });
    }
    
    order.status = 'completed';
    order.paidAt = new Date().toISOString();
    
    res.json({ success: true, order });
});

// Vérifier statut commande
app.get('/api/order/:orderId', (req, res) => {
    const order = orders.get(req.params.orderId);
    if (!order) {
        return res.status(404).json({ error: 'Non trouvé' });
    }
    res.json(order);
});

// Liste des commandes (pour admin)
app.get('/api/orders', (req, res) => {
    const allOrders = Array.from(orders.values())
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(allOrders);
});

// ==========================================
// DÉMARRAGE
// ==========================================

app.listen(PORT, () => {
    console.log(`
    ╔══════════════════════════════════════╗
    ║     🚀 SNEAKER PRO API DÉMARRÉE      ║
    ╠══════════════════════════════════════╣
    ║  Port: ${PORT}                        ║
    ║  URL:  http://localhost:${PORT}       ║
    ╚══════════════════════════════════════╝
    `);
});