import {Router} from 'express';
import createUser from './registerUserController.js'
import loginUserController from './loginUserController.js';
import getCurrentUserController from './getCurrentUserControler.js';
import {authMiddleware} from '../middlewares/authenticationMiddleware.js';
import UpdateProfileController from './updateProfileController.js';
import getPublicUserController from './getPublicUserController.js';
import { avatarUpload, bannerUpload } from "../middlewares/uploadMiddleware.js";
import UploadBannerController from './uploadBannerController.js';
import { ChangePasswordController, DeleteAccountController } from './accountControllers.js';

const router = Router();

router.post('/register',createUser);
router.post('/login',loginUserController);
router.get('/me',authMiddleware,getCurrentUserController);
router.patch('/me',authMiddleware,avatarUpload,UpdateProfileController);
router.post('/me/banner',authMiddleware,bannerUpload,UploadBannerController);
router.patch('/me/password',authMiddleware,ChangePasswordController);
router.delete('/me',authMiddleware,DeleteAccountController);
router.get('/:username',getPublicUserController)

export default router