import { Box, Button, Card, CardActions, CardContent, LinearProgress, Paper, Typography, makeStyles } from '@material-ui/core'
import React, { useEffect, useState } from 'react'
import Price from './Price';
import { addDoc, collection, doc, getDoc, getDocs, onSnapshot } from 'firebase/firestore';
import { firestore } from '../firebase';
import showSnackbar from '../utils/show-snackbar';
import { useAuth } from '../AuthProvider';
import { loadStripe } from '@stripe/stripe-js';
import { IProduct } from '../models/product';
import { IPrice } from '../models/price';
import { ISubscription } from '../models/subscription';

const useStyles = makeStyles({

});

const Pricing: React.FC = () => {
    const classes = useStyles();
    const [products, setProducts] = useState<IProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingText, setLoadingText] = useState('');
    const [subscription, setSubscription] = useState<ISubscription | null>(null);

    const { user } = useAuth();

    const loadCheckout = async (priceId: string) => {
        try {
            setLoading(true);
            setLoadingText('Loading checkout...')
            if (!user)
                return;
            const customerDocRef = doc(firestore, 'CUSTOMERS', user.uid);
            const customerDoc = await getDoc(customerDocRef);
            if (!customerDoc.exists())
                throw new Error(`No customer document with ID: ${user.uid} exists`);
            const checkoutsCollectionRef = collection(customerDocRef, 'checkout_sessions');
            const newCheckoutSession = {
                price: priceId,
                success_url: window.location.origin,
                cancel_url: window.location.origin
            }
            const checkoutSessionSnapshot = await addDoc(checkoutsCollectionRef, newCheckoutSession);
            onSnapshot(checkoutSessionSnapshot, async snapshot => {
                if (!snapshot.exists()) {
                    return;
                }
                const { error, sessionId } = snapshot.data()!;

                if (error) {
                    window.alert(`An error occurred: ${error.message}`);
                    return;
                }
                if (sessionId) {
                    const stripe = await loadStripe("pk_test_51Nmb5xBvRSP6G8r60Og62KET4xXlRGNkUDnXA2I5ddzb4nVkbC6AwGpxpHFbJvd2NUPst7oJ7uxo6ybLlczUFgap00sXFplLWW");
                    if (!stripe) {
                        throw new Error('Failed to load stripe checkout');
                    }
                    await stripe.redirectToCheckout({
                        sessionId
                    })
                }
            })
        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst loading the checkout. Please try again later', 'error', false, 2000);
        }
    };

    const fetchProductsAndCurrentSubscription = async () => {
        if (!user)
            return;
        try {
            setLoading(true);
            setLoadingText('Loading pricing information...')
            const productDocRefs = await getDocs(collection(firestore, 'PRODUCTS'));
            const newProducts = [] as IProduct[];
            for (const productDoc of productDocRefs.docs) {
                const newProductDoc = {
                    id: productDoc.id,
                    ...productDoc.data()
                } as IProduct;

                const priceDocRefs = await getDocs(collection(productDoc.ref, 'prices'));
                if (priceDocRefs.empty)
                    throw new Error('Error, prices is empty');
                const firstPriceDocRef = priceDocRefs.docs[0];
                const priceDoc = {
                    id: firstPriceDocRef.id,
                    ...firstPriceDocRef.data()
                } as IPrice;
                newProductDoc.price = priceDoc;
                newProducts.push(newProductDoc);
            }
            setProducts(newProducts)

            const customerDocRef = doc(firestore, 'CUSTOMERS', user.uid);
            const customerDoc = await getDoc(customerDocRef);
            if (!customerDoc.exists())
                return;
            const subscriptionsCollectionsRef = collection(customerDocRef, 'subscriptions');
            const querySnapshot = await getDocs(subscriptionsCollectionsRef);
            for (const subscriptionDoc of querySnapshot.docs) {
                const {
                    role,
                    current_period_start,
                    current_period_end
                } = subscriptionDoc.data()! as any;
                setSubscription({
                    role,
                    current_period_start: current_period_start.seconds,
                    current_period_end: current_period_end.seconds
                })
                break;
            }

        } catch (error: any) {
            console.error(error);
            showSnackbar('An error occurred whilst loading pricing information. Please try again later', 'error', false, 2000);
        } finally {
            setLoading(false);
            setLoadingText('');
        }
    }

    useEffect(() => {
        fetchProductsAndCurrentSubscription();
    }, []);

    if (loading) {
        return (
            <Box display='flex' width='100%' height='calc(100vh - 64px)' alignItems='center' justifyContent='center' flexDirection='column'>
                <Box display='flex' flexDirection='column' alignItems='center'>
                    <div style={{ display: 'inline-block', textAlign: 'center' }}>
                        <Typography variant="h4">
                            {loadingText}
                        </Typography>
                        <LinearProgress style={{ width: '100%' }} />
                    </div>
                </Box>
            </Box>
        )
    }

    return (
        <Box display='flex' flexDirection='column' justifyContent='center' alignItems='center' width='100%' height='calc(100vh - 64px)'>
            <Box height='80vh'>
                <Box>
                    <Typography style={{ textAlign: 'center' }} variant='h4'>Start using JurisTech for free!</Typography>
                    <Typography style={{ textAlign: 'center', marginTop: '10px', fontSize: '13px' }}>Switch to JurisTech plus for unlimited use of all features</Typography>
                </Box>
                <Box display='flex' justifyContent='space-between' width='100%' marginTop='20px'>
                    <Box width='50%'>
                        <Price
                            isFree
                            planTitle='Free'
                            planDescription='Use JurisTech for free'
                            planPrice='0'
                            planDetailsList={[
                                '10 case study analysis per month',
                                '50 chat messages per month'
                            ]}
                            subscription={null}
                        />
                    </Box>
                    {
                        products.map((product, index) => {
                            let i = 1;
                            let planDetailsList = [] as string[];
                            while (true) {
                                const key = `dotPoint${i}`;
                                if (!(key in product.metadata))
                                    break;
                                planDetailsList.push(product.metadata[key]);
                                ++i;
                            }
                            const isSubscribed = !!subscription && product.name.toLowerCase().includes(subscription.role);
                            return (
                                <Box width='50%' onClick={_ => {
                                    if (!isSubscribed)
                                        loadCheckout(product.price.id);
                                }}>
                                    <Price
                                        key={product.id}
                                        isFree={false}
                                        subscription={isSubscribed ? subscription : null}
                                        planTitle={product.name}
                                        planDescription={product.description}
                                        planPrice={`${product.price.unit_amount / 100}`}
                                        planDetailsList={planDetailsList}
                                    />
                                </Box>
                            )
                        })
                    }

                </Box>
            </Box>
        </Box>
    )
}

export default Pricing