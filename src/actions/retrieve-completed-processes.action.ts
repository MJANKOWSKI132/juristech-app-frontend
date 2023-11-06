import { Dispatch } from 'redux';
import { Actions } from '../types';
import { firestore } from '../firebase';
import { Timestamp, collection, doc, getDoc, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { User, getIdTokenResult } from 'firebase/auth';
import getAppID from '../utils/get-app-id';
import { IUserLimit } from '../models/user-limit';
import showSnackbar from '../utils/show-snackbar';

const areDatesWithinAWeekInSeconds = (date1: Date, date2: Date) => {
    const diffSeconds = Math.abs((date1.getTime() - date2.getTime()) / 1000);
    const secondsInAWeek = 7 * 24 * 60 * 60;
    return diffSeconds <= secondsInAWeek;
}

const addWeeksToDate = (date: Date, numWeeks = 1) => new Date(date.getTime() + numWeeks * (7 * 24 * 60 * 60 * 1000));

const insertDate = (dates: Date[], date: Date) => {
    let left = 0;
    let right = dates.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (dates[mid] < date) {
        left = mid + 1;
      } else if (dates[mid] > date) {
        right = mid - 1;
      } else {
        break;
      }
    }

    dates.splice(left, 0, date);
    return dates;
}

export const retrieveCompletedProcesses = (user: User) => async (dispatch: Dispatch<Actions>) => {
    try {
        dispatch({
            type: "RETRIEVE_COMPLETED_PROCESSES_INITIATE"
        } as Actions)
        const appId = await getAppID(user);

        const decodedToken = await getIdTokenResult(user, true);
        const stripeRole = decodedToken.claims.stripeRole;

        let userLimitDoc: IUserLimit | null = null;

        const isPlusUser = stripeRole === 'plus';
        if (isPlusUser) {
            dispatch({
                type: "RETRIEVE_COMPLETED_PROCESSES_SUCCESS",
                caseStudyAnalysis: -1,
                pdfChat: -1,
                pdfChatMessage: -1,
                chatbots: -1,
                plusUser: true
            } as Actions)
            return;
        }

        let dates = [] as Date[];
        if (!user.isAnonymous) {
            let q = query(
                collection(firestore, 'USERS', appId, 'REFERRED_BY'),
                limit(1)
            );
            let querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const referredDate = querySnapshot.docs.map(doc => doc.data()!.referredDate as Timestamp).map(ts => ts.toDate())[0] as any;
                dates.push(referredDate)
            }

            q = query(
                collection(firestore, 'USERS', appId, 'JOINED_USERS'),
                orderBy('timeJoined', 'asc')
            )
            querySnapshot = await getDocs(q);
            for (const date of querySnapshot.docs.map(doc => doc.data().timeJoined as Timestamp).map(ts => ts.toDate()))
                insertDate(dates, date);
        }

        if (dates.length > 0) {
            let newPlusDateExpiry = new Date();
            if (dates.length === 1) {
                newPlusDateExpiry = addWeeksToDate(dates[0]);
            } else {
                newPlusDateExpiry = addWeeksToDate(dates[0]);
                for (let i = 1; i < dates.length; ++i) {
                    const currDate = dates[i];
                    if (areDatesWithinAWeekInSeconds(currDate, newPlusDateExpiry)) {
                        newPlusDateExpiry = addWeeksToDate(newPlusDateExpiry);
                    } else {
                        newPlusDateExpiry = addWeeksToDate(currDate);
                    }
                }
            }
            const now = new Date();
            if (newPlusDateExpiry.getTime() - now.getTime() > 0) {
                dispatch({
                    type: "RETRIEVE_COMPLETED_PROCESSES_SUCCESS",
                    caseStudyAnalysis: -1,
                    pdfChat: -1,
                    pdfChatMessage: -1,
                    chatbots: -1,
                    plusUser: false,
                    plusExpiryDate: newPlusDateExpiry
                } as Actions)
                return;
            }
        }

        const freePlanDocRef = await getDoc(doc(firestore, 'USER_LIMITS', 'free'));
        if (!freePlanDocRef.exists())
            throw new Error("No USER_LIMITS doc exists with ID: 'free'");
        userLimitDoc = freePlanDocRef.data()! as IUserLimit;

        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);
        const startOfMonthTimestamp = Timestamp.fromDate(startOfMonth);
        
        const q = query(
            collection(firestore, 'USERS', appId, 'COMPLETED_PROCESSES'),
            where('timeFinished', '>', startOfMonthTimestamp),
            where('status', '==', 'COMPLETED')
        );
        const querySnapshot = await getDocs(q);

        let caseStudyAnalysis = userLimitDoc.case_study_analysis;
        let pdfChat = userLimitDoc.pdf_chat;
        let pdfChatMessage = userLimitDoc.pdf_chat_message;
        let chatbots = userLimitDoc.chatbots;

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

        if (chatbots !== -1) {
            const userCreatedChatbotsQuery = query(
                collection(firestore, 'USERS', appId, 'CREATED_CHATBOTS'),
                where('status', '==', 'COMPLETED')
            );
            const userCreatedChatbotsSnapshot = await getDocs(userCreatedChatbotsQuery);
            chatbots -= userCreatedChatbotsSnapshot.size;
        }

        dispatch({
            type: "RETRIEVE_COMPLETED_PROCESSES_SUCCESS",
            caseStudyAnalysis,
            pdfChat,
            pdfChatMessage,
            chatbots,
            plusUser: false
        } as Actions)
    } catch (error: any) {
        console.error(error);
        showSnackbar('An error occurred whilst retrieving your completed tasks within JurisTech.', 'error', false, 3000);
        dispatch({
            type: 'RETRIEVE_COMPLETED_PROCESSES_ERROR'
        } as Actions)
    }
}