import React, { useState, useEffect } from "react";
import {
    Box,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Button,
    Chip,
    CircularProgress,
    Avatar,
} from "@mui/material";
import { styled } from "@mui/material/styles";
import { tableCellClasses } from "@mui/material/TableCell";
import {
    EditNote as ResumeIcon,
    AccessTime as TimeIcon,
    QuizOutlined as QuizIcon,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { GetAPI } from "../../apiServices/ApiServices";

const PRIMARY = "#F97316";

const StyledTableCell = styled(TableCell)(() => ({
    [`&.${tableCellClasses.head}`]: {
        backgroundColor: "#2E3646",
        color: "#fff",
        fontWeight: 600,
        fontSize: "14px",
        padding: "10px 14px",
        whiteSpace: "nowrap",
    },
    [`&.${tableCellClasses.body}`]: {
        fontSize: 13,
        color: "#1E293B",
        padding: "12px 14px",
        whiteSpace: "nowrap",
    },
}));

const StyledTableRow = styled(TableRow)(() => ({
    "&:nth-of-type(odd)": { backgroundColor: "#FFF7F0" },
    "&:nth-of-type(even)": { backgroundColor: "#fff" },
    "& td": { borderBottom: "1px solid #F1F5F9" },
    "&:hover": { backgroundColor: "#FFF0E6", transition: "background 0.2s" },
}));

const DraftsList = () => {
    const navigate = useNavigate();
    const [drafts, setDrafts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        GetAPI("/tutor/assessments/drafts", (res) => {
            setLoading(false);
            if (res?.success) setDrafts(res.data || []);
            else toast.error(res?.message || "Failed to fetch drafts");
        });
    }, []);

    const handleResume = (draft) => {
        navigate("/resume-assessment", {
            state: { draft }   // ✅ MUST be like this
        });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "—";
        return new Date(dateStr).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" py={8}>
                <CircularProgress sx={{ color: PRIMARY }} />
            </Box>
        );
    }

    if (!drafts.length) {
        return (
            <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                justifyContent="center"
                py={10}
                gap={2}
            >
                <Box
                    sx={{
                        width: 80,
                        height: 80,
                        borderRadius: "50%",
                        bgcolor: "#FFF7ED",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <QuizIcon sx={{ fontSize: 40, color: "#F97316" }} />
                </Box>
                <Typography variant="h6" fontWeight={700} color="#1E293B">
                    No Draft Assessments
                </Typography>
                <Typography variant="body2" color="#94A3B8">
                    Assessments saved as draft will appear here.
                </Typography>
            </Box>
        );
    }

    return (
        <TableContainer
            component={Paper}
            sx={{ borderRadius: "12px", border: "1px solid #E2E8F0", boxShadow: "none" }}
        >
            <Table>
                <TableHead>
                    <TableRow>
                        <StyledTableCell>#</StyledTableCell>
                        <StyledTableCell>Student</StyledTableCell>
                        <StyledTableCell>Batch</StyledTableCell>
                        <StyledTableCell>Assessment Title</StyledTableCell>
                        <StyledTableCell>Questions Rated</StyledTableCell>
                        <StyledTableCell>Last Updated</StyledTableCell>
                        <StyledTableCell>Status</StyledTableCell>
                        <StyledTableCell>Action</StyledTableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {drafts.map((draft, index) => (
                        <StyledTableRow key={`${draft.batch_id}_${draft.assessment_id}_${draft.student_id}`}>
                            <StyledTableCell>{index + 1}</StyledTableCell>
                            <StyledTableCell>
                                <Box display="flex" alignItems="center" gap={1.5}>
                                    <Avatar
                                        sx={{
                                            width: 32,
                                            height: 32,
                                            bgcolor: "#FFF7ED",
                                            color: PRIMARY,
                                            fontSize: 13,
                                            fontWeight: 700,
                                        }}
                                    >
                                        {draft.student_name?.charAt(0)?.toUpperCase() || "S"}
                                    </Avatar>
                                    <Typography variant="body2" fontWeight={600} color="#1E293B">
                                        {draft.student_name || "—"}
                                    </Typography>
                                </Box>
                            </StyledTableCell>
                            <StyledTableCell>{draft.batch_name || "—"}</StyledTableCell>
                            <StyledTableCell>
                                <Typography variant="body2" fontWeight={600} color="#1E293B">
                                    {draft.assessment_title || "—"}
                                </Typography>
                            </StyledTableCell>
                            <StyledTableCell>
                                <Box display="flex" alignItems="center" gap={0.5}>
                                    <QuizIcon sx={{ fontSize: 16, color: "#64748B" }} />
                                    <Typography variant="body2" color="#64748B">
                                        {draft.total_questions || 0} rated
                                    </Typography>
                                </Box>
                            </StyledTableCell>
                            <StyledTableCell>
                                <Box display="flex" alignItems="center" gap={0.5}>
                                    <TimeIcon sx={{ fontSize: 14, color: "#94A3B8" }} />
                                    <Typography variant="body2" color="#64748B" fontSize={12}>
                                        {formatDate(draft.last_updated)}
                                    </Typography>
                                </Box>
                            </StyledTableCell>
                            <StyledTableCell>
                                <Chip
                                    label="Draft"
                                    size="small"
                                    sx={{
                                        bgcolor: "#FFF7ED",
                                        color: "#EA580C",
                                        fontWeight: 700,
                                        fontSize: 11,
                                        border: "1px solid #FDBA74",
                                    }}
                                />
                            </StyledTableCell>
                            <StyledTableCell>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<ResumeIcon sx={{ fontSize: 16 }} />}
                                    onClick={() => handleResume(draft)}
                                    sx={{
                                        backgroundColor: PRIMARY,
                                        fontSize: "12px",
                                        textTransform: "none",
                                        borderRadius: "20px",
                                        px: 2,
                                        fontWeight: 700,
                                        boxShadow: "none",
                                        "&:hover": { backgroundColor: "#EA580C", boxShadow: "none" },
                                    }}
                                >
                                    Resume
                                </Button>
                            </StyledTableCell>
                        </StyledTableRow>
                    ))}
                </TableBody>
            </Table>
        </TableContainer>
    );
};

export default DraftsList;