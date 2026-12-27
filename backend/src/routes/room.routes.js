import express from 'express';
import authMiddleware from '../middleware/auth.middleware.js'
import roomController from '../controllers/room.controller.js';

const router = express.Router();


router.post("/create",authMiddleware,roomController.createRoom);
router.delete("/delete",authMiddleware,roomController.deleteRoom);
router.post("/add",authMiddleware,roomController.add);
router.post("/join",authMiddleware,roomController.join);
router.post("/save-subscription",authMiddleware,roomController.saveSubscription);
router.post("/next",authMiddleware,roomController.nextMember);
router.post("/getRoom",authMiddleware,roomController.getRoom);
router.get("/getMyRoom",authMiddleware,roomController.getMyRoom);
router.patch("/exit",authMiddleware,roomController.exit);

export default router;