import express from 'express';
import User from '../models/User.js';
import Business from '../models/Business.js';
import Product from '../models/Product.js';
import Quotation from '../models/Quotation.js';
import Negotiation from '../models/Negotiation.js';
import Order from '../models/Order.js';
import Category from '../models/Category.js';
import { protect, requireRole } from '../middleware/auth.js';
import { createNotification } from '../utils/notify.js';

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/stats', async (_req, res) => {
  try {
    const [
      totalBusinesses,
      totalBuyers,
      totalSellers,
      totalProducts,
      pendingProducts,
      totalQuotations,
      totalNegotiations,
      activeNegotiations,
      totalOrders,
      totalCategories,
      orders,
      recentNegotiations,
      recentOrders,
    ] = await Promise.all([
      Business.countDocuments(),
      User.countDocuments({ role: 'buyer' }),
      User.countDocuments({ role: 'seller' }),
      Product.countDocuments(),
      Product.countDocuments({ approvalStatus: 'pending' }),
      Quotation.countDocuments(),
      Negotiation.countDocuments(),
      Negotiation.countDocuments({ status: 'active' }),
      Order.countDocuments(),
      Category.countDocuments(),
      Order.find({ status: { $ne: 'Cancelled' } }).select('totalAmount status'),
      Negotiation.find()
        .populate('productId', 'name unit')
        .populate('buyerId', 'name')
        .populate('sellerId', 'name')
        .sort({ updatedAt: -1 })
        .limit(6),
      Order.find()
        .populate('productId', 'name')
        .populate('buyerId', 'name')
        .populate('sellerId', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
    ]);

    const totalVolume = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    return res.json({
      totalBusinesses,
      totalBuyers,
      totalSellers,
      totalProducts,
      pendingProducts,
      totalQuotations,
      totalNegotiations,
      activeNegotiations,
      totalOrders,
      totalCategories,
      totalVolume,
      recentNegotiations,
      recentOrders,
    });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/users', async (_req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('businessId', 'businessName city state verified verificationStatus reports')
      .sort({ createdAt: -1 });
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    if (user.role === 'admin') return res.status(400).json({ message: 'Cannot suspend admin.' });
    user.isActive = !user.isActive;
    await user.save();
    return res.json(user);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/businesses', async (_req, res) => {
  try {
    const businesses = await Business.find()
      .populate('userId', 'name email mobile role isActive')
      .sort({ createdAt: -1 });
    return res.json(businesses);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/businesses/:id/verify', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid verification status.' });
    }
    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { verified: status === 'verified', verificationStatus: status },
      { new: true }
    );
    if (!business) return res.status(404).json({ message: 'Business not found.' });

    await createNotification({
      userId: business.userId,
      type: 'account_verified',
      title: `Business Account ${status === 'verified' ? 'Verified' : 'Updated'}`,
      message:
        status === 'verified'
          ? `${business.businessName} is now a Verified DealBridge Partner.`
          : `Verification status for ${business.businessName} changed to ${status}.`,
      link: '/products',
    });

    return res.json(business);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/businesses/:id/clear-reports', async (req, res) => {
  try {
    const business = await Business.findByIdAndUpdate(
      req.params.id,
      { $set: { reports: [] } },
      { new: true }
    );
    return res.json(business);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/products', async (_req, res) => {
  try {
    const products = await Product.find()
      .populate('businessId', 'businessName city verified')
      .populate('sellerId', 'name email')
      .sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/products/:id/approval', async (req, res) => {
  try {
    const { approvalStatus } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(approvalStatus)) {
      return res.status(400).json({ message: 'Invalid approval status.' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { approvalStatus },
      { new: true }
    );
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    await createNotification({
      userId: product.sellerId,
      type: 'product_status',
      title: `Product Listing ${approvalStatus}`,
      message: `${product.name} has been ${approvalStatus} by DealBridge Admin.`,
      link: '/seller/dashboard',
    });

    return res.json(product);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/negotiations', async (_req, res) => {
  try {
    const negotiations = await Negotiation.find()
      .populate('productId', 'name unit')
      .populate({ path: 'buyerId', select: 'name', populate: { path: 'businessId', select: 'businessName' } })
      .populate({ path: 'sellerId', select: 'name', populate: { path: 'businessId', select: 'businessName' } })
      .sort({ updatedAt: -1 });
    return res.json(negotiations);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.get('/orders', async (_req, res) => {
  try {
    const orders = await Order.find()
      .populate('productId', 'name unit')
      .populate({ path: 'buyerId', select: 'name', populate: { path: 'businessId', select: 'businessName' } })
      .populate({ path: 'sellerId', select: 'name', populate: { path: 'businessId', select: 'businessName' } })
      .sort({ createdAt: -1 });
    return res.json(orders);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
