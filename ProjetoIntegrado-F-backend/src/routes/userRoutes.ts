import { Router } from 'express';
import UserController from '../controllers/UserController';

const router = Router();

router.get('/all', UserController.getAll);
router.get('/get/:cpf', UserController.get);
router.get('/get/email/:email', UserController.getByEmail);
router.post('/create', UserController.create);
router.patch('/edit/:cpf', UserController.update);
router.patch('/edit/password/:cpf', UserController.updatePassword);
router.delete('/delete/:cpf', UserController.delete);

router.post('/recovery-password', UserController.recoveryPassword);
router.post('/code-verification', UserController.codeVerificationValidate);

router.post('/cart/calculate', UserController.calculateCart);
router.get('/cart/:cpf', UserController.getAllCart);
router.post('/cart', UserController.addCart);
router.delete('/cart', UserController.deleteCart);
router.delete('/cart/:cpf', UserController.deleteAllCart);

router.get('/shopping/:cpf', UserController.getAllShopping);
router.post('/shopping', UserController.addShopping);

export default router;