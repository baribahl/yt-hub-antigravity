import express from 'express';
import downloadRoutes from './download';
import transcriptRoutes from './transcript';
import historyRoutes from './history';

const router = express.Router();

router.use('/download', downloadRoutes);
router.use('/transcript', transcriptRoutes);
router.use('/history', historyRoutes);

export default router;
