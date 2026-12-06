
import React, { useState, useEffect } from "react";
import { io } from "socket.io-client";

import {
  BookOpen,
  LayoutDashboard,
  Upload,
  Users,
  MessageCircle,
  Trophy,
  Coins,
  Search,
  Bell,
  FileText,
  Download,
  UserRound,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Coffee,
  Flame,
  CheckCircle2
} from "lucide-react";

import "./App.css";
import "./Pomodoro.css";

// ----------------------------------
// SAFE LOCAL STORAGE HELPERS
// ----------------------------------

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);

    return saved !== null ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Storage reading error:", error);
    return fallback;
  }
}

// ----------------------------------
// MAIN APPLICATION
// ----------------------------------

const authInputStyle = {
  width: "100%",
  padding: "13px",
  margin: "10px 0",
  border: "1px solid #ddd",
  borderRadius: "8px",
  boxSizing: "border-box",
  fontSize: "15px"
};

const authButtonStyle = {
  width: "100%",
  padding: "13px",
  marginTop: "15px",
  border: "none",
  borderRadius: "8px",
  background: "#5b4bdb",
  color: "white",
  fontSize: "16px",
  fontWeight: "bold",
  cursor: "pointer"
};

function App() {
  // AUTHENTICATION: accounts are stored in MongoDB through the backend API
  const [currentUser, setCurrentUser] = useState(() =>
    readStorage("studyUser", null)
  );
  const [authMode, setAuthMode] = useState("login");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

const API_URL = "https://study-with-me-backend.onrender.com";
  const loadNotes = async () => {
    const token = localStorage.getItem("studyToken");
    if (!token) return;

    setNotesLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/notes`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not load notes");
      }

      setResources(
        (data.notes || []).map(note => ({
          ...note,
          id: note._id,
          author: note.author?.name || "Student",
          uploadedByCurrentUser:
            String(note.author?._id || note.author) === String(currentUser?.id || currentUser?._id || currentUser?.userId),
          credits: 0,
          type: note.fileName?.split(".").pop()?.toUpperCase() || "FILE"
        }))
      );
    } catch (error) {
      console.error("Loading notes failed:", error);
      notify(error.message);
    } finally {
      setNotesLoading(false);
    }
  };

  const loadGroups = async () => {
    const token = localStorage.getItem("studyToken");
    if (!token) return;

    setGroupsLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/groups`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not load study groups");
      setGroups((data.groups || []).map(group => ({
        ...group,
        id: group._id,
        members: group.members || []
      })));
    } catch (error) {
      console.error("Loading groups failed:", error);
      notify(error.message);
    } finally {
      setGroupsLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      loadNotes();
      loadGroups();
    }
  }, [currentUser]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    try {
      const endpoint = authMode === "register"
        ? "/api/auth/register"
        : "/api/auth/login";

      const payload = authMode === "register"
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Authentication failed");
      }

      localStorage.setItem("studyToken", data.token);
      localStorage.setItem("studyUser", JSON.stringify(data.user));
      setCurrentUser(data.user);
      setProfileName(data.user.name);
      setAuthPassword("");
      setAuthError("");
    } catch (error) {
      setAuthError(error.message || "Cannot connect to the server.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("studyToken");
    localStorage.removeItem("studyUser");
    setCurrentUser(null);
    setAuthMode("login");
    setAuthName("");
    setAuthEmail("");
    setAuthPassword("");
  };

  const [page, setPage] = useState("Dashboard");

  // Persistent credits
  const [credits, setCredits] = useState(() => {
    const saved = readStorage("studyCredits", 20);
    return Number.isFinite(saved) && saved >= 0 ? saved : 20;
  });

  // Persistent resources
  const [resources, setResources] = useState([]);
  const [notesLoading, setNotesLoading] = useState(false);

  // Study groups are loaded and saved through MongoDB
  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [groupSubject, setGroupSubject] = useState("");
  const [groupDescription, setGroupDescription] = useState("");
  const [groupSubmitting, setGroupSubmitting] = useState(false);
  // Student profile information
  const [profileName, setProfileName] = useState(() =>
    readStorage("profileName", currentUser?.name || "Student")
  );

  const [profileBio, setProfileBio] = useState(() =>
    readStorage("profileBio", "Study With Me Community Member")
  );

  const [profilePhoto, setProfilePhoto] = useState(() =>
    readStorage("profilePhoto", "")
  );

  const [editingProfile, setEditingProfile] = useState(false);
  const [editName, setEditName] = useState(profileName);
  const [editBio, setEditBio] = useState(profileBio);

  // Search
  const [search, setSearch] = useState("");

  // Notification
  const [notice, setNotice] = useState("");

  // Upload form
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [file, setFile] = useState(null);

  // ----------------------------------
  // SAVE DATA AUTOMATICALLY
  // ----------------------------------

  useEffect(() => {
    try {
		localStorage.setItem("profileName", JSON.stringify(profileName));
		localStorage.setItem("profileBio", JSON.stringify(profileBio));
		localStorage.setItem("profilePhoto", JSON.stringify(profilePhoto));
      localStorage.setItem("studyCredits", JSON.stringify(credits));

    } catch (error) {
      console.error("Storage saving error:", error);
      setNotice(
        "Browser storage is full. Please remove some uploaded files."
      );
    }
	}, [
	  credits,
	  profileName,
	  profileBio,
	  profilePhoto
	]);

  // ----------------------------------
  // NOTIFICATION
  // ----------------------------------

  const notify = (message) => {
    setNotice(message);

    setTimeout(() => {
      setNotice("");
    }, 3000);
  };

  // ----------------------------------
  // EDIT PROFILE
  // ----------------------------------

  const saveProfile = (e) => {
    e.preventDefault();

    if (!editName.trim()) {
      notify("Please enter your name.");
      return;
    }

    setProfileName(editName.trim());
    setProfileBio(editBio.trim());
    setEditingProfile(false);
    notify("Profile updated successfully!");
  };

  // ----------------------------------
  // UPLOAD PROFILE PICTURE
  // ----------------------------------

  const handleProfilePhoto = (e) => {
    const selectedFile = e.target.files && e.target.files[0];

    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      notify("Please select an image file.");
      e.target.value = "";
      return;
    }

    const MAX_PROFILE_SIZE = 150 * 1024;

    if (selectedFile.size > MAX_PROFILE_SIZE) {
      notify("Please select an image smaller than 150 KB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setProfilePhoto(reader.result);
      notify("Profile picture updated. Save your profile details if you are editing them.");
    };

    reader.onerror = () => {
      notify("Unable to read this image.");
    };

    reader.readAsDataURL(selectedFile);
  };

  // ----------------------------------
  // DOWNLOAD RESOURCE
  // ----------------------------------

  const downloadResource = async (resource) => {
    const token = localStorage.getItem("studyToken");
    if (!token) {
      notify("Please log in again to download notes.");
      return;
    }

    try {
      const response = await fetch(
        `${API_URL}/api/notes/${resource.id}/download`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.message || "Could not download note");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = resource.fileName || resource.title;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      notify("Download successful!");
    } catch (error) {
      console.error("Download error:", error);
      notify(error.message || "Unable to download this file.");
    }
  };

  // ----------------------------------
  // UPLOAD RESOURCE
  // ----------------------------------

  const uploadResource = async (e) => {
    e.preventDefault();

    if (!title.trim() || !subject.trim() || !file) {
      notify("Please enter a title, subject and select a file.");
      return;
    }

    const allowedTypes = ["pdf", "doc", "docx", "ppt", "pptx"];
    const extension = file.name.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(extension)) {
      notify("Only PDF, DOC, DOCX, PPT and PPTX files are allowed.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      notify("File is too large. Maximum file size is 5 MB.");
      return;
    }

    const formData = new FormData();
    formData.append("title", title.trim());
    formData.append("subject", subject.trim());
    formData.append("file", file);

    try {
      const response = await fetch(`${API_URL}/api/notes/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("studyToken")}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setTitle("");
      setSubject("");
      setFile(null);
      e.target.reset();

      await loadNotes();
      notify("Notes uploaded successfully!");
      setPage("Explore Notes");
    } catch (error) {
      console.error("Upload error:", error);
      notify(error.message || "Upload failed. Please try again.");
    }
  };

  // ----------------------------------
  // CREATE, JOIN AND LEAVE STUDY GROUPS
  // ----------------------------------

  const createGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim() || !groupSubject.trim()) {
      notify("Enter a group name and subject.");
      return;
    }

    setGroupSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/groups`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("studyToken")}`
        },
        body: JSON.stringify({
          name: groupName.trim(),
          subject: groupSubject.trim(),
          description: groupDescription.trim()
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not create group");

      setGroupName("");
      setGroupSubject("");
      setGroupDescription("");
      await loadGroups();
      notify("Study group created successfully!");
    } catch (error) {
      console.error("Create group failed:", error);
      notify(error.message);
    } finally {
      setGroupSubmitting(false);
    }
  };

  const updateGroupMembership = async (group, action) => {
    try {
      const response = await fetch(`${API_URL}/api/groups/${group.id}/${action}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("studyToken")}`
        }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || `Could not ${action} group`);
      await loadGroups();
      notify(action === "join" ? `Joined ${group.name}!` : `Left ${group.name}.`);
    } catch (error) {
      console.error(`Group ${action} failed:`, error);
      notify(error.message);
    }
  };

  const isGroupMember = (group) =>
    (group.members || []).some(member =>
      String(member?._id || member) === String(currentUser?.id || currentUser?._id || currentUser?.userId)
    );

  // ----------------------------------
  // NAVIGATION
  // ----------------------------------

  const navItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Explore Notes", icon: BookOpen },
    { name: "Upload Notes", icon: Upload },
    { name: "Study Groups", icon: Users },
    { name: "Study Room", icon: Timer },
    { name: "Chat Room", icon: MessageCircle },
    { name: "Leaderboard", icon: Trophy },
	{ name: "My Profile", icon: UserRound }
  ];

  // ----------------------------------
  // SEARCH FILTER
  // ----------------------------------

  const filtered = resources.filter(resource =>

    (
      resource.title +
      resource.subject +
      resource.author
    )
      .toLowerCase()
      .includes(search.toLowerCase())

  );

  // ----------------------------------
  // PROFILE STATISTICS
  // ----------------------------------

  const myResources = resources.filter((resource) => resource.uploadedByCurrentUser);
  const notesShared = myResources.length;
  const contributionRank =
    notesShared >= 5 ? "Gold" : notesShared >= 2 ? "Silver" : "Bronze";

  // ----------------------------------
  // USER INTERFACE
  // ----------------------------------

  // Show login/register until a user has authenticated
  if (!currentUser) {
    return (
      <div style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f5f3ff",
        padding: "20px"
      }}>
        <form onSubmit={handleAuth} style={{
          width: "100%",
          maxWidth: "420px",
          background: "white",
          padding: "35px",
          borderRadius: "18px",
          boxShadow: "0 10px 35px rgba(0,0,0,0.08)"
        }}>
          <h1 style={{ color: "#5b4bdb", textAlign: "center" }}>
            📚 StudyWithMe
          </h1>

          <h2 style={{ textAlign: "center" }}>
            {authMode === "login" ? "Welcome Back!" : "Create Your Account"}
          </h2>

          <p style={{ textAlign: "center", color: "#777" }}>
            {authMode === "login"
              ? "Login to continue learning."
              : "Join the Study With Me community."}
          </p>

          {authMode === "register" && (
            <input
              style={authInputStyle}
              type="text"
              placeholder="Your name"
              value={authName}
              onChange={(e) => setAuthName(e.target.value)}
              required
            />
          )}

          <input
            style={authInputStyle}
            type="email"
            placeholder="Email address"
            value={authEmail}
            onChange={(e) => setAuthEmail(e.target.value)}
            required
          />

          <input
            style={authInputStyle}
            type="password"
            placeholder="Password (minimum 6 characters)"
            value={authPassword}
            onChange={(e) => setAuthPassword(e.target.value)}
            minLength={6}
            required
          />

          {authError && (
            <p style={{ color: "red", textAlign: "center" }}>
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={authLoading}
            style={{ ...authButtonStyle, opacity: authLoading ? 0.7 : 1 }}
          >
            {authLoading
              ? "Please wait..."
              : authMode === "login" ? "Login" : "Register"}
          </button>

          <p style={{ textAlign: "center", marginTop: "20px" }}>
            {authMode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}
            {" "}
            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === "login" ? "register" : "login");
                setAuthError("");
              }}
              style={{
                border: "none",
                background: "none",
                color: "#5b4bdb",
                cursor: "pointer",
                fontWeight: "bold"
              }}
            >
              {authMode === "login" ? "Register" : "Login"}
            </button>
          </p>
        </form>
      </div>
    );
  }

  return (

    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <h2 className="logo">
          <BookOpen />
          Study<span>WithMe</span>
        </h2>

        <p className="menu-label">MENU</p>

        {navItems.map(item => {

          const Icon = item.icon;

          return (

            <button
              key={item.name}
              className={`nav-item ${
                page === item.name ? "active" : ""
              }`}
              onClick={() => setPage(item.name)}
            >

              <Icon size={19} />

              {item.name}

            </button>

          );

        })}

        {/* CREDIT BALANCE */}

        <div className="credit-box">

          <Coins size={25} color="#eab308" />

          <div>

            <small>Your Balance</small>

            <h3>{credits} Credits</h3>

          </div>

        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main">

        {/* HEADER */}

        <header className="topbar">

          <div>

            <h3>{page}</h3>

            <p>Learn together. Grow together.</p>

          </div>

          <div className="top-right">

            <Bell />

            <div className="avatar">
              {profilePhoto ? (
                <img src={profilePhoto} alt="Profile" />
              ) : (
                profileName.charAt(0).toUpperCase()
              )}
            </div>

            <span>{currentUser.name}</span>

            <button
              onClick={handleLogout}
              style={{
                marginLeft: "12px",
                padding: "8px 12px",
                border: "none",
                borderRadius: "7px",
                background: "#eee",
                cursor: "pointer"
              }}
            >
              Logout
            </button>

          </div>

        </header>

        {/* NOTIFICATION */}

        {notice && (

          <div className="toast">

            {notice}

          </div>

        )}

        {/* ---------------------------------- */}
        {/* DASHBOARD */}
        {/* ---------------------------------- */}

        {page === "Dashboard" && (

          <>

            <section className="welcome">

              <div>

                <span className="welcome-tag">
                  YOUR LEARNING SPACE
                </span>

                <h1>Welcome back, {profileName}! 👋</h1>

                <p>
                  Share knowledge, discover resources and study together.
                </p>

                <button
                  onClick={() => setPage("Explore Notes")}
                >
                  Explore Resources →
                </button>

              </div>

              <BookOpen
                size={100}
                className="welcome-art"
              />

            </section>

            {/* STATISTICS */}

            <section className="stats">

              <div className="stat-card">

                <BookOpen />

                <p>Available Notes</p>

                <h2>{resources.length}</h2>

              </div>

              <div className="stat-card">

                <Coins />

                <p>My Credits</p>

                <h2>{credits}</h2>

              </div>

              <div className="stat-card">

                <Users />

                <p>Study Groups</p>

                <h2>{groups.length}</h2>

              </div>

              <div className="stat-card">

                <Trophy />

                <p>My Contributions</p>

                <h2>
                  {
                    resources.filter(
                      r => r.uploadedByCurrentUser
                    ).length
                  }
                </h2>

              </div>

            </section>

            {/* RECENT RESOURCES */}

            <section className="section">

              <div className="section-heading">

                <div>

                  <h2>Recent Study Resources</h2>

                  <p>
                    Discover useful materials shared by students.
                  </p>

                </div>

                <button
                  className="outline-btn"
                  onClick={() => setPage("Explore Notes")}
                >
                  View All
                </button>

              </div>

              <div className="resource-grid">

                {resources.slice(0, 3).map(resource => (

                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onDownload={downloadResource}
                  />

                ))}

              </div>

            </section>

            {/* UPLOAD BANNER */}

            <section className="upload-banner">

              <div>

                <h2>Have useful notes?</h2>

                <p>
                  Share your knowledge and earn 2 credits!
                </p>

              </div>

              <button
                onClick={() => setPage("Upload Notes")}
              >

                <Upload size={18} />

                Upload Notes

              </button>

            </section>

          </>

        )}

        {/* ---------------------------------- */}
        {/* EXPLORE NOTES */}
        {/* ---------------------------------- */}

        {page === "Explore Notes" && (

          <section className="section">

            <h2>Explore Study Resources 📚</h2>

            <p>
              Find notes and assignments shared by students.
            </p>

            <div className="search-box">

              <Search />

              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search notes, subjects or authors..."
              />

            </div>

            {notesLoading && <p>Loading notes...</p>}

            <div className="resource-grid">

              {filtered.map(resource => (

                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onDownload={downloadResource}
                />

              ))}

              {filtered.length === 0 && (

                <p>No resources found.</p>

              )}

            </div>

          </section>

        )}

        {/* ---------------------------------- */}
        {/* UPLOAD NOTES */}
        {/* ---------------------------------- */}

        {page === "Upload Notes" && (

          <section className="section">

            <h2>Share Your Knowledge 🚀</h2>

            <p>
              Upload your study materials and earn 2 credits.
            </p>

            <form
              className="upload-form"
              onSubmit={uploadResource}
            >

              <label>Resource Title</label>

              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. DBMS Unit 1 Notes"
                required
              />

              <label>Subject</label>

              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Database Management"
                required
              />

              <label>Select Study Material</label>

              <input
                type="file"
                accept=".pdf,.doc,.docx,.ppt,.pptx"
                onChange={e => setFile(e.target.files[0] || null)}
                required
              />

              {file && (

                <p className="selected-file">
                  <FileText size={16} />
                  Selected: {file.name}
                  {" "}({(file.size / 1024).toFixed(1)} KB)
                </p>

              )}

              <div className="reward-info">

                <Coins color="#d69e19" />

                <span>
                  You'll earn 2 credits for sharing!
                </span>

              </div>

              <button
                className="submit-btn"
                type="submit"
              >

                <Upload size={18} />

                Share Resource

              </button>

              <p className="upload-hint">
                Supported formats: PDF, DOC, DOCX, PPT, PPTX.
                Maximum file size: 300 KB.
              </p>

            </form>

          </section>

        )}

        {/* ---------------------------------- */}
        {/* STUDY GROUPS */}
        {/* ---------------------------------- */}

        {page === "Study Groups" && (

          <section className="section">

            <h2>Find Your Study Community 👥</h2>
            <p>Create a group or join students who share your interests.</p>

            <form className="upload-form" onSubmit={createGroup}>
              <h3>Create a Study Group</h3>
              <label>Group Name</label>
              <input
                value={groupName}
                onChange={e => setGroupName(e.target.value)}
                placeholder="e.g. DBMS Study Circle"
                required
              />
              <label>Subject</label>
              <input
                value={groupSubject}
                onChange={e => setGroupSubject(e.target.value)}
                placeholder="e.g. Database Management"
                required
              />
              <label>Description (optional)</label>
              <textarea
                value={groupDescription}
                onChange={e => setGroupDescription(e.target.value)}
                placeholder="What will your group study?"
                rows="3"
              />
              <button className="submit-btn" type="submit" disabled={groupSubmitting}>
                {groupSubmitting ? "Creating..." : "Create Group"}
              </button>
            </form>

            <h3>Available Study Groups</h3>
            {groupsLoading && <p>Loading study groups...</p>}
            <div className="resource-grid">
              {groups.map(group => {
                const isMember = isGroupMember(group);
                return (
                  <div className="resource-card" key={group.id}>
                    <div className="group-icon"><Users size={28} /></div>
                    <h3>{group.name}</h3>
                    <p>{group.subject}</p>
                    {group.description && <p>{group.description}</p>}
                    <p>{group.members.length} members</p>
                    <small>Created by {group.createdBy?.name || "Student"}</small>
                    <button
                      className="download-btn"
                      onClick={() => updateGroupMembership(group, isMember ? "leave" : "join")}
                    >
                      {isMember ? "Leave Group" : "Join Group"}
                    </button>
                  </div>
                );
              })}
              {!groupsLoading && groups.length === 0 && (
                <p>No study groups yet. Create the first one!</p>
              )}
            </div>
          </section>
        )}

        {/* ---------------------------------- */}
        {/* POMODORO STUDY ROOM */}
        {/* ---------------------------------- */}

        {page === "Study Room" && (
          <PomodoroStudyRoom profileName={profileName} />
        )}

        {/* ---------------------------------- */}
        {/* CHAT ROOM */}
        {/* ---------------------------------- */}

        {page === "Chat Room" && (
          <ChatRoom
            groups={groups}
            currentUser={currentUser}
            apiUrl={API_URL}
            notify={notify}
          />
        )}

        {/* ---------------------------------- */}
        {/* LEADERBOARD */}
        {/* ---------------------------------- */}

        {page === "Leaderboard" && (

          <section className="section">

            <h2>Top Contributors 🏆</h2>

            <p>
              Students sharing knowledge with the community.
            </p>

            <div className="leader-list">

              {[
                { name: "Rahul Sharma", score: 450 },
                { name: "Priya Patel", score: 380 },
                { name: "Aman Verma", score: 320 },
                { name: "Sneha Shah", score: 280 },
                { name: profileName, score: credits }
              ]

                .sort((a, b) => b.score - a.score)

                .map((user, index) => (

                  <div
                    className="leader-row"
                    key={user.name}
                  >

                    <strong>#{index + 1}</strong>

                    <div className="avatar">
                      {user.name[0]}
                    </div>

                    <span>{user.name}</span>

                    <b>{user.score} credits</b>

                  </div>

                ))}

            </div>

          </section>

        )}

        {/* FOOTER */}

		{/* MY PROFILE */}

        {page === "My Profile" && (

          <section className="section">

            <div className="profile-heading">
              <div>
                <h2>My Student Profile 🎓</h2>
                <p>Manage your identity and celebrate your learning journey.</p>
              </div>

              <button
                className="edit-profile-btn"
                onClick={() => {
                  if (editingProfile) {
                    setEditingProfile(false);
                  } else {
                    setEditName(profileName);
                    setEditBio(profileBio);
                    setEditingProfile(true);
                  }
                }}
              >
                {editingProfile ? "Cancel" : "✏️ Edit Profile"}
              </button>
            </div>

            {editingProfile && (
              <form className="edit-profile-form" onSubmit={saveProfile}>
                <h3>Edit Your Details</h3>

                <label htmlFor="profile-name">Student Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />

                <label htmlFor="profile-bio">About Me</label>
                <textarea
                  id="profile-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Write something about yourself..."
                  rows="3"
                />

                <label htmlFor="profile-picture">Profile Picture</label>
                <input
                  id="profile-picture"
                  type="file"
                  accept="image/*"
                  onChange={handleProfilePhoto}
                />

                <p className="upload-hint">
                  Choose an image smaller than 150 KB.
                </p>

                <button className="submit-btn" type="submit">
                  Save Profile
                </button>
              </form>
            )}

            <div className="profile-card">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt="Student profile"
                  className="profile-avatar profile-photo"
                />
              ) : (
                <div className="profile-avatar">
                  {profileName.charAt(0).toUpperCase()}
                </div>
              )}

              <h2>{profileName}</h2>
              <p>{profileBio || "Study With Me Community Member"}</p>
              <span className="profile-badge">✨ Active Learner</span>
            </div>

            <div className="stats">
              <div className="stat-card">
                <BookOpen />
                <p>Notes Shared</p>
                <h2>{notesShared}</h2>
              </div>

              <div className="stat-card">
                <Coins />
                <p>Current Credits</p>
                <h2>{credits}</h2>
              </div>

              <div className="stat-card">
                <Users />
                <p>Groups Joined</p>
                <h2>{groups.filter(isGroupMember).length}</h2>
              </div>

              <div className="stat-card">
                <Trophy />
                <p>Contribution Rank</p>
                <h2>{contributionRank}</h2>
              </div>
            </div>

            <div className="achievement-section">
              <h2>🏆 My Achievements</h2>
              <p>Keep contributing to unlock new achievements.</p>

              <div className="achievement-grid">
                <div className={`achievement-card ${notesShared >= 1 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">🌱</div>
                  <h3>First Contributor</h3>
                  <p>Upload your first study resource.</p>
                  <span>{notesShared >= 1 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>

                <div className={`achievement-card ${notesShared >= 3 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">⭐</div>
                  <h3>Active Contributor</h3>
                  <p>Upload 3 study resources.</p>
                  <span>{notesShared >= 3 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>

                <div className={`achievement-card ${notesShared >= 5 ? "unlocked" : "locked"}`}>
                  <div className="achievement-icon">👑</div>
                  <h3>Knowledge Champion</h3>
                  <p>Upload 5 study resources.</p>
                  <span>{notesShared >= 5 ? "✓ Unlocked" : "🔒 Locked"}</span>
                </div>
              </div>

              <div className="progress-card">
                <div className="progress-heading">
                  <strong>Contribution Progress</strong>
                  <span>{notesShared} / 5</span>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${Math.min((notesShared / 5) * 100, 100)}%` }}
                  />
                </div>

                <p>
                  {notesShared >= 5
                    ? "Congratulations! You are a Knowledge Champion."
                    : `Upload ${5 - notesShared} more resource(s) to reach Knowledge Champion.`}
                </p>
              </div>
            </div>

            <div className="resource-card profile-resources">
              <h3>📚 My Uploaded Resources</h3>

              {myResources.length === 0 ? (
                <p>You haven't shared any notes yet.</p>
              ) : (
                myResources.map((resource) => (
                  <div className="profile-resource" key={resource.id}>
                    <FileText />
                    <div>
                      <strong>{resource.title}</strong>
                      <p>{resource.subject}</p>
                    </div>
                    <span>Uploaded</span>
                  </div>
                ))
              )}
            </div>

          </section>

        )}

        <footer>
          © 2026 Study With Me • Learn Together, Grow Together
        </footer>

      </main>

    </div>

  );

}

