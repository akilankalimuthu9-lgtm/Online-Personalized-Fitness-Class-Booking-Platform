
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate
} from "react-router-dom";
import {
  Dumbbell,
  ArrowRight,
  CalendarDays,
  Users,
  LogOut
} from "lucide-react";
import api from "./api";

// MAIN APP
function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("fitbook_user")) || null;
    } catch {
      return null;
    }
  });

  const refresh = () => {
    setUser(JSON.parse(localStorage.getItem("fitbook_user")) || null);
  };

  const logout = () => {
    localStorage.removeItem("fitbook_token");
    localStorage.removeItem("fitbook_user");
    setUser(null);
  };

  return (
    <BrowserRouter>
      <div className="app">
        <header className="navbar">
          <Link to="/" className="brand">
            <Dumbbell />
            <span>FitBook</span>
          </Link>

          <nav>
            <Link to="/">Home</Link>
            <Link to="/classes">Classes</Link>
            <Link to="/trainers">Trainers</Link>

            {user && <Link to="/dashboard">Dashboard</Link>}

            {user?.role === "trainer" && (
              <Link to="/manage">Manage</Link>
            )}

            {!user ? (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register" className="btn btn-primary">
                  Join Now
                </Link>
              </>
            ) : (
              <button className="btn" onClick={logout}>
                <LogOut size={16} /> Logout
              </button>
            )}
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/classes" element={<Classes />} />
            <Route path="/trainers" element={<Trainers />} />

            <Route
              path="/login"
              element={<Auth mode="login" onAuth={refresh} />}
            />

            <Route
              path="/register"
              element={<Auth mode="register" onAuth={refresh} />}
            />

            <Route
              path="/dashboard"
              element={
                user ? <Dashboard user={user} /> : <Navigate to="/login" />
              }
            />

            <Route
              path="/manage"
              element={
                user?.role === "trainer"
                  ? <Manage />
                  : <Navigate to="/login" />
              }
            />

            <Route path="*" element={<Home />} />
          </Routes>
        </main>

        <footer>
          <p>© 2026 FitBook. Your fitness journey starts here.</p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

// HOME PAGE
function Home() {
  return (
    <section className="hero">
      <div className="hero-content">
        <div className="eyebrow">YOUR FITNESS JOURNEY STARTS HERE</div>
        <h1>Find your fitness. Book your class.</h1>
        <p>
          Discover fitness classes, connect with expert trainers
          and book sessions that fit your schedule.
        </p>

        <div className="hero-actions">
          <Link to="/classes" className="btn btn-primary">
            Explore Classes <ArrowRight size={16} />
          </Link>
          <Link to="/register" className="btn">
            Get Started
          </Link>
        </div>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <Dumbbell />
          <h3>Fitness Classes</h3>
          <p>Explore different workout sessions.</p>
        </div>

        <div className="feature-card">
          <Users />
          <h3>Expert Trainers</h3>
          <p>Connect with qualified fitness trainers.</p>
        </div>

        <div className="feature-card">
          <CalendarDays />
          <h3>Easy Booking</h3>
          <p>Manage your fitness bookings online.</p>
        </div>
      </div>
    </section>
  );
}

// FITNESS CLASSES
function Classes() {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [bookingId, setBookingId] = useState(null);
  const nav = useNavigate();

  const loadClasses = () => {
    api.get("/classes")
      .then(res => {
        const data = res.data;
        setClasses(Array.isArray(data) ? data : data.classes || []);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Unable to load classes.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const bookClass = async item => {
    if (!localStorage.getItem("fitbook_token")) {
      nav("/login");
      return;
    }

    setBookingId(item._id);
    setError("");
    setMessage("");

    try {
      await api.post("/bookings", {
        classId: item._id,
        paymentMethod: "pay_later"
      });

      setMessage(`Booking confirmed for ${item.title}!`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to book this class."
      );
    } finally {
      setBookingId(null);
    }
  };

  return (
    <section className="page-section">
      <h1>Fitness Classes</h1>
      <p>Find a workout that matches your fitness goals.</p>

      {loading && <p>Loading classes...</p>}
      {error && <p className="notice error">{error}</p>}
      {message && <p className="notice">{message}</p>}

      {!loading && classes.length === 0 && (
        <p>No fitness classes are available yet.</p>
      )}

      <div className="class-grid">
        {classes.map(item => (
          <div className="class-card" key={item._id}>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <p>Type: {item.type}</p>
            <p>Duration: {item.duration} minutes</p>
            <p>Price: ₹{item.price}</p>
            <p>Date: {item.date?.slice(0, 10)}</p>
            <p>Start time: {item.startTime}</p>
            <p>Level: {item.level}</p>

            <button
              className="btn btn-primary"
              disabled={bookingId !== null}
              onClick={() => bookClass(item)}
            >
              {bookingId === item._id ? "Booking..." : "Book Class"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

// TRAINERS
function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/trainers")
      .then(res => {
        const data = res.data;
        setTrainers(Array.isArray(data) ? data : data.trainers || []);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Unable to load trainers.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="page-section">
      <h1>Our Trainers</h1>
      <p>Meet our fitness professionals.</p>

      {loading && <p>Loading trainers...</p>}
      {error && <p className="notice error">{error}</p>}

      {!loading && trainers.length === 0 && (
        <p>No trainers are available yet.</p>
      )}

      <div className="class-grid">
        {trainers.map(trainer => (
          <div className="class-card" key={trainer._id}>
            {trainer.photo && (
              <img
                src={trainer.photo}
                alt="Trainer"
                style={{ width: "100%", borderRadius: "10px" }}
              />
            )}
            <h3>{trainer.user?.name || trainer.name || "Fitness Trainer"}</h3>
            <p>{trainer.headline}</p>
            <p>{trainer.bio}</p>
            <p>Experience: {trainer.experience || 0} years</p>
            <p>Specialties: {trainer.specialties?.join(", ")}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

// LOGIN AND REGISTER
function Auth({ mode, onAuth }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user"
  });

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError("");

    try {
      const res = await api.post(`/auth/${mode}`, form);

      localStorage.setItem("fitbook_token", res.data.token);
      localStorage.setItem("fitbook_user", JSON.stringify(res.data.user));

      onAuth();
      nav("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to continue. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <h1>{mode === "login" ? "Welcome Back" : "Create Account"}</h1>

        {mode === "register" && (
          <>
            <label>Your Name</label>
            <input
              required
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
            />

            <label>Account Type</label>
            <select
              value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
            >
              <option value="user">Member</option>
              <option value="trainer">Trainer</option>
            </select>
          </>
        )}

        <label>Email Address</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          placeholder="Email address"
        />

        <label>Password</label>
        <input
          type="password"
          minLength="8"
          required
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          placeholder="At least 8 characters"
        />

        {error && <p className="notice error">{error}</p>}

        <button className="btn btn-primary full" disabled={busy}>
          {busy ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
        </button>

        <p>
          {mode === "login" ? "New user?" : "Already registered?"}{" "}
          <Link to={mode === "login" ? "/register" : "/login"}>
            {mode === "login" ? "Create account" : "Login"}
          </Link>
        </p>
      </form>
    </div>
  );
}

// MEMBER DASHBOARD
function Dashboard({ user }) {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadBookings = () => {
    api.get("/bookings/mine")
      .then(res => {
        setBookings(res.data.bookings || []);
      })
      .catch(err => {
        setError(err.response?.data?.message || "Unable to load bookings.");
      });
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const cancelBooking = async id => {
    try {
      await api.patch(`/bookings/${id}/cancel`);
      setMessage("Booking cancelled successfully.");
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to cancel booking.");
    }
  };

  return (
    <section className="page-section">
      <h1>Welcome, {user.name}!</h1>
      <p>Your FitBook dashboard.</p>

      <div className="feature-card">
        <h3>Account Details</h3>
        <p>Name: {user.name}</p>
        <p>Email: {user.email}</p>
        <p>Account type: {user.role}</p>
      </div>

      <h2>My Bookings</h2>

      {error && <p className="notice error">{error}</p>}
      {message && <p className="notice">{message}</p>}

      {bookings.length === 0 && <p>You have no bookings yet.</p>}

      <div className="class-grid">
        {bookings.map(booking => (
          <div className="class-card" key={booking._id}>
            <h3>{booking.fitnessClass?.title || "Fitness Class"}</h3>
            <p>Date: {booking.fitnessClass?.date?.slice(0, 10)}</p>
            <p>Amount: ₹{booking.amount}</p>
            <p>Status: {booking.status}</p>
            <p>Payment: {booking.paymentStatus}</p>

            {booking.status === "confirmed" && (
              <button
                className="btn"
                onClick={() => cancelBooking(booking._id)}
              >
                Cancel Booking
              </button>
            )}
          </div>
        ))}
      </div>

      <Link to="/classes" className="btn btn-primary">
        Explore Classes
      </Link>
    </section>
  );
}

// TRAINER MANAGEMENT
function Manage() {
  const [form, setForm] = useState({
    headline: "",
    bio: "",
    qualifications: "",
    specialties: "",
    experience: "",
    photo: "",
    introVideo: "",
    introMessage: ""
  });

  const [classForm, setClassForm] = useState({
    title: "",
    description: "",
    type: "Yoga",
    duration: 60,
    price: 0,
    date: "",
    startTime: "",
    capacity: 10,
    level: "Beginner"
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [classMessage, setClassMessage] = useState("");
  const [classError, setClassError] = useState("");

  useEffect(() => {
    api.get("/trainers/me")
      .then(res => {
        const t = res.data.trainer || {};

        setForm({
          headline: t.headline || "",
          bio: t.bio || "",
          qualifications: (t.qualifications || []).join(", "),
          specialties: (t.specialties || []).join(", "),
          experience: t.experience ?? "",
          photo: t.photo || "",
          introVideo: t.introVideo || "",
          introMessage: t.introMessage || ""
        });
      })
      .catch(err => {
        setError(err.response?.data?.message || "Unable to load profile.");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleClassChange = e => {
    setClassForm({ ...classForm, [e.target.name]: e.target.value });
  };

  const saveProfile = async e => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    try {
      await api.put("/trainers/me", {
        ...form,
        experience: Number(form.experience) || 0,
        qualifications: form.qualifications.split(",").map(x => x.trim()).filter(Boolean),
        specialties: form.specialties.split(",").map(x => x.trim()).filter(Boolean)
      });

      setMessage("Trainer profile saved successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save profile.");
    } finally {
      setSaving(false);
    }
  };

  const createClass = async e => {
    e.preventDefault();
    setCreating(true);
    setClassMessage("");
    setClassError("");

    try {
      await api.post("/classes", {
        ...classForm,
        duration: Number(classForm.duration),
        price: Number(classForm.price),
        capacity: Number(classForm.capacity)
      });

      setClassMessage("Fitness class created successfully!");

      setClassForm({
        title: "",
        description: "",
        type: "Yoga",
        duration: 60,
        price: 0,
        date: "",
        startTime: "",
        capacity: 10,
        level: "Beginner"
      });
    } catch (err) {
      setClassError(
        err.response?.data?.message || "Unable to create class."
      );
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return <section className="page-section"><p>Loading profile...</p></section>;
  }

  return (
    <section className="page-section">
      <h1>Trainer Management</h1>

      <form className="auth-card" onSubmit={saveProfile}>
        <h2>Trainer Profile</h2>

        <label>Professional Headline</label>
        <input name="headline" value={form.headline} onChange={handleChange} required />

        <label>Biography</label>
        <textarea name="bio" value={form.bio} onChange={handleChange} rows="4" />

        <label>Qualifications (comma separated)</label>
        <input name="qualifications" value={form.qualifications} onChange={handleChange} />

        <label>Specialties (comma separated)</label>
        <input name="specialties" value={form.specialties} onChange={handleChange} />

        <label>Years of Experience</label>
        <input name="experience" type="number" min="0" value={form.experience} onChange={handleChange} />

        <label>Profile Photo URL</label>
        <input name="photo" value={form.photo} onChange={handleChange} />

        <label>Introduction Video URL</label>
        <input name="introVideo" value={form.introVideo} onChange={handleChange} />

        <label>Introduction Message</label>
        <textarea name="introMessage" value={form.introMessage} onChange={handleChange} rows="3" />

        {message && <p className="notice">{message}</p>}
        {error && <p className="notice error">{error}</p>}

        <button className="btn btn-primary full" disabled={saving}>
          {saving ? "Saving..." : "Save Trainer Profile"}
        </button>
      </form>

      <h2>Create Fitness Class</h2>

      <form className="auth-card" onSubmit={createClass}>
        <label>Class Title</label>
        <input name="title" value={classForm.title} onChange={handleClassChange} required />

        <label>Description</label>
        <textarea name="description" value={classForm.description} onChange={handleClassChange} required />

        <label>Fitness Type</label>
        <select name="type" value={classForm.type} onChange={handleClassChange}>
          {["Yoga", "Strength", "Cardio", "Zumba", "Pilates", "HIIT", "Other"].map(type => (
            <option key={type} value={type}>{type}</option>
          ))}
        </select>

        <label>Duration (minutes)</label>
        <input name="duration" type="number" min="10" value={classForm.duration} onChange={handleClassChange} required />

        <label>Price (₹)</label>
        <input name="price" type="number" min="0" value={classForm.price} onChange={handleClassChange} required />

        <label>Class Date</label>
        <input name="date" type="date" min={new Date().toISOString().split("T")[0]} value={classForm.date} onChange={handleClassChange} required />

        <label>Start Time</label>
        <input name="startTime" type="time" value={classForm.startTime} onChange={handleClassChange} required />

        <label>Maximum Students</label>
        <input name="capacity" type="number" min="1" value={classForm.capacity} onChange={handleClassChange} required />

        <label>Difficulty Level</label>
        <select name="level" value={classForm.level} onChange={handleClassChange}>
          <option>Beginner</option>
          <option>Intermediate</option>
          <option>Advanced</option>
        </select>

        {classMessage && <p className="notice">{classMessage}</p>}
        {classError && <p className="notice error">{classError}</p>}

        <button className="btn btn-primary full" disabled={creating}>
          {creating ? "Creating Class..." : "Create Fitness Class"}
        </button>
      </form>
    </section>
  );
}

export default App;
