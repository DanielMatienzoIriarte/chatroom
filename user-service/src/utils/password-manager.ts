import bycrypt from "bcryptjs";

/**
 * Takes a plain text password as input and returns the hashed password.
 * @param password: string
 * @returns Promise<string>
 */
export const encryptPassword = async (password: string): Promise<string> => {
    const encryptedPassword = await bycrypt.hash(password, 12);

    return encryptedPassword;
};

/**
 * Checks if a provided password matches the stored hash.
 * @param password: string
 * @param userPassword: string 
 * @returns Promise<boolean>
 */
export const isPasswordMatch = async(password: string, userPassword:string): Promise<boolean> => {
    const isPasswordMatch = await bycrypt.compare(password, userPassword);

    return isPasswordMatch;
};
