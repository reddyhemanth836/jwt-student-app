import React, { useState } from "react";
import axios from "axios";
import "./App.css";

const API = "https://jwt-student-app-k5dt.onrender.com/api";

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [popup, setPopup] = useState(null);

    // Helper to trigger the top-right popup notification
    const showPopup = (type, text) => {
        setPopup({ type, text });
        setTimeout(() => {
            setPopup(null);
        }, 3500);
    };

    // Login and receive the JWT from Express
    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);
            setMessage("Login successful!");
            showPopup("success", "Login successful!");

            await fetchStudents(receivedToken);
        } catch (error) {
            const errMsg = error.response?.data?.message || "Login failed";
            setMessage(errMsg);
            showPopup("error", errMsg);
        }
    };

    // Call a protected API with the Bearer token
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students"
            );
        }
    };

    // Add a student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            const response = await axios.post(
                `${API}/students`,
                { name, course },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const successMsg =
                response.data?.message || "Registration successful!";

            setName("");
            setCourse("");
            setMessage(successMsg);
            showPopup("success", successMsg);
            await fetchStudents();
        } catch (error) {
            const errMsg =
                error.response?.data?.message ||
                "Duplicate value exists!";
            setMessage(errMsg);
            showPopup("error", errMsg);
        }
    };

    // Delete a student
    const deleteStudent = async (id) => {
        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchStudents();
            setMessage("Student deleted successfully!");
            showPopup("success", "Student deleted successfully!");
        } catch (error) {
            const errMsg = error.response?.data?.message || "Delete failed";
            setMessage(errMsg);
            showPopup("error", errMsg);
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setMessage("Logged out successfully");
        showPopup("success", "Logged out successfully");
    };

    return (
        <div className="container">
            {/* Styled Popup Notification */}
            {popup && (
                <div
                    style={{
                        position: "fixed",
                        top: "20px",
                        right: "20px",
                        padding: "14px 20px",
                        borderRadius: "8px",
                        color: "#fff",
                        fontWeight: "600",
                        backgroundColor:
                            popup.type === "success" ? "#16a34a" : "#dc2626",
                        boxShadow: "0 10px 25px rgba(0, 0, 0, 0.2)",
                        zIndex: 1000,
                        display: "flex",
                        alignItems: "center",
                        gap: "12px"
                    }}
                >
                    <span>{popup.type === "success" ? "✅" : "⚠️"}</span>
                    <span>{popup.text}</span>
                    <button
                        onClick={() => setPopup(null)}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: "#fff",
                            fontWeight: "bold",
                            cursor: "pointer",
                            marginLeft: "8px"
                        }}
                    >
                        ✕
                    </button>
                </div>
            )}

            <h1>Secure Student Management</h1>
            <p className="message">{message}</p>

            {!token ? (
                <form onSubmit={handleLogin} className="login">
                    <h2>User Login</h2>

                    <input
                        type="text"
                        placeholder="Username"
                        value={username}
                        onChange={e => setUsername(e.target.value)}
                        required
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        required
                    />

                    <button type="submit">Login</button>
                </form>
            ) : (
                <div>
                    <h2>Student Dashboard</h2>
                    <p>JWT Authentication Successful!</p>

                    <button onClick={logout}>Logout</button>
                    <button onClick={() => fetchStudents()}>
                        Get Students
                    </button>

                    <form onSubmit={addStudent} className="add-form">
                        <h3>Add New Student</h3>

                        <input
                            placeholder="Student Name"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />

                        <input
                            placeholder="Course"
                            value={course}
                            onChange={e => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit">Add Student</button>
                    </form>

                    <h3>Student List</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students.map(student => (
                                <tr key={student.id}>
                                    <td>{student.id}</td>
                                    <td>{student.name}</td>
                                    <td>{student.course}</td>
                                    <td>
                                        <button
                                            onClick={() =>
                                                deleteStudent(student.id)
                                            }
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default App;
