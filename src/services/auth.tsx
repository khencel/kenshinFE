import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

export interface TokenPayload {
    user_id: number;
    exp: number;
    iat: number;
    token_type: string;
    role: number;
    email: string;
    first_name: string;
    last_name: string;
}

export const getUserFromToken = (): TokenPayload | null => {
    const token = Cookies.get("access_token");

    if (!token) {
        console.log("Access token not found");
        return null;
    }

    try {
        const decoded = jwtDecode<TokenPayload>(token);

        console.log("Decoded JWT:", decoded);

        return decoded;
    } catch (error) {
        console.error("Invalid token:", error);
        return null;
    }
};