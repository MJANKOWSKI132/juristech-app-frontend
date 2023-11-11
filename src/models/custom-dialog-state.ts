export default interface ICustomDialogState {
    open: boolean;
    content: string;
    title: string;
    proceedText: string;
    onCancel: () => void;
    onProceed: () => Promise<void>;
}

export const emptyCustomDialogState = {
    open: false,
    content: '',
    title: '',
    proceedText: '',
    onCancel: () => {},
    onProceed: async () => {}
} as ICustomDialogState;