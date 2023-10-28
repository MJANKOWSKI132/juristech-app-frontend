import { getIdToken } from "firebase/auth";
import { auth } from "../firebase";

const getToken = async (): Promise<string> => {
    const currentUser = auth.currentUser;
    if (!currentUser)
        throw new Error('No user currently logged in!');
    return await getIdToken(currentUser, false);
};

export default getToken;