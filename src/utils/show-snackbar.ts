import { eventBus } from "./event-bus";
import { SnackbarOpenEventType } from "./event-types";
import { Color } from '@material-ui/lab';

const showSnackbar = (
    message: string, 
    severity: Color, 
    showUndo: boolean, 
    autoHideDuration?: number,
    undoFunction?: () => () => Promise<any>
) => eventBus.emit(SnackbarOpenEventType, message, severity, showUndo, autoHideDuration, undoFunction)

export default showSnackbar;