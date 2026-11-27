import express from 'express';
import Category from '../models/Category.js';
import { protect, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    return res.json(categories);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, requireRole('admin'), async (req, res) => {
  try {
    const { name, description, icon } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required.' });
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cat = await Category.create({ name: name.trim(), slug, description, icon: icon || 'Layers' });
    return res.status(201).json(cat);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    const { name, description, icon, isActive } = req.body;
    const update = { description, icon, isActive };
    if (name) {
      update.name = name.trim();
      update.slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    const cat = await Category.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!cat) return res.status(404).json({ message: 'Category not found.' });
    return res.json(cat);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, requireRole('admin'), async (req, res) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    return res.json({ message: 'Category deleted.' });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
});

export default router;
