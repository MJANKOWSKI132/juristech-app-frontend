import { Box, TextField, TextareaAutosize, Theme, Tooltip, createStyles, makeStyles } from "@material-ui/core";
import { useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../reducers";
import { SendOutlined } from "@material-ui/icons";
import showSnackbar from "../utils/show-snackbar";

const useStyles = makeStyles((theme: Theme) =>
  createStyles({
    sendIcon: {
        '&:hover': {
            opacity: 0.6,
            transition: '0.3s'
        }
    }
  })
);

const WebSearchChatbot = () => {
  const [webSearchQuery, setWebSearchQuery] = useState("");
  const { darkMode } = useSelector((state: RootState) => state.theme);
  const classes = useStyles();
  const sendMessage = async () => {

  };

  return (
    <Box
      height="calc(100vh - 64px)"
      width="100%"
      display="flex"
      style={{ overflow: "auto" }}
    >
      <Box
        width="100%"
        height="100%"
        display="flex"
        justifyContent="center"
        alignItems="center"
      >
        <Box width="50%">
          <TextField
            onKeyDown={async (e) => {
              if (e.keyCode === 13) {
                e.preventDefault();
                e.stopPropagation();
                await sendMessage();
              }
            }}
            multiline
            minRows={5}
            variant='outlined'
            value={webSearchQuery}
            onChange={(e) => setWebSearchQuery(e.target.value)}
            placeholder="Ask something law related..."
            style={{
                width: '100%',
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1), 0 1px 3px rgba(0, 0, 0, 0.08)',
                fontSize: 15,
                marginBottom: "10px",
                backgroundColor: darkMode ? "#40414F" : "#EBEBEB"
            }}
            InputProps={{
              endAdornment: (
                <Tooltip
                  title='Send query'
                >
                  <SendOutlined
                    style={{
                      cursor: 'pointer',
                    }}
                    onClick={async e => {
                      await sendMessage();
                    }}
                    className={classes.sendIcon}
                  />
                </Tooltip>
              ),
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};

export default WebSearchChatbot;
