import { Router } from "express";
import AuthController from "../controllers/auth-controller";

const userRoutes = Router();
const authController = new AuthController();

userRoutes.post('/register', authController.register);
userRoutes.post('/login', authController.login);

export default userRoutes;
