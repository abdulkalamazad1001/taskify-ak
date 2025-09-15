import React, { useEffect, useState } from "react";
import {
  Container,
  Typography,
  Button,
  TextField,
  Box,
  Checkbox,
  IconButton,
  Snackbar,
  Alert,
  Paper,
  Grid,
  Divider,
  Card,
} from "@mui/material";

function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [sortByDone, setSortByDone] = useState(null);
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarSeverity, setSnackbarSeverity] = useState("success");

  const token = localStorage.getItem("token");

  const showSnackbar = (message, severity = "success") => {
    setSnackbarMessage(message);
    setSnackbarSeverity(severity);
    setSnackbarOpen(true);
  };

  const handleCloseSnackbar = () => setSnackbarOpen(false);

  const fetchTasks = async () => {
    if (!token) return;
    try {
      const res = await fetch("http://localhost:3000/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setTasks(data);
      else showSnackbar(data.message || "Failed to load tasks", "error");
    } catch {
      showSnackbar("Error fetching tasks", "error");
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showSnackbar("Task title is required.", "error");
      return;
    }
    try {
      const res = await fetch("http://localhost:3000/tasks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          category: category.trim(),
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setTasks((prev) => [...prev, data]);
        setTitle("");
        setDescription("");
        setCategory("");
        showSnackbar("Task added successfully!", "success");
      } else showSnackbar(data.message || "Failed to add task", "error");
    } catch {
      showSnackbar("Error adding task", "error");
    }
  };

  const toggleDone = async (task) => {
    try {
      const res = await fetch(`http://localhost:3000/tasks/${task._id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ isDone: !task.isDone }),
      });
      const updatedTask = await res.json();
      if (res.ok) {
        setTasks(tasks.map((t) => (t._id === task._id ? updatedTask : t)));
        showSnackbar("Task updated.", "success");
      } else
        showSnackbar(updatedTask.message || "Failed to update task", "error");
    } catch {
      showSnackbar("Error updating task", "error");
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const res = await fetch(`http://localhost:3000/tasks/${taskId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setTasks(tasks.filter((t) => t._id !== taskId));
        showSnackbar("Task deleted.", "success");
      } else {
        const data = await res.json();
        showSnackbar(data.message || "Failed to delete task", "error");
      }
    } catch {
      showSnackbar("Error deleting task", "error");
    }
  };

  const filteredTasks = tasks.filter(
    (t) =>
      !filterCategory ||
      (t.category &&
        t.category.toLowerCase().includes(filterCategory.toLowerCase()))
  );

  if (sortByDone !== null) {
    filteredTasks.sort((a, b) =>
      a.isDone === b.isDone
        ? 0
        : sortByDone
        ? b.isDone
          ? 1
          : -1
        : a.isDone
        ? 1
        : -1
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f0f4f8", py: 8 }}>
      <Container maxWidth="md">
        <Paper
          elevation={8}
          sx={{
            p: 5,
            borderRadius: 4,
            background: "rgba(255, 255, 255, 0.75)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
          }}
        >
          <Typography
            variant="h3"
            fontWeight="700"
            mb={5}
            color="#4a90e2"
            align="center"
            sx={{ letterSpacing: "0.05em" }}
          >
            Your Tasks
          </Typography>

          <form onSubmit={handleAddTask} style={{ marginBottom: "3rem" }}>
            <Grid container spacing={3} alignItems="center">
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Title *"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  fullWidth
                  required
                  InputProps={{
                    sx: {
                      bgcolor: "rgba(255,255,255,0.9)",
                      borderRadius: 2,
                      boxShadow: "0 0 8px rgba(74,144,226,0.3)",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  label="Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  fullWidth
                  multiline
                  maxRows={3}
                  InputProps={{
                    sx: {
                      bgcolor: "rgba(255,255,255,0.9)",
                      borderRadius: 2,
                      boxShadow: "0 0 8px rgba(74,144,226,0.3)",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  fullWidth
                  InputProps={{
                    sx: {
                      bgcolor: "rgba(255,255,255,0.9)",
                      borderRadius: 2,
                      boxShadow: "0 0 8px rgba(74,144,226,0.3)",
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={12}>
                <Button
                  variant="contained"
                  color="primary"
                  type="submit"
                  size="large"
                  sx={{
                    borderRadius: 3,
                    px: 5,
                    py: 1.5,
                    fontWeight: 700,
                    letterSpacing: "0.1em",
                    boxShadow:
                      "0 4px 15px rgba(74,144,226,0.4), 0 0 10px rgba(74,144,226,0.5) inset",
                    "&:hover": {
                      boxShadow:
                        "0 6px 20px rgba(74,144,226,0.7), 0 0 15px rgba(74,144,226,0.8) inset",
                      backgroundColor: "#357ABD",
                    },
                    transition: "all 0.4s ease",
                  }}
                  fullWidth={false}
                >
                  Add Task
                </Button>
              </Grid>
            </Grid>
          </form>

          <Box
            sx={{
              mb: 3,
              display: "flex",
              flexWrap: "wrap",
              gap: 2,
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <TextField
              label="Filter by Category"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              size="small"
              sx={{
                minWidth: 200,
                bgcolor: "rgba(255,255,255,0.75)",
                borderRadius: 2,
                boxShadow: "0 0 8px rgba(74,144,226,0.25)",
              }}
              InputProps={{
                sx: {
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  color: "#333",
                },
              }}
            />
            <Box sx={{ display: "flex", gap: 1 }}>
              <Button
                variant={sortByDone === true ? "contained" : "outlined"}
                color="success"
                onClick={() => setSortByDone(true)}
                sx={{
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  px: 3,
                }}
              >
                Done First
              </Button>
              <Button
                variant={sortByDone === false ? "contained" : "outlined"}
                color="warning"
                onClick={() => setSortByDone(false)}
                sx={{
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  px: 3,
                }}
              >
                Undone First
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => {
                  setFilterCategory("");
                  setSortByDone(null);
                }}
                sx={{ fontWeight: 600, letterSpacing: "0.05em", px: 3 }}
              >
                Clear
              </Button>
            </Box>
          </Box>

          <Grid container spacing={3}>
            {filteredTasks.length === 0 ? (
              <Grid item xs={12}>
                <Paper
                  elevation={2}
                  sx={{
                    p: 4,
                    textAlign: "center",
                    fontStyle: "italic",
                    color: "#666",
                    background: "rgba(255, 255, 255, 0.6)",
                    borderRadius: 4,
                  }}
                >
                  No tasks to display.
                </Paper>
              </Grid>
            ) : (
              filteredTasks.map((task) => (
                <Grid item xs={12} sm={6} md={4} key={task._id}>
                  <Paper
                    elevation={3}
                    sx={{
                      p: 3,
                      borderRadius: 4,
                      cursor: "pointer",
                      transition: "transform 0.3s ease",
                      background:
                        "linear-gradient(135deg, #f7f9fc 0%, #e4eefc 100%)",
                      boxShadow:
                        "0 12px 20px rgba(74,144,226,0.15), 0 8px 14px rgba(74,144,226,0.1)",
                      "&:hover": {
                        transform: "translateY(-8px)",
                        boxShadow:
                          "0 20px 30px rgba(74,144,226,0.25), 0 14px 18px rgba(74,144,226,0.15)",
                      },
                      userSelect: "none",
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center" }}>
                      <Checkbox
                        checked={task.isDone}
                        onChange={() => toggleDone(task)}
                        color="primary"
                        sx={{ p: 0 }}
                      />
                      <Box sx={{ flexGrow: 1, ml: 1 }}>
                        <Typography
                          variant="h6"
                          sx={{
                            textDecoration: task.isDone
                              ? "line-through"
                              : "none",
                            fontWeight: 700,
                            color: task.isDone ? "#999" : "#333",
                            letterSpacing: "0.05em",
                          }}
                        >
                          {task.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          sx={{
                            color: "#555",
                            fontStyle: "italic",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                          title={task.description}
                        >
                          {task.description || "No description"}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ mt: 1, display: "block" }}
                        >
                          {task.category || "Uncategorized"}
                        </Typography>
                      </Box>
                      <IconButton
                        aria-label="delete"
                        color="error"
                        onClick={() => deleteTask(task._id)}
                        sx={{
                          ml: 1,
                          transition: "color 0.3s ease",
                          "&:hover": { color: "#d32f2f" },
                        }}
                      >
                        🗑️
                      </IconButton>
                    </Box>
                  </Paper>
                </Grid>
              ))
            )}
          </Grid>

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
        </Paper>
      </Container>
    </Box>
  );
}

export default DashboardPage;