// ----------------------------------
// POMODORO STUDY ROOM
// ----------------------------------

function PomodoroStudyRoom({ profileName }) {
  const MODES = {
    focus: { label: "Focus Time", seconds: 25 * 60, icon: Flame },
    short: { label: "Short Break", seconds: 5 * 60, icon: Coffee },
    long: { label: "Long Break", seconds: 15 * 60, icon: Coffee }
  };

  const [mode, setMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.seconds);
  const [isRunning, setIsRunning] = useState(false);
  const [completedSessions, setCompletedSessions] = useState(() =>
    readStorage("pomodoroCompletedSessions", 0)
  );
  const [totalFocusMinutes, setTotalFocusMinutes] = useState(() =>
    readStorage("pomodoroTotalFocusMinutes", 0)
  );
  const [status, setStatus] = useState("Ready when you are. Start a focus session!");

  useEffect(() => {
    localStorage.setItem(
      "pomodoroCompletedSessions",
      JSON.stringify(completedSessions)
    );
    localStorage.setItem(
      "pomodoroTotalFocusMinutes",
      JSON.stringify(totalFocusMinutes)
    );
  }, [completedSessions, totalFocusMinutes]);

  useEffect(() => {
    if (!isRunning) return undefined;

    const intervalId = window.setInterval(() => {
      setSecondsLeft((currentSeconds) => {
        if (currentSeconds <= 1) {
          window.clearInterval(intervalId);
          setIsRunning(false);

          if (mode === "focus") {
            setCompletedSessions((previous) => previous + 1);
            setTotalFocusMinutes((previous) => previous + 25);
            setStatus("Focus session complete! Great work. Take a break.");
          } else {
            setStatus("Break complete! You're ready for another focus session.");
          }

          return 0;
        }

        return currentSeconds - 1;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isRunning, mode]);

  const changeMode = (newMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(MODES[newMode].seconds);
    setStatus(
      newMode === "focus"
        ? "Ready when you are. Start a focus session!"
        : "Take a breath and enjoy your break."
    );
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(MODES[mode].seconds);
    setStatus("Timer reset. Ready when you are!");
  };

  const toggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(MODES[mode].seconds);
      setStatus("New session started. Stay focused!");
      setIsRunning(true);
      return;
    }

    setIsRunning((previous) => !previous);
    setStatus(isRunning ? "Timer paused." : "You're doing great. Keep going!");
  };

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  const totalSeconds = MODES[mode].seconds;
  const progress = ((totalSeconds - secondsLeft) / totalSeconds) * 100;
  const ModeIcon = MODES[mode].icon;
  const milestoneProgress = Math.min((completedSessions / 4) * 100, 100);

  const activeStudents = [
    { name: profileName || "You", subject: "Your study session", time: "Studying now", you: true },
    { name: "Rahul Sharma", subject: "Database Management", time: "18 min focused" },
    { name: "Priya Patel", subject: "Operating Systems", time: "12 min focused" },
    { name: "Aman Verma", subject: "Java Programming", time: "9 min focused" }
  ];

  return (
    <section className="section pomodoro-page">
      <div className="pomodoro-heading">
        <div>
          <span className="pomodoro-eyebrow">FOCUS TOGETHER</span>
          <h2>Pomodoro Study Room 🍅</h2>
          <p>Work in focused intervals, take breaks and make progress together.</p>
        </div>
        <div className="live-pill">
          <span className="live-dot" />
          Study community
        </div>
      </div>

      <div className="pomodoro-layout">
        <div className="pomodoro-main-card">
          <div className="pomodoro-mode-tabs">
            {Object.entries(MODES).map(([key, item]) => (
              <button
                type="button"
                key={key}
                className={mode === key ? "mode-tab active" : "mode-tab"}
                onClick={() => changeMode(key)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className={`timer-face ${mode}`}>
            <div className="timer-icon">
              <ModeIcon size={25} />
            </div>
            <div className="timer-label">{MODES[mode].label}</div>
            <div className="timer-digits">{minutes}:{seconds}</div>
            <div className="timer-subtitle">
              {isRunning ? "Stay focused. You've got this!" : "One task at a time."}
            </div>
            <div className="timer-progress-track">
              <div
                className="timer-progress-fill"
                style={{ width: `${Math.max(0, Math.min(progress, 100))}%` }}
              />
            </div>
          </div>

          <div className="timer-controls">
            <button
              type="button"
              className="timer-primary-btn"
              onClick={toggleTimer}
            >
              {isRunning ? <Pause size={19} /> : <Play size={19} />}
              {isRunning ? "Pause" : secondsLeft === 0 ? "Start Again" : "Start"}
            </button>

            <button
              type="button"
              className="timer-reset-btn"
              onClick={resetTimer}
              title="Reset timer"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>

          <p className="timer-status" aria-live="polite">{status}</p>
          <p className="timer-tip">
            Tip: Choose one small task before starting your 25-minute focus session.
          </p>
        </div>

        <div className="pomodoro-side">
          <div className="study-stat-card">
            <div className="study-stat-icon"><CheckCircle2 size={21} /></div>
            <span>Focus sessions completed</span>
            <strong>{completedSessions}</strong>
            <small>Saved on this browser</small>
          </div>

          <div className="study-stat-card">
            <div className="study-stat-icon"><Timer size={21} /></div>
            <span>Total focus time</span>
            <strong>{totalFocusMinutes} <small>min</small></strong>
            <small>Based on completed 25-minute sessions</small>
          </div>

          <div className="milestone-card">
            <div className="milestone-title">
              <strong>4-session milestone</strong>
              <span>{Math.min(completedSessions, 4)}/4</span>
            </div>
            <div className="milestone-track">
              <div
                className="milestone-fill"
                style={{ width: `${milestoneProgress}%` }}
              />
            </div>
            <p>
              {completedSessions >= 4
                ? "Milestone reached! Amazing consistency."
                : `${4 - completedSessions} more completed focus session(s) to reach this milestone.`}
            </p>
          </div>
        </div>
      </div>

      <div className="active-study-card">
        <div className="active-study-heading">
          <div>
            <h3><Users size={20} /> Study Together</h3>
            <p>Example participants in the study room</p>
          </div>
          <span className="participant-count">4 participants</span>
        </div>

        <div className="participant-grid">
          {activeStudents.map((student, index) => (
            <div className="participant-item" key={`${student.name}-${index}`}>
              <div className={`participant-avatar ${student.you ? "you" : ""}`}>
                {student.name.charAt(0).toUpperCase()}
              </div>
              <div className="participant-info">
                <strong>
                  {student.name}
                  {student.you && <span className="you-label">YOU</span>}
                </strong>
                <span>{student.subject}</span>
                <small>
                  <span className="participant-live-dot" />
                  {student.time}
                </small>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="demo-note">
        Note: The timer and your session totals work locally. The other participants are sample demo data;
        real-time shared study sessions require a backend and live connection.
      </p>
    </section>
  );
}

// ----------------------------------
// RESOURCE CARD COMPONENT
// ----------------------------------

function ResourceCard({ resource, onDownload }) {

  return (

    <div className="resource-card">

      <div className="file-icon">

        <FileText size={29} />

      </div>

      <span className="file-type">
        {resource.type}
      </span>

      <h3>{resource.title}</h3>

      <p>{resource.subject}</p>

      <small>
        Shared by {resource.author}
      </small>

      <div className="resource-footer">

        <span>

          <Coins size={16} />

          {resource.credits} Credits

        </span>

        <button
          className="download-btn"
          onClick={() => onDownload(resource)}
        >

          <Download size={15} />

          Download

        </button>

      </div>

    </div>

  );

}

// ----------------------------------
// GROUP CHAT ROOM COMPONENT
// ----------------------------------

function ChatRoom({ groups, currentUser, apiUrl, notify }) {
  const userId = String(
    currentUser?.id || currentUser?._id || currentUser?.userId || ""
  );

  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatError, setChatError] = useState("");
  const [connectionStatus, setConnectionStatus] = useState("disconnected");
  const [socket, setSocket] = useState(null);

  const myGroups = groups.filter(group =>
    (group.members || []).some(member =>
      String(member?._id || member?.id || member) === userId
    )
  );

  useEffect(() => {
    if (
      selectedGroupId &&
      !myGroups.some(group =>
        String(group.id || group._id) === String(selectedGroupId)
      )
    ) {
      setSelectedGroupId("");
    }
  }, [groups, selectedGroupId, userId]);

  useEffect(() => {
    if (!selectedGroupId || !userId) {
      setMessages([]);
      setSocket(null);
      setConnectionStatus("disconnected");
      return undefined;
    }

    let active = true;
    const token = localStorage.getItem("studyToken");

    setMessages([]);
    setChatError("");
    setConnectionStatus("connecting");

    const loadMessages = async () => {
      setLoading(true);
      try {
        const response = await fetch(
          `${apiUrl}/api/chat/${selectedGroupId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Could not load chat history.");
        }

        if (active) {
          setMessages(Array.isArray(data.messages) ? data.messages : []);
        }
      } catch (error) {
        if (active) {
          setChatError(error.message || "Could not load chat history.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMessages();

    const chatSocket = io(apiUrl, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 5,
      timeout: 10000
    });

    setSocket(chatSocket);

    chatSocket.on("connect", () => {
      if (!active) return;
      setConnectionStatus("joining");
      setChatError("");
      chatSocket.emit("joinGroup", {
        groupId: selectedGroupId,
        userId
      });
    });

    // The backend should emit groupJoined after adding this socket to the room.
    chatSocket.on("groupJoined", () => {
      if (active) setConnectionStatus("connected");
    });

    chatSocket.on("newMessage", incoming => {
      if (!active || !incoming?._id) return;

      setMessages(previous =>
        previous.some(item => String(item._id) === String(incoming._id))
          ? previous
          : [...previous, incoming]
      );
    });

    chatSocket.on("chatError", errorMessage => {
      if (!active) return;
      setChatError(
        typeof errorMessage === "string"
          ? errorMessage
          : "Unable to access this group chat."
      );
      setConnectionStatus("error");
    });

    chatSocket.on("disconnect", () => {
      if (active) setConnectionStatus("disconnected");
    });

    chatSocket.on("connect_error", error => {
      if (!active) return;
      console.error("Chat socket connection error:", error);
      setChatError("Could not connect to live chat. Check the backend connection.");
      setConnectionStatus("error");
    });

    return () => {
      active = false;
      chatSocket.removeAllListeners();
      chatSocket.disconnect();
      setSocket(current => current === chatSocket ? null : current);
    };
  }, [selectedGroupId, apiUrl, userId]);

  const sendMessage = event => {
    event.preventDefault();

    const cleanMessage = message.trim();

    if (!cleanMessage || !selectedGroupId || !userId) return;

    if (!socket?.connected || connectionStatus !== "connected") {
      setChatError("Chat is not connected to this group yet. Please wait a moment.");
      return;
    }

    socket.emit("sendMessage", {
      groupId: selectedGroupId,
      userId,
      message: cleanMessage
    });

    setMessage("");
    setChatError("");
  };

  const selectedGroup = myGroups.find(
    group => String(group.id || group._id) === String(selectedGroupId)
  );

  const statusText = {
    connecting: "Connecting…",
    joining: "Joining group…",
    connected: "Live",
    disconnected: "Disconnected",
    error: "Connection error"
  }[connectionStatus];

  return (
    <section className="section">
      <h2>Study Group Chat 💬</h2>
      <p>Choose one of your groups to chat with its members.</p>

      {!userId ? (
        <p>Your login session is missing a user ID. Please log out and log in again.</p>
      ) : myGroups.length === 0 ? (
        <p>Join a study group first. Then its private chat will appear here.</p>
      ) : (
        <>
          <label htmlFor="chat-group-select">Select Study Group</label>
          <select
            id="chat-group-select"
            value={selectedGroupId}
            onChange={event => {
              setMessages([]);
              setChatError("");
              setSelectedGroupId(event.target.value);
            }}
            style={{
              display: "block",
              width: "100%",
              maxWidth: "420px",
              padding: "12px",
              margin: "10px 0 20px",
              border: "1px solid #ddd",
              borderRadius: "8px"
            }}
          >
            <option value="">Choose a group...</option>
            {myGroups.map(group => {
              const id = group.id || group._id;
              return <option key={id} value={id}>{group.name}</option>;
            })}
          </select>

          {selectedGroup && (
            <div className="chat-box">
              <div style={{
                padding: "12px 16px",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "12px"
              }}>
                <div>
                  <strong>{selectedGroup.name}</strong>
                  <p style={{ margin: "4px 0 0", color: "#777" }}>
                    {selectedGroup.subject} · Private group chat
                  </p>
                </div>
                <small
                  style={{
                    color: connectionStatus === "connected" ? "#16803c" : "#777",
                    whiteSpace: "nowrap"
                  }}
                >
                  {statusText}
                </small>
              </div>

              <div
                className="chat-messages"
                style={{
                  minHeight: "280px",
                  maxHeight: "420px",
                  overflowY: "auto"
                }}
              >
                {loading && <p>Loading chat history...</p>}
                {!loading && messages.length === 0 && (
                  <p>No messages yet. Start the conversation!</p>
                )}
                {messages.map(item => (
                  <div className="chat-message" key={item._id}>
                    <b>{item.sender?.name || "Student"}</b>
                    <p>{item.message}</p>
                    <small style={{ color: "#888" }}>
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString()
                        : ""}
                    </small>
                  </div>
                ))}
              </div>

              {chatError && (
                <p role="alert" style={{ color: "#b42318", padding: "0 12px" }}>
                  {chatError}
                </p>
              )}

              <form className="chat-input" onSubmit={sendMessage}>
                <input
                  value={message}
                  onChange={event => setMessage(event.target.value)}
                  placeholder="Write a message..."
                  maxLength={2000}
                  disabled={connectionStatus !== "connected"}
                />
                <button
                  type="submit"
                  disabled={
                    !message.trim() ||
                    connectionStatus !== "connected"
                  }
                >
                  Send
                </button>
              </form>
              {connectionStatus !== "connected" && (
                <p style={{ padding: "0 12px", color: "#777" }}>
                  Waiting for the backend to confirm that you joined this group…
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default App;
