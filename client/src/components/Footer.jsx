import React from "react";
import { Box, Typography } from "@mui/material";
import { styled } from "@mui/system";

const StyledFooter = styled(Box)(({ theme }) => ({
  backgroundColor: "#f5f5f5",
  padding: theme.spacing(3),
  marginTop: theme.spacing(5),
  textAlign: "center",
  boxShadow: "0 -2px 5px rgba(0,0,0,0.1)",
}));

const Footer = () => {
  return (
    <StyledFooter>
      <Typography variant="body2" color="textSecondary">
        © 2024 OCTVision. All rights reserved.
      </Typography>
    </StyledFooter>
  );
};

export default Footer;
