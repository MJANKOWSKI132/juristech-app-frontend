import { Dispatch } from 'redux';
import { Actions } from '../types';
import { firestore } from '../firebase';
import { Timestamp, collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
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

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const startOfMonthTimestamp = Timestamp.fromDate(startOfMonth);
        
        let q = query(
            collection(firestore, 'USERS', appId, 'COMPLETED_PROCESSES'),
            where('timeFinished', '>', startOfMonthTimestamp),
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
            where('timeJoined', '>', startOfMonthTimestamp)
        )
        querySnapshot = await getDocs(q);

        const freeAddOnDocRef = await getDoc(doc(firestore, 'FREE_ADD_ONS', 'user_joined'));
        if (!freeAddOnDocRef.exists()) 
            throw new Error('Error, no Free Add On doc ref exists with ID: user_joined');
        const freeAddOnDocData = freeAddOnDocRef.data()! as IUserLimit;

        dispatch({
            type: 'RETRIEVE_FREE_ADD_ON_DATA',
            pdfChat: freeAddOnDocData.pdf_chat,
            pdfChatMessage: freeAddOnDocData.pdf_chat_message,
            caseStudyAnalysis: freeAddOnDocData.case_study_analysis
        } as Actions)
        
        if (caseStudyAnalysis !== -1)
            caseStudyAnalysis += (freeAddOnDocData.case_study_analysis * querySnapshot.size);
        if (pdfChat !== -1)
            pdfChat += (freeAddOnDocData.pdf_chat * querySnapshot.size);
        if (pdfChatMessage !== -1)
            pdfChatMessage += (freeAddOnDocData.pdf_chat_message * querySnapshot.size);

        q = query(
            collection(firestore, 'USERS', appId, 'REFERRED_BY'),
            where('referredDate', '>', startOfMonthTimestamp),
            limit(1)
        );
        querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            if (caseStudyAnalysis !== -1)
                caseStudyAnalysis += freeAddOnDocData.case_study_analysis;
            if (pdfChat !== -1)
                pdfChat += freeAddOnDocData.pdf_chat;
            if (pdfChatMessage !== -1)
                pdfChatMessage += freeAddOnDocData.pdf_chat_message;
        }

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