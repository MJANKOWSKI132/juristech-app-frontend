import { AxiosRequestConfig } from "axios";
import getToken from "./getToken";

const authorisedFetchRequest = async (body: any, url: string, headers: Headers, method: AxiosRequestConfig['method']) => {
    const token = await getToken();
    headers.append('Authorization', `Bearer ${token}`);

    return await fetch(url, {
        method,
        headers,
        body: JSON.stringify(body)
    });
}

export default authorisedFetchRequest;