import { Tooltip } from "@material-ui/core";
import React, { ReactElement, ReactNode } from "react";

interface ConditionalTooltipProps {
    condition: boolean;
    title: string;
    children: ReactElement<any, any>
}

const ConditionalTooltip: React.FC<ConditionalTooltipProps> = ({ condition, title, children }) => {
    if (condition) {
      return (
        <Tooltip title={title}>
          {children}
        </Tooltip>
      );
    }
    return children;
};

export default ConditionalTooltip;
  