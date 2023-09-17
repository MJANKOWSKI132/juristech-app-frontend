import { Tooltip, TooltipProps } from "@material-ui/core";
import React, { forwardRef } from "react";

interface ConditionalTooltipProps {
    condition: boolean;
}

const ConditionalTooltip = forwardRef<any, ConditionalTooltipProps & TooltipProps>(
  ({ condition, placement, title, children }, ref) => {
    if (condition) {
      return (
        <Tooltip title={title} placement={placement} ref={ref}>
          {children}
        </Tooltip>
      );
    }
    return React.cloneElement(children as React.ReactElement, { ref });
  }
);

export default ConditionalTooltip;