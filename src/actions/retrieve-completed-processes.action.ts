import { Dispatch } from 'redux';
import { Actions } from '../types';
import { firestore } from '../firebase';
import { Timestamp, collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { User, getIdTokenResult } from 'firebase/auth';
import getAppID from '../utils/get-app-id';
import { IUserLimit } from '../models/user-limit';
import showSnackbar from '../utils/show-snackbar';

export const retrieveCompletedProcesses = (user: User) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: "RETRIEVE_COMPLETED_PROCESSES_INITIATE"
        } as Actions)
        const appId = await getAppID(user);

        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
        const oneMonthAgoTimestamp = Timestamp.fromDate(oneMonthAgo);
        
        let q = query(
            collection(firestore, 'USERS', appId, 'COMPLETED_PROCESSES'),
            where('timeFinished', '>', oneMonthAgoTimestamp),
            where('status', '==', 'COMPLETED')
        );
        let querySnapshot = await getDocs(q);

        const decodedToken = await getIdTokenResult(user, true);
        const stripeRole = decodedToken.claims.stripeRole;

        let userLimitDoc: IUserLimit | null = null;

        if (stripeRole !== 'plus') {
            const freePlanDocRef = await getDoc(doc(firestore, 'USER_LIMITS', 'free'));
            if (!freePlanDocRef.exists())
                throw new Error("No USER_LIMITS doc exists with ID: 'free'");
            userLimitDoc = freePlanDocRef.data()! as IUserLimit;
        } else {
            const plusPlanDocRef = await getDoc(doc(firestore, 'USER_LIMITS', 'plus'));
            if (!plusPlanDocRef.exists())
                throw new Error("No USER_LIMITS doc exists with ID: 'plus'");
            userLimitDoc = plusPlanDocRef.data()! as IUserLimit;
        }

        let caseStudyAnalysis = userLimitDoc.case_study_analysis;
        let pdfChat = userLimitDoc.pdf_chat;
        let pdfChatMessage = userLimitDoc.pdf_chat_message;

        for (const doc of querySnapshot.docs) {
            const docData = doc.data();
            if (docData.type === 'CASE_STUDY_ANALYSIS' && caseStudyAnalysis !== -1) {
                --caseStudyAnalysis;
            } else if (docData.type === 'PDF_CHAT' && pdfChat !== -1) {
                --pdfChat;
            } else if (docData.type === 'PDF_CHAT_MESSAGE' && pdfChatMessage !== -1) {
                --pdfChatMessage;
            }
        }
        q = query(
            collection(firestore, 'USERS', appId, 'JOINED_USERS'),
            where('timeJoined', '>', oneMonthAgoTimestamp)
        )
        querySnapshot = await getDocs(q);
        caseStudyAnalysis += (10 * querySnapshot.size);
        pdfChat += (10 * querySnapshot.size);
        dispatch({
            type: "RETRIEVE_COMPLETED_PROCESSES_SUCCESS",
            caseStudyAnalysis,
            pdfChat,
            pdfChatMessage
        } as Actions)
    } catch (error: any) {
        console.error(error);
        showSnackbar('An error occurred whilst retrieving your completed tasks within JurisTech.', 'error', false, 3000);
        dispatch({
            type: 'RETRIEVE_COMPLETED_PROCESSES_ERROR'
        } as Actions)
    }
}