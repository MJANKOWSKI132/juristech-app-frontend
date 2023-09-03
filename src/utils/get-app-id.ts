import { User } from "firebase/auth";
import * as FingerprintJS from '@fingerprintjs/fingerprintjs';  

const getAppID = async (user: User) => {
    let appId = user.uid as (string | null);
    if (!user.isAnonymous)
        return appId!;
    appId = localStorage.getItem('id');
    if (appId)
        return appId;
    const fp = await FingerprintJS.load();
    const result = await fp.get();
    appId = result.visitorId;
    localStorage.setItem('id', appId);
    return appId!;
}

export default getAppID;