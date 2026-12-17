import { Router } from 'express';
import multer from 'multer';
import Scan from '../models/Scan.js';
import { analyzeLabel, compareProducts } from '../services/ai.js';
import { uploadImage } from '../services/storage.js';

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 8 * 1024 * 1024 } });
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);

// Anonymous per-device history: the client sends a random id it keeps in localStorage.
router.use((req, res, next) => {
  req.userId = req.get('x-user-id');
  if (!req.userId) return res.status(400).json({ error: 'Missing x-user-id header' });
  next();
});

router.post('/analyze', upload.single('image'), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Add a photo of the label.' });
  const { concerns = '', price = '' } = req.body;
  const [analysis, imageUrl] = await Promise.all([
    analyzeLabel(req.file.buffer, req.file.mimetype, concerns, price),
    uploadImage(req.file.buffer),
  ]);
  const scan = await Scan.create({
    userId: req.userId, productName: analysis.productName, imageUrl, concerns, analysis,
  });
  res.status(201).json(scan);
}));

router.get('/', wrap(async (req, res) => {
  res.json(await Scan.find({ userId: req.userId }).sort('-createdAt').limit(100));
}));

router.post('/compare', wrap(async (req, res) => {
  const [a, b] = await Promise.all([
    Scan.findOne({ _id: req.body.a, userId: req.userId }),
    Scan.findOne({ _id: req.body.b, userId: req.userId }),
  ]);
  if (!a || !b) return res.status(404).json({ error: 'Pick two saved products.' });
  res.json(await compareProducts(a.analysis, b.analysis));
}));

router.delete('/:id', wrap(async (req, res) => {
  await Scan.deleteOne({ _id: req.params.id, userId: req.userId });
  res.status(204).end();
}));

export default router;
