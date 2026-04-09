import React, { useEffect, useState } from "react";
import {
  Box,
  Tabs,
  Tab,
  TextField,
  Button,
  Grid,
  Switch,
  FormControlLabel,
  MenuItem,
  Typography,
  Paper
} from "@mui/material";
import axios from "axios";

const days = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday"
];

const EditTutor = () => {
  const [tab, setTab] = useState(0);

  const [formData, setFormData] = useState({
    tutor_name: "",
    email: "",
    contact_number: "",
    specialization: "",
    mode: "",
    start_date: "",
    end_date: "",
    availability: {}
  });

  const tutorId = 1;

  useEffect(() => {
    fetchTutor();
  }, []);

  const fetchTutor = async () => {
    try {
      const res = await axios.get(
        `/api/admin/tutors/onboard/${tutorId}`
      );

      const data = res.data;

      const availabilityMap = {};

      data.availability?.forEach((item) => {
        availabilityMap[item.day_name] = {
          enabled: item.is_enabled,
          start_time: item.start_time,
          end_time: item.end_time
        };
      });

      setFormData({
        tutor_name: data.tutor_name || "",
        email: data.email || "",
        contact_number: data.contact_number || "",
        specialization: data.specialization || "",
        mode: data.availability?.[0]?.mode || "",
        start_date: data.availability?.[0]?.availability_start_date || "",
        end_date: data.availability?.[0]?.availability_end_date || "",
        availability: availabilityMap
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handleTabChange = (e, newValue) => {
    setTab(newValue);
  };

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  const handleToggle = (day) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          enabled: !prev.availability?.[day]?.enabled
        }
      }
    }));
  };

  const handleTimeChange = (day, field, value) => {
    setFormData((prev) => ({
      ...prev,
      availability: {
        ...prev.availability,
        [day]: {
          ...prev.availability[day],
          [field]: value
        }
      }
    }));
  };

  const handleSave = async () => {
    try {
      const availabilityPayload = Object.keys(formData.availability)
        .filter((day) => formData.availability[day]?.enabled)
        .map((day) => ({
          mode: formData.mode,
          availability_start_date: formData.start_date,
          availability_end_date: formData.end_date,
          day_name: day,
          start_time: formData.availability[day]?.start_time,
          end_time: formData.availability[day]?.end_time,
          is_enabled: true
        }));

      const payload = {
        tutor_name: formData.tutor_name,
        email: formData.email,
        contact_number: formData.contact_number,
        branch_id: 2,
        availability: availabilityPayload
      };

      await axios.put(
        `/api/admin/tutors/onboard/${tutorId}`,
        payload
      );

      alert("Tutor Updated Successfully");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <Box p={3}>
      <Typography variant="h5" mb={2}>
        Edit Tutor
      </Typography>

      <Tabs value={tab} onChange={handleTabChange}>
        <Tab label="Profile" />
        <Tab label="Availability" />
      </Tabs>

      <Paper sx={{ p: 3, mt: 2 }}>

        {/* PROFILE TAB */}

        {tab === 0 && (
          <Grid container spacing={3}>

            <Grid item xs={4}>
              <TextField
                label="Tutor Name"
                fullWidth
                value={formData.tutor_name}
                onChange={(e) =>
                  handleChange("tutor_name", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                label="Contact Number"
                fullWidth
                value={formData.contact_number}
                onChange={(e) =>
                  handleChange("contact_number", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                label="Email"
                fullWidth
                value={formData.email}
                onChange={(e) =>
                  handleChange("email", e.target.value)
                }
              />
            </Grid>

            <Grid item xs={4}>
              <TextField
                select
                label="Specialization"
                fullWidth
                value={formData.specialization}
                onChange={(e) =>
                  handleChange("specialization", e.target.value)
                }
              >
                <MenuItem value="Ballet">Ballet</MenuItem>
                <MenuItem value="HipHop">HipHop</MenuItem>
                <MenuItem value="Contemporary">
                  Contemporary
                </MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={4}>
              <Button
                variant="outlined"
                component="label"
                fullWidth
              >
                Upload Image
                <input type="file" hidden />
              </Button>
            </Grid>

            <Grid item xs={12} textAlign="right">
              <Button
                variant="contained"
                onClick={() => setTab(1)}
                sx={{ backgroundColor: "#f57c00" }}
              >
                Next
              </Button>
            </Grid>

          </Grid>
        )}

        {/* AVAILABILITY TAB */}

        {tab === 1 && (
          <Box>

            <Grid container spacing={3} mb={3}>

              <Grid item xs={4}>
                <TextField
                  select
                  label="Mode"
                  fullWidth
                  value={formData.mode}
                  onChange={(e) =>
                    handleChange("mode", e.target.value)
                  }
                >
                  <MenuItem value="Online">Online</MenuItem>
                  <MenuItem value="Offline">Offline</MenuItem>
                </TextField>
              </Grid>

              <Grid item xs={4}>
                <TextField
                  type="date"
                  label="Start Date"
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  value={formData.start_date}
                  onChange={(e) =>
                    handleChange("start_date", e.target.value)
                  }
                />
              </Grid>

              <Grid item xs={4}>
                <TextField
                  type="date"
                  label="End Date"
                  InputLabelProps={{ shrink: true }}
                  fullWidth
                  value={formData.end_date}
                  onChange={(e) =>
                    handleChange("end_date", e.target.value)
                  }
                />
              </Grid>

            </Grid>

            <Grid container spacing={3}>

              {days.map((day) => {
                const dayData = formData.availability[day] || {};

                return (
                  <Grid item xs={3} key={day}>
                    <Paper sx={{ p: 2 }}>

                      <FormControlLabel
                        control={
                          <Switch
                            checked={dayData.enabled || false}
                            onChange={() => handleToggle(day)}
                          />
                        }
                        label={day}
                      />

                      <TextField
                        type="time"
                        label="Start Time"
                        fullWidth
                        margin="dense"
                        InputLabelProps={{ shrink: true }}
                        value={dayData.start_time || ""}
                        disabled={!dayData.enabled}
                        onChange={(e) =>
                          handleTimeChange(
                            day,
                            "start_time",
                            e.target.value
                          )
                        }
                      />

                      <TextField
                        type="time"
                        label="End Time"
                        fullWidth
                        margin="dense"
                        InputLabelProps={{ shrink: true }}
                        value={dayData.end_time || ""}
                        disabled={!dayData.enabled}
                        onChange={(e) =>
                          handleTimeChange(
                            day,
                            "end_time",
                            e.target.value
                          )
                        }
                      />

                    </Paper>
                  </Grid>
                );
              })}

            </Grid>

            <Box
              display="flex"
              justifyContent="flex-end"
              mt={4}
              gap={2}
            >
              <Button
                variant="outlined"
                onClick={() => setTab(0)}
              >
                Cancel
              </Button>

              <Button
                variant="contained"
                onClick={handleSave}
                sx={{ backgroundColor: "#f57c00" }}
              >
                Save
              </Button>
            </Box>

          </Box>
        )}

      </Paper>
    </Box>
  );
};

export default EditTutor;