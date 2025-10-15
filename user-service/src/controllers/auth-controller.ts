import { StatusCodes } from "http-status-codes";
import config from "../config/config";
import { IUser, User } from "../database";
import ApiError from "../utils/api-error";
import { encryptPassword, isPasswordMatch } from "../utils/password-manager"
import { Request, Response } from "express";
import jwt from "jsonwebtoken";

const jwtSecret = config.JWT_SECRET as jwt.Secret;
const COOKIE_EXPIRATION_DAYS = 90;
const expirationDate = new Date(
    Date.now() + COOKIE_EXPIRATION_DAYS * 24 * 60 * 60 * 1000
);
const cookieOptions = {
    expires: expirationDate,
    secure: false,
    httpOnly: true,
};

class AuthController {
    /**
     * 
     * @param request: Request
     * @param response: Response
     * @returns Promise<Response<any, Record<string, any>>>
     */
    register = async (request: Request, response: Response): Promise<Response<any, Record<string, any>>> => {
        try {
            const { name, email, password } = request.body;
            const userExists = await User.findOne({ email });

            if (userExists) {
                throw new ApiError(StatusCodes.CONFLICT, 'User Exists');
            }

            const user = await User.create({
                name,
                email,
                password: await encryptPassword(password),
            })

            return response.json({
                status: StatusCodes.OK,
                message: 'User regsiteded successfully',
                data: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                }
            });
        } catch (error: any) {
            return response.json({
                status: StatusCodes.INTERNAL_SERVER_ERROR,
                message:error.message,
            })
        }
    };

    /**
     * 
     * @param User: IUser
     * @param response: Response
     */
    createToken = async(User:IUser, response: Response) => {
        const { name, email, id } = User;
        const token = jwt.sign(
            { name, email, id },
            jwtSecret,
            { expiresIn: '1d' },
        );

        if (config.env === 'production') {
            cookieOptions.secure = true;
        }

        response.cookie('jwt', token, cookieOptions);
    }

    /**
     * 
     * @param request: Request
     * @param response : Response
     * @returns Promise<Response<any, Record<string, any>>>
     */
    login = async (request: Request, response: Response): Promise<Response<any, Record<string, any>>> => {
        try {
            const { email, password } = request.body;
            const user = await User.findOne({
                email, password
            });

            if (!user || !(await isPasswordMatch(password, user.password))) {
                throw new ApiError(StatusCodes.BAD_REQUEST, 'Incorrect credentials');
            }

            const token = await this.createToken(user, response);

            return response.json({
                status: StatusCodes.OK,
                message: 'User logged in successful',
                token,
            });
        } catch (error: any) {
            return response.json({
                status:StatusCodes.INTERNAL_SERVER_ERROR,
                message: error.message,
            });
        }
    }
};

export default AuthController;
