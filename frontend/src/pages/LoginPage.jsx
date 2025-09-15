import React, { useState } from "react";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Snackbar,
  Alert,
} from "@mui/material";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const showSnackbar = (msg, sev = "success") => {
    setSnackbarMessage(msg);
    setSnackbarSeverity(sev);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => setSnackbarOpen(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      showSnackbar("Email is required.", "error");
      return;
    }
    if (!password || password.length < 6) {
      showSnackbar("Password must be at least 6 characters.", "error");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        showSnackbar("Login successful!");
        setTimeout(() => (window.location.href = "/dashboard"), 1000);
      } else {
        showSnackbar(data.message || "Login failed", "error");
      }
    } catch {
      showSnackbar("Server communication error", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: "#f0f4f8", minHeight: "100vh", py: 8 }}>
      <Container
        maxWidth={false}
        disableGutters
        sx={{ px: { xs: 2, sm: 4, md: 6 } }}
      >
        <Paper
          elevation={9}
          sx={{
            maxWidth: 450,
            mx: "auto",
            p: 5,
            borderRadius: 4,
            background: "rgba(255, 255, 255, 0.75)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 20px 40px rgba(74,144,226,0.2)",
          }}
        >
          <Typography
            variant="h4"
            fontWeight="700"
            mb={4}
            color="#4a90e2"
            align="center"
            letterSpacing={2}
          >
            Login
          </Typography>
          <form onSubmit={handleSubmit} noValidate>
            <TextField
              label="Email"
              fullWidth
              margin="normal"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              sx={{
                bgcolor: "rgba(255,255,255,0.9)",
                borderRadius: 2,
              }}
            />
            <TextField
              label="Password"
              fullWidth
              margin="normal"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{
                bgcolor: "rgba(255,255,255,0.9)",
                borderRadius: 2,
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              sx={{
                mt: 3,
                borderRadius: 3,
                background: "linear-gradient(45deg, #4a90e2 30%, #357ABD 90%)",
                boxShadow: "0 3px 10px rgba(74,144,226,0.4)",
                fontWeight: "bold",
                letterSpacing: 1.2,
                "&:hover": {
                  background:
                    "linear-gradient(45deg, #357ABD 30%, #4a90e2 90%)",
                },
              }}
              disabled={loading}
            >
              {loading ? "Logging in..." : "Login"}
            </Button>
          </form>
        </Paper>

        <Snackbar
          open={snackbarOpen}
          autoHideDuration={3000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbarSeverity}
            sx={{ width: "100%" }}
          >
            {snackbarMessage}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
}

export default LoginPage;
